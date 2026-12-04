import { readFileSync } from "node:fs";
import {
  legalConfig,
  policiesReady,
  legalPath,
} from "../packages/core/src/legal-config.ts";
import { labels, sections } from "./legal-content.mjs";
export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
export const legalPages = ["privacy", "terms", "contact"];
const css = `:root{color-scheme:light;--bg:#fff7f0;--ink:#3b2a3a;--muted:#746470;--card:#fffdfb;--border:#e7d9d1;--accent:#ffc9a8}html[data-theme=dark]{color-scheme:dark;--bg:#151319;--ink:#f5edf4;--muted:#c4b7c2;--card:#242027;--border:#49404b;--accent:#594236}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.7 system-ui,sans-serif}a{color:inherit;text-underline-offset:4px;overflow-wrap:anywhere}a:hover{text-decoration-thickness:2px}a:focus-visible,button:focus-visible{outline:3px solid #e9987b;outline-offset:4px}header,main,footer{max-width:980px;margin:auto;padding:24px}header{display:flex;align-items:center;justify-content:space-between;gap:18px;border-bottom:1px solid var(--border)}.brand{display:flex;align-items:center;gap:12px;font-size:28px;font-weight:850;text-decoration:none}.brand img{width:48px;height:48px;border-radius:13px;object-fit:cover}nav,.tools{display:flex;flex-wrap:wrap;gap:18px;align-items:center}button,.button{border:1px solid var(--border);border-radius:13px;background:var(--card);color:var(--ink);padding:10px 18px;font:inherit;cursor:pointer;display:inline-block;text-decoration:none}button:hover,.button:hover{background:var(--accent)}.eyebrow{color:var(--muted);letter-spacing:.16em;font-size:12px;font-weight:750}h1{font-size:clamp(32px,6vw,48px);line-height:1.15;margin:12px 0 20px}h2{font-size:23px;line-height:1.35;margin:0 0 12px}p{margin:0 0 16px}.muted{color:var(--muted)}.intro{padding:30px 0 10px}.card{background:var(--card);border:1px solid var(--border);border-radius:24px;padding:clamp(20px,5vw,32px);margin:20px 0}.notice{border-left:5px solid #e9987b;background:var(--accent);padding:20px;border-radius:15px;font-weight:700}.toc a{display:block;margin:8px 0}section{scroll-margin-top:20px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:16px}.grid .card{margin:0}dl{margin:0}dt{color:var(--muted);font-size:14px}dd{margin:0 0 14px;overflow-wrap:anywhere}footer{border-top:1px solid var(--border);margin-top:36px;font-size:14px}.skip{position:absolute;left:-9999px}.skip:focus{left:20px;top:15px;background:var(--card);padding:10px;z-index:2}@media(max-width:500px){header,main,footer{padding:18px}.brand{font-size:23px}.tools{gap:10px}nav{gap:12px}.tools .button,button{padding:8px 12px}}`;
const themeScript = `try{const theme=localStorage.getItem('dinvenn-theme');if(theme==='dark'||theme==='light')document.documentElement.dataset.theme=theme}catch{};`;
export function renderLegal(
  page,
  lang = "nb",
  { config = legalConfig, preview = false, portal = false } = {},
) {
  const logo = preview
    ? `data:image/png;base64,${readFileSync(new URL("../apps/mobile/web/public/icon-192.png", import.meta.url)).toString("base64")}`
    : portal
      ? "/dinvenn-logo-dark.png"
      : "/icon-192.png";
  const l = labels[lang],
    en = lang === "en",
    ready = policiesReady(config),
    draft = page !== "contact" && !ready;
  if (config.status === "published" && !ready)
    throw Error(
      "Legal publication is missing confirmed identity, region or review information.",
    );
  const e = escapeHtml,
    nav = legalPages
      .filter((p) => p === "contact" || ready || preview)
      .map(
        (p) =>
          `<a href="${legalPath(p, lang)}" ${p === page ? 'aria-current="page"' : ""}>${l[p]}${p !== "contact" && !ready ? " · " + (en ? "draft" : "utkast") : ""}</a>`,
      )
      .join("");
  const mail = (subject) =>
    `mailto:${encodeURIComponent(config.email)}?subject=${encodeURIComponent("DinVenn – " + subject)}`;
  const contact = `<section class="card"><h2>${l.operator}</h2><p>${e(config.legalName || config.operatorDescription)}</p><dl><dt>${l.manager}</dt><dd>${e(config.manager)}</dd><dt>${l.technical}</dt><dd>${e(config.technicalContact)}</dd>${config.organisationNumber ? `<dt>${l.org}</dt><dd>${e(config.organisationNumber)}</dd>` : ""}${config.publicAddress ? `<dt>${l.address}</dt><dd>${e(config.publicAddress)}</dd>` : ""}<dt>E-post / Email</dt><dd><a href="${mail(l.help)}">${e(config.email)}</a></dd></dl></section><div class="grid"><section class="card"><h2>${l.help}</h2><p>${en ? "Tell us what you were doing, what went wrong and which browser/device you used. A screenshot can help; hide personal details first." : "Fortell hva du prøvde å gjøre, hva som gikk galt og hvilken nettleser/enhet du brukte. Et skjermbilde kan hjelpe; skjul personlige opplysninger først."}</p><a class="button" href="${mail(l.help)}">${l.email}</a></section><section class="card"><h2>${l.rights}</h2><p>${en ? "Ask for access, correction or account deletion here. Signing out does not delete your account. A request is handled manually; nothing is deleted simply by opening this link." : "Her kan du be om innsyn, retting eller sletting av konto. Utlogging sletter ikke kontoen. Forespørselen håndteres manuelt; ingenting slettes bare ved å åpne lenken."}</p><a class="button" href="${mail(l.rights)}">${l.email}</a></section><section class="card"><h2>${l.offers}</h2><p>${en ? "Contact the business shown on the offer first about goods, services or redemption conditions. If a code or the website fails, contact our technical contact." : "Kontakt først bedriften som står på tilbudet om varen, tjenesten eller innløsningsvilkår. Ved feil med en kode eller nettsiden kan du kontakte vår tekniske kontakt."}</p></section></div><p class="muted" style="margin-top:20px">${l.emailNote} ${l.avoid}</p>`;
  const rows = sections(page, lang, config);
  if (
    ready &&
    page !== "contact" &&
    /utkast|draft|Foreslått|Proposed|not yet verified|ikke bekreftet/i.test(
      rows.flat().join(" "),
    )
  ) {
    throw Error(
      "Policy text still contains provisional statements. Finish the legal copy before publishing.",
    );
  }
  const body =
    page === "contact"
      ? contact
      : draft && !preview
        ? `<section class="card"><h2>${l.pending}</h2><p>${l.pendingText}</p><a class="button" href="${legalPath("contact", lang)}">${l.contact}</a></section>`
        : `${draft ? `<p class="notice" role="status">${l.draft}</p>` : ""}<section class="card toc"><h2>${l.toc}</h2>${rows.map(([title], i) => `<a href="#section-${i}">${e(title)}</a>`).join("")}</section>${rows.map(([title, text], i) => `<section class="card" id="section-${i}"><h2>${e(title)}</h2><p>${e(text)}</p></section>`).join("")}${page === "privacy" ? `<p><a href="https://www.datatilsynet.no/om-datatilsynet/kontakt-oss/klage-til-datatilsynet/">${en ? "Complain to Datatilsynet" : "Klage til Datatilsynet"}</a></p>` : ""}`;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${draft ? '<meta name="robots" content="noindex,nofollow">' : ""}<title>${l[page]} | DinVenn</title><meta name="description" content="${l[page]} – DinVenn"><link rel="icon" href="${logo}"><style>${css}</style><script>${themeScript}</script></head><body><a class="skip" href="#content">${en ? "Skip to content" : "Til innholdet"}</a><header><a class="brand" href="/"><img src="${logo}" alt="">DinVenn</a><div class="tools"><a class="button" href="${legalPath(page, en ? "nb" : "en")}" lang="${en ? "nb" : "en"}" aria-label="${en ? "Bytt til norsk" : "Switch to English"}">${en ? "🇬🇧" : "🇳🇴"}</a><button id="theme" aria-label="${l.theme}">☀</button></div></header><main id="content"><nav aria-label="${en ? "Information" : "Informasjon"}">${nav}</nav><div class="intro"><span class="eyebrow">DINVENN · ${en ? "LOCAL FRIENDS" : "LOKALE VENNER"}</span><h1>${l[page]}</h1><p class="muted">${l.updated}: ${e(config.version)}</p></div>${body}<a href="/">← ${l.back}</a></main><footer><nav>${nav}</nav><p>DinVenn ♥ ${en ? "Support your locals." : "Heia de lokale."}</p></footer><script>const button=document.getElementById('theme');function icon(){button.textContent=document.documentElement.dataset.theme==='dark'?'☾':'☀'}icon();button.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('dinvenn-theme',next)}catch{}icon()});</script></body></html>`;
}
export function legalPlugin({ portal = false } = {}) {
  return {
    name: "dinvenn-legal-pages",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname =
          new URL(request.url ?? "/", "http://localhost").pathname.replace(
            /\/$/,
            "",
          ) + "/";
        for (const lang of ["nb", "en"])
          for (const page of legalPages)
            if (pathname === legalPath(page, lang)) {
              response.statusCode = 200;
              response.setHeader("Content-Type", "text/html; charset=utf-8");
              response.end(renderLegal(page, lang, { portal }));
              return;
            }
        next();
      });
    },
    generateBundle() {
      for (const lang of ["nb", "en"])
        for (const page of legalPages)
          this.emitFile({
            type: "asset",
            fileName: legalPath(page, lang).slice(1) + "index.html",
            source: renderLegal(page, lang, { portal }),
          });
    },
  };
}
