import PhoneSignIn from "./PhoneSignIn";
import { phoneAuthEnabled } from "@dinvenn/core/src/firebase-config";
import { LegalLinks, RegistrationLegal } from "./LegalLinks";
import { MyAccount } from "./MyAccount";
import { Reviews } from "./Reviews";
import { themeStyles, themeColor, useTheme } from "./theme";
import { LanguageSettings, useLanguage } from "./LanguageSettings";
import { t, locale } from "@dinvenn/core";
import React, { useEffect, useRef, useState } from "react";
import {
  AppState,
  Platform,
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import QRCode from "react-native-qrcode-svg";
import {
  api,
  check,
  discount,
  message,
  redemptionStatus,
  type Business,
  type BusinessLocation,
  type Category,
  type Deal,
  type Favorite,
  type Redemption,
  type Session,
  type Profile,
  type BusinessEvent,
  type NewsPost,
} from "@dinvenn/core";
import { client, configured } from "./client";
import { Explore, BusinessDetails, ContentDetails } from "./Explore";
import MapScreen from "./MapScreen";
import { Icon, palette, ui } from "./ui";
const lightColors = {
  cream: "#fff7f0",
  ink: "#3b2a3a",
  peach: "#ffc9a8",
  coral: "#ff8a7a",
  purple: "#e6dbef",
  border: "#e7d9d1",
};
const colors = new Proxy(lightColors, {
  get(target, name: keyof typeof lightColors) {
    return themeColor(target[name]);
  },
});
function Button({
  title,
  onPress,
  quiet = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  quiet?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.button, quiet && s.quiet, disabled && { opacity: 0.5 }]}
    >
      <Text style={[s.buttonText, quiet && { color: colors.ink }]}>
        {title}
      </Text>
    </Pressable>
  );
}
function Input({
  label,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={themeColor("#82717d")}
        {...props}
        style={[s.input, props.style]}
      />
    </View>
  );
}
function AppBody() {
  const theme = useTheme();
  useLanguage();
  const [session, setSession] = useState<Session | null>(null);
  const [emailLogin, setEmailLogin] = useState(false);
  const smsEnabled = Platform.OS === "web" && phoneAuthEnabled;
  const [profile, setProfile] = useState<Profile | null>(null);
  const currentUser = useRef<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState("Utforsk");
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [locations, setLocations] = useState<BusinessLocation[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [events, setEvents] = useState<BusinessEvent[]>([]);
  const [news, setNews] = useState<NewsPost[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<BusinessEvent | null>(
    null,
  );
  const [selectedNews, setSelectedNews] = useState<NewsPost | null>(null);
  const [mapRequest, setMapRequest] = useState(0);
  const [mapTarget, setMapTarget] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [codes, setCodes] = useState<Redemption[]>([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [deal, setDeal] = useState<Deal | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [code, setCode] = useState<Redemption | null>(null);
  const [showRedemptionToken, setShowRedemptionToken] = useState(false);
  useEffect(() => setShowRedemptionToken(false), [code?.id]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [authMode, setAuthMode] = useState("login");
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (e) {
      setError(message(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function loadCatalog() {
    if (!client) return;
    setLoading(true);
    try {
      const data = await api(client).catalog();
      setBusinesses(data.businesses);
      setLocations(data.locations ?? []);
      setDeals(data.deals);
      setCategories(data.categories);
      setEvents(data.events);
      setNews(data.news);
    } finally {
      setLoading(false);
    }
  }
  async function loadPrivate(user: string) {
    if (!client) return;
    const [f, r, p] = await Promise.all([
      api(client).favorites(user),
      api(client).redemptions(user),
      api(client).profile(user),
    ]);
    if (currentUser.current !== user) return;
    setProfile(p);
    setFavorites(f);
    setCodes(r);
  }
  useEffect(() => {
    if (!client) {
      setAuthReady(true);
      return;
    }
    const { data: sub } = client.auth.onAuthStateChange((_event, next) => {
      currentUser.current = next?.user.id ?? null;
      setSession(next);
      setAuthReady(true);
      if (!next) {
        setDeal(null);
        setProfile(null);
        setFavorites([]);
        setCodes([]);
        setCode(null);
      }
    });
    if (AppState.currentState === "active") client.auth.startAutoRefresh();
    const appSub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        client!.auth.startAutoRefresh();
        void loadCatalog().catch((e) => setError(message(e)));
      } else client!.auth.stopAutoRefresh();
    });
    void loadCatalog().catch((e) => setError(message(e)));
    return () => {
      sub.subscription.unsubscribe();
      appSub.remove();
      client!.auth.stopAutoRefresh();
    };
  }, []);
  useEffect(() => {
    if (session)
      void loadPrivate(session.user.id).catch((e) => setError(message(e)));
  }, [session?.user.id]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!code || !client || !session) return;
    let active = true;
    const timer = setInterval(() => {
      if (AppState.currentState !== "active") return;
      void api(client!)
        .redemptions(session.user.id)
        .then((rows) => {
          if (active) {
            setCodes(rows);
            const updated = rows.find((r) => r.id === code.id);
            if (updated) setCode(updated);
          }
        })
        .catch((e) => {
          if (active) setError(message(e));
        });
    }, 4000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [code?.id, session?.user.id]);
  function needUser() {
    if (session) return true;
    setDeal(null);
    setBusiness(null);
    setSelectedEvent(null);
    setSelectedNews(null);
    setCode(null);
    setTab("Meg");
    setNotice(t("Logg inn for å lagre favoritter og hente vennepriser."));
    return false;
  }
  function toggleFavorite(type: "deal" | "business" | "event", id: string) {
    if (!needUser()) return;
    void run(async () => {
      await api(client!).favorite(
        session!.user.id,
        type,
        id,
        !favorites.some((f) => f.target_type === type && f.target_id === id),
      );
      await loadPrivate(session!.user.id);
    });
  }
  const favorite = (type: string, id: string) =>
    favorites.some((f) => f.target_type === type && f.target_id === id);
  const currentBusiness = deal
    ? businesses.find((b) => b.id === deal.business_id)
    : selectedEvent
      ? businesses.find((b) => b.id === selectedEvent.business_id)
      : selectedNews
        ? businesses.find((b) => b.id === selectedNews.business_id)
        : business;
  function openMap(b?: Business) {
    setMapRequest((request) => request + 1);
    setMapTarget(b?.id ?? null);
    setDeal(null);
    setBusiness(null);
    setCode(null);
    setSelectedEvent(null);
    setSelectedNews(null);
    setTab("Kart");
  }
  function closeDetails() {
    setDeal(null);
    setBusiness(null);
    setCode(null);
    setSelectedEvent(null);
    setSelectedNews(null);
  }
  const firstName = (
    profile?.display_name ||
    session?.user.user_metadata?.display_name ||
    "venn"
  ).split(" ")[0];
  const inlineAuthMessages = configured && tab === "Meg" && !session;
  const feedback = (
    <>
      {error ? (
        <View accessibilityRole="alert" style={s.alert}>
          <Text style={s.text}>{t(error)}</Text>
          <Button
            title={t("Lukk melding")}
            quiet
            onPress={() => setError("")}
          />
        </View>
      ) : null}
      {notice ? (
        <View style={s.notice}>
          <Text style={s.text}>{t(notice)}</Text>
        </View>
      ) : null}
    </>
  );
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <View style={s.header}>
        <View style={s.brandGroup}>
          <View style={s.brandLogoFrame}>
            {/* Keep both native images mounted and decoded; theme changes only visibility. */}
            <Image
              testID="brand-logo-light"
              source={require("../assets/dinvenn-logo.png")}
              style={[s.brandLogo, { opacity: theme === "light" ? 1 : 0 }]}
              fadeDuration={0}
              resizeMode="contain"
              accessible={false}
            />
            <Image
              testID="brand-logo-dark"
              source={require("../assets/dinvenn-logo-dark.png")}
              style={[s.brandLogo, { opacity: theme === "dark" ? 1 : 0 }]}
              fadeDuration={0}
              resizeMode="contain"
              accessible={false}
            />
          </View>
          <Text style={s.brand}>DinVenn</Text>
        </View>
        {Platform.OS === "web" ? (
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL("https://bedrift.dinvenn.app")}
          >
            <Text style={s.small}>{t("For bedrifter")}</Text>
          </Pressable>
        ) : (
          <Text style={s.small}>{t("HEIA DE LOKALE")}</Text>
        )}
      </View>
      {tab === "Kart" && configured ? (
        <>
          <MapScreen
            businesses={businesses}
            locations={locations}
            categories={categories}
            deals={deals}
            targetId={mapTarget}
            targetRequest={mapRequest}
            initialCity={city}
            onBusiness={setBusiness}
            onError={(e) => setError(message(e))}
          />
          {error ? (
            <Text accessibilityRole="alert" style={s.alert}>
              {t(error)}
            </Text>
          ) : null}
        </>
      ) : (
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={() =>
                void run(async () => {
                  await loadCatalog();
                  if (session) await loadPrivate(session.user.id);
                })
              }
            />
          }
        >
          {!inlineAuthMessages && feedback}
          {busy && (
            <ActivityIndicator
              accessibilityLabel={t("Jobber")}
              color={colors.ink}
            />
          )}
          {!configured ? (
            <View style={s.hero}>
              <Text style={s.eyebrow}>{t("DINVENN PILOT")}</Text>
              <Text style={s.h1}>
                {t("Gode steder.")}
                {`\n`}
                {t("Fine vennepriser.")}
              </Text>
              <Text style={s.text}>
                {" "}
                {t(
                  "Appen trenger Supabase-tilkobling. Kopier apps/mobile/.env.example til .env og fyll inn URL og offentlig nøkkel. Se README.",
                )}{" "}
              </Text>
            </View>
          ) : tab === "Meg" ? (
            <>
              {inlineAuthMessages && feedback}
              {!session && (
                <View>
                  <Text style={ui.eyebrow}>{t("VELKOMMEN TIL DINVENN")}</Text>
                  <Text style={s.h1}>{t("Bli en lokal venn")}</Text>
                  <Text style={ui.muted}>
                    {t(
                      "Lagre favorittene dine og hent fordeler hos de lokale.",
                    )}
                  </Text>
                </View>
              )}
              {!authReady ? (
                <ActivityIndicator />
              ) : session ? (
                <MyAccount
                  key={session.user.id}
                  db={client!}
                  session={session}
                  profile={profile}
                  onProfile={setProfile}
                  favorites={favorites.length}
                  activeCodes={
                    codes.filter(
                      (r) =>
                        r.status === "issued" && Date.parse(r.expires_at) > now,
                    ).length
                  }
                  onFavorites={() => setTab("Favoritter")}
                  onCodes={() => setTab("Mine koder")}
                  busy={busy}
                  onSignOut={() =>
                    void run(async () => {
                      check(await client!.auth.signOut());
                      setPassword("");
                    })
                  }
                />
              ) : (
                <View style={s.card}>
                  {smsEnabled && (
                    <>
                      <PhoneSignIn
                        db={client!}
                        onDone={() => setTab("Utforsk")}
                      />
                      <Button
                        quiet
                        title={t(
                          emailLogin
                            ? "Til SMS-innlogging"
                            : "Har allerede konto med e-post",
                        )}
                        onPress={() => setEmailLogin(!emailLogin)}
                      />
                    </>
                  )}
                  {(!smsEnabled || emailLogin) && (
                    <>
                      {authMode === "register" && (
                        <Input
                          label={t("Navnet ditt")}
                          value={name}
                          onChangeText={setName}
                          autoComplete="name"
                        />
                      )}
                      <Input
                        label={t("E-post")}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="email"
                      />
                      {authMode !== "reset" && (
                        <Input
                          label={t("Passord (minst 8 tegn)")}
                          value={password}
                          onChangeText={setPassword}
                          secureTextEntry
                          autoCapitalize="none"
                          autoComplete={
                            authMode === "register"
                              ? "new-password"
                              : "current-password"
                          }
                        />
                      )}
                      {authMode === "register" && <RegistrationLegal />}
                      <Button
                        title={
                          authMode === "login"
                            ? t("Logg inn")
                            : authMode === "register"
                              ? t("Opprett konto")
                              : t("Send tilbakestillingslenke")
                        }
                        disabled={busy}
                        onPress={() =>
                          void run(async () => {
                            if (!email.trim())
                              throw new Error(t("Skriv e-postadressen din."));
                            const portal = process.env.EXPO_PUBLIC_PORTAL_URL;
                            if (authMode === "login") {
                              check(
                                await client!.auth.signInWithPassword({
                                  email: email.trim(),
                                  password,
                                }),
                              );
                              setPassword("");
                              setTab("Utforsk");
                            } else if (authMode === "register") {
                              if (password.length < 8 || !name.trim())
                                throw new Error(
                                  t(
                                    "Skriv navn og et passord på minst 8 tegn.",
                                  ),
                                );
                              if (!portal)
                                throw new Error(
                                  t(
                                    "Sett EXPO_PUBLIC_PORTAL_URL for e-postbekreftelse.",
                                  ),
                                );
                              check(
                                await client!.auth.signUp({
                                  email: email.trim(),
                                  password,
                                  options: {
                                    data: { display_name: name.trim() },
                                    emailRedirectTo:
                                      Platform.OS === "web"
                                        ? window.location.origin
                                        : portal,
                                  },
                                }),
                              );
                              setPassword("");
                              setNotice(
                                t(
                                  "Sjekk e-posten og bekreft kontoen. Deretter kan du logge inn her.",
                                ),
                              );
                            } else {
                              if (!portal)
                                throw new Error(
                                  t(
                                    "Sett EXPO_PUBLIC_PORTAL_URL for passordtilbakestilling.",
                                  ),
                                );
                              check(
                                await client!.auth.resetPasswordForEmail(
                                  email.trim(),
                                  { redirectTo: portal + "/?recovery=1" },
                                ),
                              );
                              setNotice(
                                t(
                                  "Hvis kontoen finnes, får du en e-post. Velg nytt passord i nettleseren, og logg deretter inn her.",
                                ),
                              );
                            }
                          })
                        }
                      />
                      {!smsEnabled && (
                        <Button
                          title={
                            authMode === "register"
                              ? t("Til innlogging")
                              : t("Opprett en konto")
                          }
                          quiet
                          onPress={() =>
                            setAuthMode(
                              authMode === "register" ? "login" : "register",
                            )
                          }
                        />
                      )}
                      <Button
                        title={
                          authMode === "reset"
                            ? t("Til innlogging")
                            : t("Glemt passord?")
                        }
                        quiet
                        onPress={() =>
                          setAuthMode(authMode === "reset" ? "login" : "reset")
                        }
                      />
                    </>
                  )}
                </View>
              )}
              {!session && <LanguageSettings />}
            </>
          ) : tab === "Mine koder" ? (
            <>
              <Text style={ui.eyebrow}>{t("KLAR TIL NESTE BESØK")}</Text>
              <Text style={s.h1}>{t("Dine vennepriser")}</Text>
              <Text style={ui.muted}>
                {" "}
                {t(
                  "Vis en kode i kassen. Hver innløsning gjør en forskjell lokalt.",
                )}{" "}
              </Text>
              {!session ? (
                <Button
                  title={t("Logg inn for å se kodene dine")}
                  onPress={() => setTab("Meg")}
                />
              ) : !codes.length ? (
                <Text style={s.muted}>
                  {" "}
                  {t(
                    "Du har ikke hentet noen koder ennå. Finn en vennepris under Utforsk.",
                  )}{" "}
                </Text>
              ) : (
                codes.map((r) => (
                  <Pressable
                    accessibilityRole="button"
                    key={r.id}
                    style={s.card}
                    onPress={() => setCode(r)}
                  >
                    <Text style={s.h2}>
                      {deals.find((d) => d.id === r.deal_id)?.title ??
                        t("Hentet vennepris")}
                    </Text>
                    <View style={ui.row}>
                      <Icon
                        name={r.status === "redeemed" ? "check" : "qr"}
                        size={17}
                      />
                      <Text style={ui.tag}>{t(redemptionStatus(r, now))}</Text>
                    </View>
                    <Text style={s.small}>
                      {" "}
                      {t("Gyldig til")}{" "}
                      {new Date(r.expires_at).toLocaleString(locale())}
                    </Text>
                  </Pressable>
                ))
              )}
            </>
          ) : (
            <>
              <Explore
                businesses={businesses}
                deals={deals}
                categories={categories}
                events={events}
                news={news}
                city={city}
                setCity={setCity}
                category={category}
                setCategory={setCategory}
                search={search}
                setSearch={setSearch}
                mode={tab === "Favoritter" ? "favorites" : "explore"}
                name={firstName}
                now={now}
                busy={busy}
                isFavorite={favorite}
                onFavorite={toggleFavorite}
                onDeal={setDeal}
                onBusiness={setBusiness}
                onEvent={setSelectedEvent}
                onNews={setSelectedNews}
                onMap={() => openMap()}
              />
              {tab === "Favoritter" && !session && (
                <Button
                  title={t("Logg inn for å se favorittene dine")}
                  onPress={() => setTab("Meg")}
                />
              )}
              <Button
                title={t("Oppdater")}
                quiet
                disabled={busy}
                onPress={() =>
                  void run(async () => {
                    await loadCatalog();
                    if (session) await loadPrivate(session.user.id);
                  })
                }
              />
            </>
          )}
          <LegalLinks />
        </ScrollView>
      )}
      <View style={s.tabs}>
        {["Utforsk", "Kart", "Favoritter", "Mine koder", "Meg"].map(
          (tabName, i) => (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === tabName }}
              key={tabName}
              style={[
                s.tab,
                tab === tabName && { backgroundColor: colors.peach },
              ]}
              onPress={() => setTab(tabName)}
            >
              <View style={s.tabIconSlot} accessible={false}>
                <Icon
                  name={["home", "map", "heart", "qr", "user"][i]}
                  size={23}
                  color={tab === tabName ? palette.ink : palette.muted}
                />
              </View>
              <Text style={s.tabText} numberOfLines={1}>
                {t(tabName)}
              </Text>
            </Pressable>
          ),
        )}
      </View>
      <Modal
        visible={
          !!deal || !!business || !!code || !!selectedEvent || !!selectedNews
        }
        animationType="slide"
        onRequestClose={closeDetails}
      >
        <SafeAreaView style={s.safe}>
          <ScrollView contentContainerStyle={s.content}>
            <Button title={t("← Tilbake")} quiet onPress={closeDetails} />
            {error ? (
              <Text accessibilityRole="alert" style={s.alert}>
                {t(error)}
              </Text>
            ) : null}
            {busy && <ActivityIndicator />}
            {code ? (
              <View style={s.card}>
                <Text style={s.eyebrow}>{t("DIN VENNEPRIS")}</Text>
                <Text style={ui.h2}>
                  {deals.find((d) => d.id === code.deal_id)?.title ??
                    t("En fordel hos en lokal venn")}
                </Text>
                <Text style={s.h1}>{t(redemptionStatus(code, now))}</Text>
                {redemptionStatus(code, now) === t("Klar til bruk") ? (
                  <>
                    <View style={[s.qr, { backgroundColor: "#fff" }]}>
                      <QRCode value={code.token} size={230} />
                    </View>
                    <Text selectable style={s.code}>
                      {code.display_code || code.token}
                    </Text>
                    {!!code.display_code && (
                      <>
                        <Button
                          quiet
                          title={t(
                            showRedemptionToken
                              ? "Skjul innløsningskode"
                              : "Vis innløsningskode",
                          )}
                          onPress={() =>
                            setShowRedemptionToken((value) => !value)
                          }
                        />
                        {showRedemptionToken && (
                          <Text selectable style={s.code}>
                            {code.token}
                          </Text>
                        )}
                      </>
                    )}
                    {!!code.display_code && (
                      <Text style={s.text}>
                        {t(
                          "Dette er bedriftens rabattkode. Vis også QR-koden slik at bedriften kan registrere engangsinnløsningen.",
                        )}
                      </Text>
                    )}
                    <Text style={s.text}>
                      {" "}
                      {t(
                        "Vis QR-koden til bedriften. Den kan bare brukes én gang.",
                      )}{" "}
                    </Text>
                    <Text style={s.small}>
                      {" "}
                      {t("Gyldig til")}{" "}
                      {new Date(code.expires_at).toLocaleString(locale())}
                    </Text>
                    <Text style={s.small}>
                      {Math.max(
                        0,
                        Math.ceil((Date.parse(code.expires_at) - now) / 60000),
                      )}{" "}
                      {t("minutter igjen")}{" "}
                    </Text>
                    <Button
                      title={t("Oppdater status")}
                      quiet
                      onPress={() =>
                        void run(async () => {
                          const rows = await api(client!).redemptions(
                            session!.user.id,
                          );
                          setCodes(rows);
                          const r = rows.find((r) => r.id === code.id);
                          if (r) setCode(r);
                        })
                      }
                    />
                  </>
                ) : (
                  <Text style={s.text}>
                    {code.status === "redeemed"
                      ? t("Takk for at du velger lokalt! Koden er brukt.")
                      : t("Denne koden kan ikke brukes lenger.")}
                  </Text>
                )}
              </View>
            ) : selectedEvent || selectedNews ? (
              <ContentDetails
                event={selectedEvent}
                post={selectedNews}
                business={currentBusiness ?? undefined}
                onBusiness={() => {
                  if (currentBusiness) {
                    setBusiness(currentBusiness);
                    setSelectedEvent(null);
                    setSelectedNews(null);
                  }
                }}
                isFavorite={
                  !!selectedEvent && favorite("event", selectedEvent.id)
                }
                onFavorite={() => {
                  if (selectedEvent) toggleFavorite("event", selectedEvent.id);
                }}
                busy={busy}
                onError={(e) => setError(message(e))}
              />
            ) : deal ? (
              <>
                {deal.image_url && (
                  <Image source={{ uri: deal.image_url }} style={s.cover} />
                )}
                <Text style={s.discount}>{discount(deal)}</Text>
                <Text style={s.h1}>{deal.title}</Text>
                <Text style={s.text}>{deal.description}</Text>
                {!!deal.discount_details && (
                  <Text style={s.text}>{deal.discount_details}</Text>
                )}
                <Text style={s.h2}>{t("Vilkår")}</Text>
                <Text style={s.text}>
                  {deal.terms || t("Ingen ekstra vilkår oppgitt.")}
                </Text>
                <Text style={s.small}>
                  {" "}
                  {t("Maks")} {deal.max_per_user} {t("per bruker.")}{" "}
                  {deal.ends_at
                    ? t(
                        "Til {0}.",
                        new Date(deal.ends_at).toLocaleString(locale()),
                      )
                    : t("Ingen fast sluttdato.")}
                </Text>
                <Button
                  title={t("Hent vennepris")}
                  disabled={busy}
                  onPress={() => {
                    if (!needUser()) return;
                    void run(async () => {
                      const user = session!.user.id;
                      const r = await api(client!).claim(deal.id);
                      if (currentUser.current !== user) return;
                      setCode(r);
                      await loadPrivate(session!.user.id);
                    });
                  }}
                />
                <Button
                  title={
                    favorite("deal", deal.id)
                      ? t("♥ Fjern fra favoritter")
                      : t("♡ Lagre favoritt")
                  }
                  quiet
                  disabled={busy}
                  onPress={() => toggleFavorite("deal", deal.id)}
                />
                {currentBusiness && (
                  <Button
                    title={t("Om {0} →", currentBusiness.name)}
                    quiet
                    onPress={() => {
                      setBusiness(currentBusiness);
                      setDeal(null);
                    }}
                  />
                )}
              </>
            ) : business ? (
              <>
                <BusinessDetails
                  business={business}
                  deals={deals}
                  events={events}
                  news={news}
                  categories={categories}
                  onDeal={setDeal}
                  onEvent={setSelectedEvent}
                  onNews={setSelectedNews}
                  onMap={() => openMap(business)}
                  isFavorite={favorite("business", business.id)}
                  onFavorite={() => toggleFavorite("business", business.id)}
                  busy={busy}
                  onError={(e) => setError(message(e))}
                />
                {client && (
                  <Reviews
                    key={`${business.id}:${session?.user.id ?? "guest"}`}
                    db={client}
                    businessId={business.id}
                    userId={session?.user.id}
                    onLogin={() => {
                      closeDetails();
                      setTab("Meg");
                    }}
                  />
                )}
              </>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <AppBody />
    </SafeAreaProvider>
  );
}
const s = themeStyles({
  safe: { flex: 1, backgroundColor: colors.cream },
  accountHeading: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: palette.peach,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 23, fontWeight: "800", color: palette.ink },
  accountStats: { flexDirection: "row", gap: 12, marginVertical: 16 },
  accountStat: {
    flex: 1,
    alignItems: "center",
    gap: 7,
    backgroundColor: palette.cream,
    padding: 16,
    borderRadius: 15,
  },
  accountNumber: { fontSize: 26, fontWeight: "800", color: palette.ink },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  brandGroup: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandLogoFrame: {
    width: 44,
    height: 44,
    borderRadius: 11,
    overflow: "hidden",
  },
  brandLogo: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 44,
    height: 44,
    transform: [{ scale: 1.4 }],
  },
  brand: {
    fontSize: 27,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -1.5,
  },
  content: { padding: 20, gap: 17, paddingBottom: 32 },
  h1: {
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1.1,
    fontWeight: "800",
    color: colors.ink,
    marginVertical: 8,
  },
  h2: {
    fontSize: 21,
    fontWeight: "700",
    color: colors.ink,
    marginVertical: 7,
    letterSpacing: -0.5,
  },
  text: { fontSize: 16, color: colors.ink, lineHeight: 24 },
  muted: { fontSize: 15, color: "#6e5e6a", lineHeight: 23 },
  small: { fontSize: 12, color: "#6e5e6a", lineHeight: 19 },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.ink,
  },
  hero: {
    backgroundColor: colors.peach,
    padding: 24,
    borderRadius: 24,
    gap: 8,
  },
  card: {
    backgroundColor: "#fffdfa",
    borderWidth: 1,
    borderColor: colors.border,
    padding: 22,
    borderRadius: 20,
    gap: 10,
  },
  dealCard: {
    padding: 22,
    borderRadius: 22,
    backgroundColor: colors.purple,
    gap: 8,
  },
  discount: {
    fontSize: 31,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  button: {
    backgroundColor: colors.ink,
    paddingVertical: 14,
    paddingHorizontal: 17,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 3,
  },
  quiet: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#b9a3b0",
  },
  buttonText: { fontSize: 15, fontWeight: "700", color: colors.cream },
  field: { gap: 8 },
  label: { color: colors.ink, fontSize: 13, fontWeight: "600" },
  input: {
    padding: 14,
    borderWidth: 1,
    borderColor: "#cbb9c1",
    borderRadius: 12,
    backgroundColor: "#fff",
    color: colors.ink,
    fontSize: 16,
  },
  chips: { gap: 8, paddingVertical: 4 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 30,
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: "#fffdfa",
  },
  chipActive: { backgroundColor: colors.peach, borderColor: colors.peach },
  alert: {
    backgroundColor: "#ffe0db",
    borderRadius: 14,
    padding: 16,
    color: colors.ink,
  },
  notice: { backgroundColor: "#deecdf", borderRadius: 14, padding: 16 },
  tabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 4,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    borderRadius: 14,
    paddingVertical: 7,
    gap: 3,
  },
  tabIconSlot: { height: 32, alignItems: "center", justifyContent: "center" },
  tabIcon: {
    fontSize: 23,
    lineHeight: 30,
    includeFontPadding: false,
    color: colors.ink,
  },
  tabText: {
    fontSize: 10,
    lineHeight: 14,
    includeFontPadding: false,
    color: colors.ink,
    fontWeight: "600",
    textAlign: "center",
  },
  cover: { width: "100%", height: 190, borderRadius: 16 },
  qr: {
    backgroundColor: "#fff",
    padding: 20,
    alignSelf: "center",
    marginVertical: 15,
  },
  code: { fontSize: 13, textAlign: "center", color: colors.ink },
});
