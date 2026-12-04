import { getLanguage, legalPath, policiesReady, t } from "@dinvenn/core";
export function LegalLinks() {
  const pages = policiesReady()
    ? (["privacy", "terms", "contact"] as const)
    : (["contact"] as const);
  return (
    <nav
      aria-label={t("Informasjon")}
      style={{ display: "flex", flexWrap: "wrap", gap: 18 }}
    >
      {pages.map((page) => (
        <a key={page} href={legalPath(page, getLanguage())}>
          {t(
            { privacy: "Personvern", terms: "Vilkår", contact: "Kontakt" }[
              page
            ],
          )}
        </a>
      ))}
    </nav>
  );
}
export function RegistrationLegal() {
  if (!policiesReady()) return null;
  return (
    <div>
      <p className="muted">
        {t(
          "Når du oppretter konto, godtar du vilkårene. Les også hvordan vi behandler personopplysninger.",
        )}
      </p>
      <LegalLinks />
    </div>
  );
}
