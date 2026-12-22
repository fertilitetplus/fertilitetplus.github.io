/* Fertilitetsutredning — /pages/fertilitetsutredning (Sophies landningssida).
   Text: dokument A "Fertilitetsutredning – landningssida", godkänd av Marie
   18 december 2026, klartecken från Sophie 22 december 2026.
   Delarna ligger i data/fertilitetsutredning/. Skalet (sidhuvud, sidfot,
   skript) tas från den byggda sidan i ut/, så menyn följer med.
   Körs av bygg/bygg.mjs efter stadsknapparna. */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bytMitten } from "./bygg-utlandssidorna.mjs";
import { BOKNING } from "./bygg-bokasidan.mjs";
import { JSDOM } from "jsdom";

const HAR = path.dirname(fileURLToPath(import.meta.url));
const DEL = path.join(HAR, "data", "fertilitetsutredning");
const DOMAN = "https://fertilitetplus.se";
const ADRESS = "/pages/fertilitetsutredning";
const TITEL = "Fertilitetsutredning: vad ingår och pris | FertilitetPlus";
const BESKRIVNING = "Vad ingår i en fertilitetsutredning för kvinna och man, och när ska du söka? 2 900 kr utan remiss i Stockholm och Göteborg. Svar per telefon.";
const PUBLICERAD = "2026-12-22";
const PUBLICERAD_TEXT = "22 december 2026";
const GRANSKAD = "2026-12-18";
/* Länken "Läs om missfall och utredning" tas med först när missfallssidan finns i bygget. */
const MISSFALL = "/pages/missfall";


const lank = (nyckel) => {
  const [tjanst, klinik] = nyckel.split(".");
  const v = BOKNING[tjanst]?.[klinik];
  if (!v || !v[0].url) throw new Error(`ingen bokningslänk för ${nyckel}`);
  return v[0].url;
};
const fyllMed = (missfall) => (s) =>
  (missfall ? s.replace(/\{\{MISSFALL\}\}/g, MISSFALL)
            : s.replace(/\s*<a [^>]*href="\{\{MISSFALL\}\}"[^>]*>[\s\S]*?<\/a>/g, ""))
  .replace(/\{\{PUBLICERAD\}\}/g, PUBLICERAD_TEXT).replace(/\{\{([a-z]+\.[a-z]+)\}\}/g, (_, k) => lank(k));

const CSS = `<style id="fp-fu-stil">
#fp-fu{max-width:1180px;margin:0 auto;padding:0 20px 40px;color:#3A3530;font-size:16px}
#fp-fu .fu-rutnat{display:grid;grid-template-columns:minmax(0,1fr) 340px;column-gap:56px;align-items:start}
#fp-fu .fu-topp{grid-column:1;grid-row:1}
#fp-fu .fu-sida{grid-column:2;grid-row:1/span 2;align-self:stretch;display:flex;flex-direction:column;gap:16px;padding-top:24px}
/* Bokningsrutan följer med när man skrollar; rutorna under glider in under den. */
#fp-fu .fu-cta{position:sticky;top:24px;z-index:2;box-shadow:0 0 0 12px #F8F6F2}
#fp-fu .fu-resten{grid-column:1;grid-row:2;min-width:0}
#fp-fu a{text-underline-offset:3px}
#fp-fu a:not([style*="color"]){color:#3A3530}
#fp-fu .fu-marie{color:#8A4B2E;background:#F6E7DF;border-radius:4px;padding:0 4px}
#fp-fu table{width:100%;border-collapse:collapse}
#fp-fu details{border-bottom:1px solid #E4E1DB}
#fp-fu summary{list-style:none;cursor:pointer;min-height:56px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;font-size:17px;font-weight:500}
#fp-fu summary::-webkit-details-marker{display:none}
#fp-fu .fu-ikon{flex:none;width:14px;height:14px;position:relative}
#fp-fu .fu-ikon::before,#fp-fu .fu-ikon::after{content:"";position:absolute;left:0;top:6px;width:14px;height:1.5px;background:#566B59}
#fp-fu .fu-ikon::after{transform:rotate(90deg);transition:transform .2s}
#fp-fu details[open] .fu-ikon::after{transform:rotate(0)}
#fp-fu details>p{margin:0 0 14px;font-size:15px;line-height:1.6;color:#3E3934}
#fp-fu a[data-bokning],#fp-fu .fu-cta a{min-height:44px}
#fp-fu .fu-rutnat a[style*="display: flex"]{min-height:44px}
/* fristående textlänkar: 44 px tryckyta */
#fp-fu .fu-rutnat a[style^="font-size"]{display:inline-flex;align-items:center;align-self:flex-start;min-height:44px}
.fu-botten{display:none}
@media (max-width:960px){
  #fp-fu{padding:0 20px 32px}
  #fp-fu .fu-rutnat{display:block}
  #fp-fu .fu-sida{position:static;padding:8px 0 0}
  #fp-fu .fu-infor{display:none!important}
  #fp-fu .fu-cta{position:static;box-shadow:none}
  #fp-fu nav[aria-label="Brödsmulor"]{margin-bottom:12px!important}
  #fp-fu h1{font-size:31px!important;margin-bottom:8px!important}
  #fp-fu .fu-topp>p:first-of-type{margin-bottom:6px!important}
  #fp-fu .direct-answer{font-size:17px!important;margin-bottom:16px!important}
  #fp-fu h2{font-size:27px!important}
  #fp-fu table{font-size:14px!important}
  #fp-fu th,#fp-fu td{padding-right:8px!important}
  .fu-botten{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;gap:10px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#F8F6F2;border-top:1px solid #E4E1DB;box-shadow:0 -4px 12px rgba(0,0,0,.05)}
  .fu-botten a{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:10px;text-decoration:none;font-size:15px;font-weight:500}
  .fu-botten .fu-boka{flex:1;background:#3A3530;color:#fff}
  .fu-botten .fu-ring{width:120px;border:1px solid #3A3530;color:#3A3530}
  body{padding-bottom:76px}
}
</style>`;

const BOTTEN = `<nav class="fu-botten" aria-label="Snabbval">
  <a class="fu-boka" href="#boka">Boka tid</a>
  <a class="fu-ring" href="tel:+46101903690" aria-label="Ring 010 190 36 90">Ring</a>
</nav>`;

function lasStil(el, prop, v) {
  const ovrigt = (el.getAttribute("style") || "")
    .split(";").map((x) => x.trim()).filter((x) => x && !x.toLowerCase().startsWith(prop + ":"));
  el.setAttribute("style", [...ovrigt, `${prop}: ${v} !important`].join("; ") + ";");
}
function lasLuft(html) {
  const dom = new JSDOM(`<body>${html}</body>`);
  const d = dom.window.document;
  for (const el of d.querySelectorAll("#fp-fu section, #fp-fu section > div")) {
    for (const sida of ["top", "right", "bottom", "left"]) {
      const v = el.style.getPropertyValue(`padding-${sida}`) || "0px";
      lasStil(el, `padding-${sida}`, v);
    }
  }
  /* Sajten tvingar också h2 till 28 px och rutnät till en spalt i mobil.
     Små rubriker (etiketter) och knappar sida vid sida ska behålla Sophies mått. */
  for (const el of d.querySelectorAll("#fp-fu :is(h2,h3)")) {
    const fs = el.style.getPropertyValue("font-size");
    if (fs && !/Cormorant/.test(el.style.getPropertyValue("font-family"))) lasStil(el, "font-size", fs);
  }
  for (const el of d.querySelectorAll("#fp-fu [style*='grid-template-columns']")) {
    const g = el.style.getPropertyValue("grid-template-columns");
    if (g === "1fr 1fr" || g === "160px 1fr") lasStil(el, "grid-template-columns", g);
  }
  return d.body.innerHTML;
}

function jsonld() {
  const FAQ = [
    ["Behöver jag remiss?", "Nej. Du bokar själv i Stockholm eller Göteborg."],
    ["Finns det en åldersgräns?", "Nej. Utredningen anpassas efter dig och din situation."],
    ["Kan vi utredas samtidigt?", "Ja. Kvinnans utredning och mannens spermaprov bokas var för sig och kan göras parallellt."],
    ["Hur länge ska man avstå från utlösning före ett spermaprov?", "2 till 5 dagar."],
    ["Måste vi ha försökt i ett år innan vi bokar?", "Nej. 1 till 1,5 år, eller sex månader om kvinnan är 35 eller äldre, är när en utredning rekommenderas. Du kan boka tidigare om du vill veta mer."],
    ["Hittar utredningen alltid en orsak?", "Nej. Ibland visar proverna inget som förklarar varför graviditeten dröjer. Det kallas oförklarad barnlöshet, och det finns behandling även då."],
  ];
  const URL = DOMAN + ADRESS;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage", "@id": URL + "#webpage", url: URL,
        name: "Fertilitetsutredning: vad ingår och vad kostar det?", inLanguage: "sv-SE",
        description: BESKRIVNING,
        about: { "@type": "MedicalCondition", name: "Ofrivillig barnlöshet", alternateName: "Infertilitet" },
        mainEntity: { "@type": "DiagnosticProcedure", name: "Fertilitetsutredning", offers: { "@type": "Offer", price: "2900", priceCurrency: "SEK" } },
        audience: { "@type": "PeopleAudience", audienceType: "Patient" },
        author: { "@type": "Organization", name: "FertilitetPlus", url: DOMAN },
        reviewedBy: { "@type": "Person", name: "Marie Antonsson", jobTitle: "Barnmorska" },
        lastReviewed: GRANSKAD, datePublished: PUBLICERAD, dateModified: PUBLICERAD,
        breadcrumb: { "@id": URL + "#breadcrumb" },
        speakable: { "@type": "SpeakableSpecification", cssSelector: [".direct-answer", ".tldr"] },
        citation: [
          "https://pmc.ncbi.nlm.nih.gov/articles/PMC10546081/",
          "https://www.who.int/publications/i/item/9789240030787",
          "https://www.who.int/publications/i/item/9789240115774",
          "https://www.asrm.org/practice-guidance/practice-committee-documents/definition-of-infertility/",
          "https://www.1177.se/barn--gravid/barnloshet/ofrivillig-barnloshet/",
        ],
      },
      {
        "@type": "BreadcrumbList", "@id": URL + "#breadcrumb",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Start", item: DOMAN + "/" },
          { "@type": "ListItem", position: 2, name: "Fertilitetsutredning", item: URL },
        ],
      },
      {
        "@type": "FAQPage", "@id": URL + "#faq",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
}

export async function byggFertilitetsutredning(ut) {
  const las = (f) => fs.readFile(path.join(DEL, f), "utf8");
  const [topp, sida, rest] = await Promise.all(["del_top.html", "del_aside.html", "del_rest.html"].map(las));
  const fil = path.join(ut, ADRESS.slice(1) + ".html");
  const harMissfall = await fs.access(path.join(ut, "pages/missfall.html")).then(() => true, () => false);
  const fyll = fyllMed(harMissfall);
  let mitten = `
  <main id="fp-fu" data-sida="fertilitetsutredning">
  ${CSS}
  <div class="fu-rutnat">
  <div class="fu-topp">
  ${fyll(topp)}
  </div>
  ${fyll(sida)}
  <div class="fu-resten">
  ${fyll(rest)}
  </div>
  </div>
  </main>
  ${BOTTEN}
  `;
  
  /* Sajtens gemensamma stil ger alla <section> och <section> > div 24/64 px
     luft med !important i mobil. Här ska Sophies mått gälla, så varje sådan
     ruta får sin luft låst i sin egen style (inline !important vinner). */
  /* Lås ett värde med !important i elementets style (jsdom byter inte
     prioritet när värdet är detsamma, så vi skriver om attributet). */
  mitten = lasLuft(mitten);
  if (/\{\{|\[Marie|fu-marie"/.test(mitten)) throw new Error("fertilitetsutredning: platshållare eller Marie-markering kvar");
  /* Frågorna i FAQPage måste stå ordagrant på sidan. */
  for (const q of jsonld()["@graph"][2].mainEntity) {
    if (!mitten.includes(q.name) || !mitten.includes(q.acceptedAnswer.text)) throw new Error(`fertilitetsutredning: FAQ-texten skiljer sig från sidan: ${q.name}`);
  }
  let h = await fs.readFile(fil, "utf8");
  h = bytMitten(h, mitten);
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${TITEL}</title>`)
       .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${BESKRIVNING}">`)
       .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${TITEL}">`)
       .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${BESKRIVNING}">`)
       .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${DOMAN}${ADRESS}">`);
  h = h.replace("</head>", `<script type="application/ld+json">${JSON.stringify(jsonld())}</script>\n</head>`);
  await fs.writeFile(fil, h, "utf8");
  return { fil: path.relative(ut, fil), missfallslank: harMissfall };
}
