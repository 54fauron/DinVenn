import React, { useEffect, useId, useRef, useState } from "react";
import type { Client } from "./index";
import { getLanguage, t } from "./i18n";
import { firebaseConfig } from "./firebase-config";
import { norwegianPhone, phoneError } from "./phone";
import type {
  Auth,
  ConfirmationResult,
  RecaptchaVerifier,
} from "firebase/auth";
import "./phone-auth.css";

// Firebase lastes først når brukeren ber om SMS. Ingen Analytics lastes.
export function PhoneAuth({
  db,
  link = false,
  onDone,
}: {
  db: Client;
  link?: boolean;
  onDone?: () => void;
}) {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retryAt, setRetryAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const mounted = useRef(true);
  const lock = useRef(false);
  const verifier = useRef<RecaptchaVerifier | null>(null);
  const auth = useRef<Auth | null>(null);
  const confirmation = useRef<ConfirmationResult | null>(null);
  const container = useId().replace(/[^a-zA-Z0-9]/g, "");
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      verifier.current?.clear();
      verifier.current = null;
      if (auth.current)
        void import("firebase/auth")
          .then((sdk) => sdk.signOut(auth.current!))
          .catch(() => {});
    };
  }, []);
  useEffect(() => {
    if (!retryAt) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [retryAt]);
  async function send() {
    const number = norwegianPhone(phone);
    if (!consent)
      throw new Error("Godta telefonbekreftelsen før du fortsetter.");
    const [{ initializeApp, getApps }, sdk] = await Promise.all([
      import("firebase/app"),
      import("firebase/auth"),
    ]);
    if (!mounted.current) return;
    const app =
      getApps().find((a) => a.name === "dinvenn-phone") ||
      initializeApp(firebaseConfig, "dinvenn-phone");
    auth.current = sdk.getAuth(app);
    await sdk.setPersistence(auth.current, sdk.inMemoryPersistence);
    auth.current.languageCode = getLanguage() === "en" ? "en" : "nb";
    verifier.current?.clear();
    verifier.current = new sdk.RecaptchaVerifier(auth.current, container, {
      size: "normal",
    });
    confirmation.current = await sdk.signInWithPhoneNumber(
      auth.current,
      number,
      verifier.current,
    );
    if (!mounted.current) return;
    setPhone(number);
    setSent(true);
    setCode("");
    setRetryAt(Date.now() + 60000);
    setNow(Date.now());
    setNotice("Vi har sendt en kode til telefonen din.");
  }
  async function verify() {
    if (!/^\d{6}$/.test(code))
      throw new Error("Skriv den sekssifrede koden fra SMS-en.");
    if (!confirmation.current) throw new Error("Be om en ny SMS.");
    const credential = await confirmation.current.confirm(code);
    const firebaseToken = await credential.user.getIdToken(true);
    const { data: current, error: sessionError } = await db.auth.getSession();
    if (sessionError) throw sessionError;
    if (link && !current.session)
      throw new Error("Logg inn på den eksisterende kontoen på nytt.");
    const { data, error: exchangeError } = await db.functions.invoke(
      "firebase-phone-auth",
      {
        body: {
          firebaseToken,
          name: name.trim(),
          ...(link
            ? { existingAccessToken: current.session!.access_token }
            : {}),
        },
      },
    );
    if (exchangeError) {
      let detail = "SMS-innlogging er ikke ferdig satt opp. Prøv igjen senere.";
      try {
        detail = (await exchangeError.context.json()).error || detail;
      } catch {
        /* nettverksfeil */
      }
      throw new Error(detail);
    }
    if (!data?.access_token || !data?.refresh_token)
      throw new Error("Kunne ikke logge inn. Prøv igjen.");
    const { error: loginError } = await db.auth.setSession(data);
    if (loginError) throw loginError;
    confirmation.current = null;
    if (auth.current)
      await (await import("firebase/auth")).signOut(auth.current);
    onDone?.();
  }
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (e) {
      if (mounted.current) {
        setError(phoneError(e));
        if (auth.current?.currentUser) {
          confirmation.current = null;
          setSent(false);
          setCode("");
          void import("firebase/auth")
            .then((sdk) => sdk.signOut(auth.current!))
            .catch(() => {});
        }
        if (!sent) {
          verifier.current?.clear();
          verifier.current = null;
        }
      }
    } finally {
      lock.current = false;
      if (mounted.current) setPending(false);
    }
  }
  return (
    <section
      className="phone-auth"
      aria-label={t(link ? "Bekreft telefonnummer" : "Logg inn med SMS")}
    >
      <h2>{t(link ? "Bekreft telefonnummer" : "Logg inn med SMS")}</h2>
      <p>
        {t(
          link
            ? "Koble nummeret til kontoen din. Favoritter, anmeldelser og QR-koder beholdes."
            : "Ny her? Kontoen opprettes første gang du bekrefter nummeret.",
        )}
      </p>
      {error && (
        <p role="alert" className="phone-error">
          {t(error)}
        </p>
      )}
      {notice && <p role="status">{t(notice)}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(sent ? verify : send);
        }}
      >
        {!link && !sent && (
          <label>
            {t("Navnet ditt")}
            <input
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              required
              disabled={pending}
            />
          </label>
        )}
        <label>
          {t("Telefonnummer")}
          <input
            type="tel"
            autoComplete="tel"
            placeholder="+47"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            disabled={pending || sent}
          />
        </label>
        {!sent && (
          <label className="phone-consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
              disabled={pending}
            />
            <span>
              {t(
                "Jeg godtar at Google behandler telefonnummeret for bekreftelse og forebygging av misbruk. Jeg mottar en SMS med innloggingskode.",
              )}
            </span>
          </label>
        )}
        {sent && (
          <label>
            {t("SMS-kode")}
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              required
              disabled={pending}
            />
          </label>
        )}
        <div id={container} className="phone-recaptcha" />
        <button type="submit" disabled={pending}>
          {t(pending ? "Jobber …" : sent ? "Bekreft kode" : "Send SMS-kode")}
        </button>
        {sent && (
          <>
            <button
              type="button"
              disabled={pending || now < retryAt}
              onClick={() => void run(send)}
            >
              {t("Send ny kode")}
              {now < retryAt ? ` (${Math.ceil((retryAt - now) / 1000)})` : ""}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setSent(false);
                confirmation.current = null;
                setCode("");
                setNotice("");
                setError("");
                verifier.current?.clear();
                verifier.current = null;
              }}
            >
              {t("Endre telefonnummer")}
            </button>
          </>
        )}
      </form>
      {!link && (
        <p>
          {t(
            "Har du konto fra før? Logg inn med e-post først og koble telefonnummeret på Min side for å beholde innholdet ditt.",
          )}
        </p>
      )}
    </section>
  );
}
