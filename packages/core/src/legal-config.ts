// Public information only. Never put keys or private addresses here.
export const legalConfig = {
  status: "draft" as "draft" | "published",
  version: "2026-12-04",
  operatorDescription: "DinVenn (ungdomsbedrift)",
  legalName: "", // Confirm the registered name before publishing the policies.
  organisationNumber: "",
  publicAddress: "",
  manager: "Josefine Meløy",
  technicalContact: "Ronny Faune",
  email: "54fauron@stud.akademiet.no",
  databaseRegion: "", // Must be read from the project settings, never inferred from the URL.
  identityConfirmed: false,
  processorsReviewed: false,
  retentionReviewed: false,
};
export function policiesReady(config = legalConfig) {
  return (
    config.status === "published" &&
    config.identityConfirmed &&
    !!config.legalName.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email) &&
    !!config.databaseRegion.trim() &&
    config.processorsReviewed &&
    config.retentionReviewed
  );
}
export function legalPath(
  page: "privacy" | "terms" | "contact",
  language: "nb" | "en" = "nb",
) {
  return language === "en"
    ? `/en/${page}/`
    : `/${{ privacy: "personvern", terms: "vilkar", contact: "kontakt" }[page]}/`;
}
