import { test } from "node:test";
import assert from "node:assert/strict";
import {
  legalConfig,
  policiesReady,
  legalPath,
} from "../packages/core/src/legal-config.ts";
import { renderLegal } from "../scripts/legal-pages.mjs";
test("kontakt er offentlig, men ubekreftede juridiske utkast blir ikke publisert", () => {
  assert.equal(policiesReady(), false);
  const contact = renderLegal("contact");
  assert.match(contact, /Josefine Meløy/);
  assert.match(contact, /Ronny Faune/);
  assert.match(contact, /54fauron@stud.akademiet.no/);
  assert.doesNotMatch(contact, /Organisasjonsnummer<\/dt>/);
  const publicPrivacy = renderLegal("privacy");
  assert.match(publicPrivacy, /Vi klargjør informasjonen/);
  assert.doesNotMatch(publicPrivacy, /Foreslått grunnlag/);
  const draft = renderLegal("privacy", "nb", { preview: true });
  assert.match(draft, /UTKAST/);
  assert.match(draft, /OpenStreetMap/);
  assert.ok(draft.includes(legalConfig.databaseRegion || "ikke bekreftet ennå"));
  assert.match(draft, /Firebase/);
  assert.throws(
    () =>
      renderLegal("privacy", "nb", {
        config: { ...legalConfig, status: "published" },
      }),
    /missing confirmed/,
  );
  assert.throws(
    () =>
      renderLegal("privacy", "nb", {
        config: {
          ...legalConfig,
          status: "published",
          identityConfirmed: true,
          legalName: "Test UB",
          databaseRegion: "eu-north-1",
          processorsReviewed: true,
          retentionReviewed: true,
        },
      }),
    /provisional/,
  );
});
test("kontaktdata escapes og begge språk og portalens ikon beholdes", () => {
  const html = renderLegal("contact", "en", {
    portal: true,
    config: { ...legalConfig, manager: "<script>alert(1)</script>" },
  });
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>alert\(1\)/);
  assert.match(html, /General manager/);
  assert.match(html, /dinvenn-logo-dark.png/);
  assert.equal(legalPath("privacy", "en"), "/en/privacy/");
  assert.equal(legalPath("contact"), "/kontakt/");
});
