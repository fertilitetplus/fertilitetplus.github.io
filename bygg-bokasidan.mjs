/**
 * Bokningssidan — /pages/boka-tid
 * ===============================
 *
 * Version 2 enligt Sophies designbrief v2 (25 november 2026) och skisserna
 * "Boka tid v2 – mobil" och "Boka tid v2 – desktop". Publicerad 2 december.
 * Förslag A (24 november) var första versionen.
 *
 * Varför sidan byggs här och inte i Claude Design
 * -----------------------------------------------
 * Claude Design stänger 14 december 2026 och projekten följer inte med.
 * Sidan behöver dessutom beteende som en frusen designexport inte kan bära:
 * klinikväljaren, raderna som fälls ut och situationsraderna. Därför byggs
 * den som utlandssidorna: skalet (huvud, meny, sidfot, typsnitt,
 * cookiebanner, mätning) klipps ur den redan byggda Boka tid-sidan och
 * bara mittpartiet byts ut. Chattskripten tas bort på den här sidan.
 *
 * Texter
 * ------
 * Layout och texter är v2:s. Fälten som stod [Fyll i] har Maries texter.
 * Avvikelser från v2 står i ANDRINGAR. Priser är kontrollerade mot
 * prislistan och patient.nu.
 *
 * Bokningslänkarna
 * ----------------
 * Linneas direktlänkar per tidstyp: …/calendar/<tidbok>/<tidstyp>#step-3.
 * De ligger i BOKNING. Det är det enda som behöver röras om de ändras.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { bytMitten } from "./bygg-utlandssidorna.mjs";

const DOMAN = "https://fertilitetplus.se";
export const ADRESS = "/pages/boka-tid";

const TITEL = "Boka tid | FertilitetPlus";
const BESKRIVNING =
  "Välj klinik och tjänst och boka direkt i vår kalender. Ingen remiss, inga väntetider.";

/* --- Bokningslänkar ------------------------------------------------ */

/* Linneas direktlänkar, 24 november 2026. Adressen väljer tidstypen
   själv (…/calendar/<tidbok>/<tidstyp>#step-3), så patienten kommer rakt
   till lediga tider. Varje länk är provad som ny besökare (utan kaka):
   rätt tidstyp väljs. bygg/bokningslankar.mjs låter #step-3 stå kvar på
   sådana länkar. */
const STHLM = "0379a26c-f48f-4891-b471-6cae888ed84f";
const GBG = "748d53eb-37d6-4359-9a49-2b2f62b73245";
const typ = (tidbok, id) => `https://patient.nu/portal/public/calendar/${tidbok}/${id}#step-3`;

/* BOKNING — per tjänst och stad en lista med bokningsval.
     text – vad knappen på vår sida heter när det finns flera val
     url  – direktlänken till tidstypen
   Ett val ger knappen "Välj tid i Stockholm/Göteborg". Flera val ger en
   knapp per val. null = tjänsten finns inte på den kliniken. */
const hart = (s) => s.replace(/(\d) (\d)/g, "$1\u00a0$2").replace(/ kr\b/g, "\u00a0kr");
const val = (url, text = "") => ({ text: hart(text), url });
/* Intralipid på helg bokas inte i kalendern: tiderna öppnas på förfrågan.
   I stället för en bokningsknapp (som bara hade visat "Inga bokningsbara
   tider") visas Sophies text med telefonnumret. Beslut 1–2 december. */
const FORFRAGAN = "Helgtider för Intralipid öppnas på förfrågan. Ring oss på 010 190 36 90 under vardagar, så återkommer vi med en bekräftad tid.";
const forfragan = (text) => ({ text: hart(text), url: null, forfragan: FORFRAGAN });
export const BOKNING = {
  fert:    { sthlm: [val(typ(STHLM, 10292))], gbg: [val(typ(GBG, 10168))] },
  sperma:  { sthlm: [val(typ(STHLM, 10305), "Spermaprov, 2 200 kr"),
                     val(typ(STHLM, 12529), "Spermaprov + DNA-fragmentering, 7 900 kr")],
             gbg:   [val(typ(GBG, 10162), "Spermaprov, 2 200 kr"),
                     /* 12546 ger serverfel (500) sedan 2/12. Tills Linnea har en ny
                        direktlänk: tidboken, där typen väljs i första steget. */
                     val(`https://patient.nu/portal/public/calendar/${GBG}#step-1`, "Spermaprov + oxidativ stress, 3 800 kr")] },
  immun:   { sthlm: [val(typ(STHLM, 10311))], gbg: [val(typ(GBG, 10147))] },
  lakare:  { sthlm: [val(typ(STHLM, 10301))], gbg: null },
  utland:  { sthlm: [val(typ(STHLM, 10308))], gbg: [val(typ(GBG, 12376))] },
  nipt:    { sthlm: [val(typ(STHLM, 10293))], gbg: null },
  dropp:   { sthlm: [val(typ(STHLM, 10299), "Intralipid, 1 600 kr"),
                     forfragan("Intralipid helg, 2 200 kr"),
                     val(typ(STHLM, 10304), "IVIG, 2 500 kr"),
                     val(typ(STHLM, 10319), "Multivitamin, 900 kr"),
                     val(typ(STHLM, 10317), "C-vitamin, 850 kr")],
             gbg:   [val(typ(GBG, 10149), "Intralipid, 1 600 kr"),
                     forfragan("Intralipid helg, 2 200 kr"),
                     val(typ(GBG, 10156), "IVIG, 2 500 kr"),
                     val(typ(GBG, 10171), "Multivitamin, 900 kr"),
                     val(typ(GBG, 10169), "C-vitamin, 850 kr")] },
  bm:      { sthlm: [val(typ(STHLM, 10300))], gbg: [val(typ(GBG, 12375))] },
  telefon: { sthlm: [val(typ(STHLM, 10306))], gbg: [val(typ(GBG, 12371))] },
};
const forsta = (id, k) => (BOKNING[id][k] ? BOKNING[id][k][0].url : null);

/* --- Innehållet ---------------------------------------------------- */
/* Texterna är sajtens egna: Boka tid-sidan, prislistan och tjänstesidorna
   som de ligger live 24 november. */

const KLINIK = {
  sthlm: {
    namn: "Stockholm",
    adress: "Värtavägen 30, 115 53 Stockholm",
    kort: "Värtavägen 30, Stockholm",
    tider: "Mån–tors 09:00–17:00, fre 09:00–16:00",
    extra: "Lunch 12:00–12:30. Lör–sön efter förfrågan.",
    karta: "https://www.google.com/maps/search/?api=1&query=V%C3%A4rtav%C3%A4gen+30%2C+115+53+Stockholm",
  },
  gbg: {
    namn: "Göteborg",
    adress: "Askims kyrkväg 46, 436 42 Askim",
    kort: "Askims kyrkväg 46, Askim",
    /* Sophies brief v2, punkt 3 och 9 */
    tider: "Tider efter förfrågan",
    extra: "",
    karta: "https://www.google.com/maps/search/?api=1&query=Askims+kyrkv%C3%A4g+46%2C+436+42+Askim",
  },
};

/* --- Tjänsterna (Sophies v2, 25 november) ----------------------------
   Namn, kort beskrivning och "Vad som ingår" är v2:s. Fälten som stod
   [Fyll i] i v2 har Maries texter (via Sophie 2 december, bekräftade av
   Jonna). Tomt fält visas inte: inga [Fyll i] på sajten.
   namnBoka = hur tjänsten heter i knappen "Boka … i Stockholm". */
const TJANSTER = [
  {
    id: "dropp", namn: "Droppbehandling", namnBoka: "dropp",
    kort: "Intralipid, IVIG och vitaminer",
    pris: "från 850 kr", tid: "45–120 min",
    ingar: "Intralipid, IVIG (specialdropp), multivitamin eller C-vitamin.",
    andrar: "Typ av dropp: C-vitamin 850 kr, multivitamin 900 kr, Intralipid 1 600 kr (helg 2 200 kr), IVIG 2 500 kr.",
    svar: "Inga svar, det är en behandling.",
    boka: "Alla vardagar. Helgtider på förfrågan, ring oss på 010 190 36 90.",
    /* Sajtens egen text (prislistan). Inte i v2, men viktigt före behandling. */
    tankPa: "För Intralipid behöver du tåla ägg och soja. IVIG är för dig som fått det utskrivet av läkare – du tar med ditt eget preparat.",
  },
  {
    id: "fert", namn: "Fertilitetsutredning", namnBoka: "fertilitetsutredning",
    kort: "Varför dröjer graviditeten?",
    pris: "från 2 900 kr", tid: "30 min",
    ingar: "Konsultation, hormonprover, sköldkörtelprov och uppföljning per telefon.",
    andrar: "", // väntar på Marie
    svar: "Efter cirka en vecka. Vi ringer dig på en tid som bokas vid första besöket, och du får svaret digitalt.",
    boka: "Vilken dag som helst. Proverna tas på cykeldag 2–4.",
  },
  {
    id: "immun", namn: "Immunologisk utredning", namnBoka: "immunologisk utredning",
    kort: "Vid upprepade missfall eller misslyckad IVF",
    pris: "från 5 000 kr", tid: "30 min",
    ingar: "Bland annat NK-celler, sköldkörtel och koagulation.",
    andrar: "", // väntar på Marie
    svar: "Efter cirka en vecka. Vi ringer dig på en tid som bokas vid första besöket, och du får svaret digitalt.",
    boka: "Alla dagar utom fredagar, dagen före röd dag och röda dagar. Det beror på labbets regler.",
  },
  {
    id: "sperma", namn: "Spermaprov", namnBoka: "spermaprov",
    kort: "Analys av spermierna",
    pris: "från 2 200 kr", tid: "30 min",
    ingar: "Spermaprovsanalys.",
    andrar: "Med oxidativ stress 3 800 kr (bara i Göteborg). Med DNA-fragmentering 7 900 kr (bara i Stockholm).",
    svar: "Spermaprov samma dag. DNA-fragmentering nästa arbetsdag.",
    boka: "På alla utlagda tider.",
    /* Sajtens egen text (spermaprovsidan och prislistan). Inte i v2, men
       patienten behöver veta det före besöket. */
    tankPa: "Avhållsamhet inför provet är 2–5 dagar. Provet lämnas på kliniken, eller medhavt hemifrån – då behöver det vara hos oss senast en timme efter provtagning.",
  },
  {
    id: "lakare", namn: "Läkarbesök med ultraljud", namnBoka: "läkarbesök",
    kort: "Före eller under graviditet",
    pris: "1 900 kr", tid: "30 min",
    ingar: "Ultraljud och samtal med läkare.",
    andrar: "Fast pris.",
    svar: "",
    boka: "När det passar dig, till exempel tidigt i cykeln, runt ägglossningen eller under graviditeten.",
  },
  {
    id: "nipt", namn: "Fostertest NIPT", namnBoka: "NIPT",
    kort: "Harmony NIPT",
    pris: "6 500 kr", tid: "30 min",
    ingar: "Blodprov som undersöker fostrets kromosomer.",
    andrar: "Fast pris.",
    svar: "Efter cirka två veckor.",
    boka: "Från graviditetsvecka 11.",
  },
  {
    id: "utland", namn: "Inför behandling utomlands", namnBoka: "konsultation",
    kort: "Prover och ultraljud här hemma",
    pris: "1 200 kr", tid: "30 min",
    ingar: "Genomgång av klinikens provprotokoll, remisser och bokning av ultraljud.",
    andrar: "Konsultationen kostar 1 200 kr. Prover och behandlingar som din klinik önskar tillkommer.",
    svar: "",
    boka: "När du har fått provprotokollet från din klinik.",
  },
];

/* Grön ruta: "Vill du prata med någon först?" (v2 punkt 6) */
const PRATA = [
  { id: "telefon", namn: "Telefonkonsultation, 15 min", pris: "250 kr", fyllt: true },
  { id: "bm", namn: "Besök hos barnmorska", pris: "900 kr", fyllt: false },
];

/* Situationsrader (v2 punkt 5). till = tjänst som fälls ut, eller
   "prata" = den gröna rutan. Rad 2 och 3: Maries kopplingar och ordalydelse. */
const SITUATIONER = [
  { text: "Vi har försökt ett tag utan att lyckas", leder: "Fertilitetsutredning", till: "fert" },
  { text: "Jag har haft ett missfall", leder: "Telefonkonsultation, 15 min", till: "prata" },
  { text: "Jag har haft två eller fler missfall eller IVF utan resultat", leder: "Immunologisk utredning", till: "immun" },
  { text: "Jag är gravid", leder: "Läkarbesök med ultraljud eller NIPT", till: "lakare" },
  { text: "Vi ska göra IVF eller behandling utomlands", leder: "Konsultation vid utlandsbehandling", till: "utland" },
  { text: "Jag vill testa spermierna", leder: "Spermaprov", till: "sperma" },
  { text: "Jag vet inte", leder: "Vi hjälper dig välja", till: "prata" },
];

/* Bra att veta (v2 punkt 8). "Som i dag" = sajtens nuvarande text. */
const VETA = [
  ["När ska jag boka fertilitetsutredning?", "Vilken dag som helst. Proverna tas på cykeldag 2–4."],
  ["Immunologiska prover", "Provtagning kan inte ske på fredagar, dag före röd dag eller på röd dag, på grund av bestämmelser från labbet."],
  ["Vem kan boka?", "Du bokar själv, direkt. Vi har ingen åldersgräns och alla är välkomna, oavsett relation eller livssituation."],
  ["Betalning", "Vid konsultation på telefon betalar du med Swish innan samtalet. På kliniken kan du dela upp betalningen med Klarna – meddela oss vid ditt besök."],
  ["Avbokning", "Avboka senast 24 timmar innan. Uteblivet besök debiteras 450 kr."],
];

/* Avvikelser från v2, för granskningen före publicering. */
export const ANDRINGAR = [
  "Maries texter ersätter v2:s [Fyll i] och v2:s text för När du kan boka (fertilitetsutredning). Tomma fält (Vad som ändrar priset för fertilitets- och immunologisk utredning, När svaren kommer för läkarbesök och utlandskonsultation) visas inte.",
  "Situationsraden om missfall leder till telefonkonsultationen (Marie), inte besök hos barnmorska.",
  "Spermaprov och dropp har en kort Tänk på-rad med sajtens egna texter (avhållsamhet; ägg och soja, IVIG). De finns inte i v2.",
  "Spermaprov har en extra knapp för DNA-fragmentering (Stockholm) respektive oxidativ stress (Göteborg), och dropp en knapp per dropp, eftersom de bokas som egna tidstyper.",
  "Klinikernas tider är sajtens (09:00), inte v2:s (09.00). Göteborg: Sophies text.",
  "Du träffar oss är byggd men dold tills foton och Fridas text finns.",
  "Menyn (Varukorg, Produkter) och telefonnumret i headern ändras för hela sajten i samma steg som varukorgen tas bort, inte bara här.",
  "Rubrikerna i Cormorant 400 kursiv (500 finns inte bland sajtens typsnitt).",
];

/* --- HTML ---------------------------------------------------------- */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const TEL = '<a href="tel:+46101903690">010 190 36 90</a>';
const telLank = (s) => esc(s).replace(/010 190 36 90/, TEL);

const pil = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;

/* Bokningsknappar per stad, färdiga som HTML (byggs här, inte i skriptet). */
function bokknappar(t, k) {
  const v = BOKNING[t.id][k];
  if (!v) return "";
  const stad = KLINIK[k].namn;
  /* Knappens text säger vad och var (v2 punkt 4). Spermaprov och dropp har
     en knapp per tidstyp; namnen nedan måste finnas för varje val. */
  const NAMN = {
    "Spermaprov": "spermaprov",
    "Spermaprov + DNA-fragmentering": "spermaprov med DNA-fragmentering",
    "Spermaprov + oxidativ stress": "spermaprov med oxidativ stress",
    "Intralipid": "Intralipid", "IVIG": "IVIG",
    "Multivitamin": "multivitamindropp", "C-vitamin": "C-vitamindropp",
  };
  const knappar = v.filter((o) => o.url).map((o, i) => {
    let text;
    if (v.length === 1) text = `Boka ${t.namnBoka} i ${stad}`;
    else {
      const n = NAMN[o.text.split(",")[0]];
      if (!n) throw new Error(`bokningssidan: inget knappnamn för "${o.text}"`);
      text = `Boka ${n} i ${stad}`;
    }
    return `<a class="fpb-boka${i === 0 ? "" : " sekundar"}" href="${esc(o.url)}" target="_blank" rel="noopener" data-bokning>${esc(text)}</a>`;
  });
  return `<div class="fpb-bokval" data-visa="${k}">${knappar.join("")}</div>`;
}

function falt(etikett, text) {
  return text ? `<div class="fpb-falt"><p class="fpb-faltrubrik">${etikett}</p><p>${telLank(text)}</p></div>` : "";
}

function rad(t) {
  const baraSthlm = !BOKNING[t.id].gbg;
  return `
      <li class="fpb-rad" id="fpb-${t.id}"${baraSthlm ? " data-bara-sthlm" : ""}>
        <button type="button" class="fpb-radknapp" aria-expanded="false" aria-controls="fpb-panel-${t.id}">
          <span class="fpb-radtext">
            <span class="fpb-namn">${esc(t.namn)}</span>
            <span class="fpb-kort">${esc(t.kort)}</span>
            <span class="fpb-pris"><strong>${esc(t.pris)}</strong> <span>${esc(t.tid)}</span></span>
            ${baraSthlm ? '<span class="fpb-bara">Finns bara i Stockholm</span>' : ""}
          </span>
          <span class="fpb-ikon" aria-hidden="true"><span class="fpb-pil">${pil}</span><span class="fpb-plus"></span></span>
        </button>
        <div class="fpb-panel" id="fpb-panel-${t.id}" hidden>
          <div class="fpb-faltgrid">
            ${falt("Vad som ingår", t.ingar)}
            ${falt("Vad som ändrar priset", t.andrar)}
            ${falt("När svaren kommer", t.svar)}
            ${falt("När du kan boka", t.boka)}
          </div>
          ${t.tankPa ? `<p class="fpb-tankpa"><strong>Tänk på:</strong> ${esc(t.tankPa)}</p>` : ""}
          ${bokknappar(t, "sthlm")}${bokknappar(t, "gbg")}
          ${baraSthlm ? '<p class="fpb-baratext" data-visa="gbg">Finns bara i Stockholm.</p>' : ""}
        </div>
      </li>`;
}

function prataRuta() {
  return `
  <div class="fpb-prata" id="fpb-prata" tabindex="-1" aria-labelledby="fpb-pratarubrik">
    <h2 id="fpb-pratarubrik">Vill du prata med någon först?</h2>
    <p>Prata med en barnmorska. Hon går igenom din situation och hjälper dig vidare till rätt utredning.</p>
    ${PRATA.map((o) => ["sthlm", "gbg"].map((k) => `<a class="fpb-knapp${o.fyllt ? " fyllt" : ""}" data-visa="${k}" href="${esc(forsta(o.id, k))}" target="_blank" rel="noopener" data-bokning><span>${esc(o.namn)}</span><span>${esc(o.pris)}</span></a>`).join("")).join("\n    ")}
    <p class="fpb-ringrad">Eller ring oss på ${TEL}</p>
  </div>`;
}

const IKON = {
  bock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#566B59" stroke-width="1.5" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg>',
  klocka: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#566B59" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  kort: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#566B59" stroke-width="1.5" aria-hidden="true"><path d="M4 7h16v10H4z"/><path d="M4 11h16"/></svg>',
};

function innehall() {
  const k = KLINIK;
  return `
<div id="fp-boka" data-klinik="sthlm">
<style>
#fp-boka{--kol:#3A3530;--linne:#F8F6F2;--sten:#EBE7E1;--morksalvia:#566B59;--text2:#3E3934;--text3:#615B55;--linje:#E4E1DB;--gron:#E6ECE5;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:var(--kol);background:var(--linne)}
#fp-boka *{box-sizing:border-box}
#fp-boka a{color:var(--kol)}
#fp-boka a:focus-visible,#fp-boka button:focus-visible,#fp-boka summary:focus-visible{outline:2px solid var(--kol);outline-offset:2px}
#fp-boka .fpb-wrap{max-width:1200px;margin:0 auto;padding:28px 20px 8px}
#fp-boka .fpb-etikett,#fp-boka h2.fpb-sm{margin:0;font-size:13px!important;line-height:1.4!important;letter-spacing:.14em;font-weight:600;color:var(--morksalvia);text-transform:uppercase}
#fp-boka h1{margin:10px 0 0;font-family:Cormorant,Georgia,serif;font-style:italic;font-weight:400;font-size:40px!important;line-height:1.05!important}
#fp-boka .fpb-intro{margin:10px 0 0;font-size:16px;line-height:1.5;color:var(--text2);max-width:30em}
#fp-boka .fpb-klinik{margin-top:22px;display:flex;flex-direction:column;gap:10px}
#fp-boka .fpb-seg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:4px;background:var(--sten);border-radius:12px}
#fp-boka .fpb-seg button{min-height:44px;border:0;border-radius:9px;font:inherit;font-size:15px;font-weight:500;cursor:pointer;background:transparent;color:var(--text3)}
#fp-boka .fpb-seg button[aria-pressed="true"]{background:#fff;color:var(--kol);box-shadow:0 1px 2px rgba(0,0,0,.08)}
#fp-boka .fpb-plats{margin:0;font-size:14px;line-height:1.5;color:var(--text3)}
#fp-boka .fpb-gbgruta{margin:0;padding:12px 14px;background:#fff;border:1px solid var(--linje);border-radius:12px;font-size:14px;line-height:1.5;color:var(--text2)}
#fp-boka .fpb-gbgruta a{font-weight:600}
#fp-boka .fpb-situationslank{align-self:flex-start;font-size:15px;font-weight:500;line-height:1.35;text-underline-offset:4px;padding:6px 0;min-height:44px;display:inline-flex;align-items:center}
#fp-boka[data-klinik="sthlm"] [data-visa="gbg"],#fp-boka[data-klinik="gbg"] [data-visa="sthlm"]{display:none!important}
#fp-boka .fpb-lista{margin-top:20px}
#fp-boka .fpb-lista h2.fpb-sm{padding-bottom:10px;border-bottom:1px solid var(--linje)}
#fp-boka .fpb-rader{list-style:none;margin:0;padding:0}
#fp-boka .fpb-rad{border-bottom:1px solid var(--linje);scroll-margin-top:90px}
#fp-boka .fpb-radknapp{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:14px;padding:16px 0;min-height:44px;cursor:pointer;color:var(--kol)}
#fp-boka .fpb-radknapp:focus-visible{outline:2px solid var(--kol);outline-offset:2px}
#fp-boka .fpb-radtext{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
#fp-boka .fpb-namn{font-size:18px;font-weight:500;line-height:1.3}
#fp-boka .fpb-kort{font-size:14px;line-height:1.4;color:var(--text3)}
#fp-boka .fpb-pris{font-size:14px;margin-top:3px;white-space:nowrap}
#fp-boka .fpb-pris strong{font-weight:600}
#fp-boka .fpb-pris span{color:var(--text3);margin-left:2px}
#fp-boka .fpb-bara{display:none;align-self:flex-start;margin-top:6px;font-size:12px;font-weight:500;color:#566B59;background:var(--gron);padding:3px 8px;border-radius:99px}
#fp-boka[data-klinik="gbg"] [data-bara-sthlm] .fpb-radtext>span:not(.fpb-bara){opacity:.55}
#fp-boka[data-klinik="gbg"] [data-bara-sthlm] .fpb-bara{display:inline-block}
#fp-boka .fpb-ikon{flex:none;display:flex;color:var(--kol)}
#fp-boka .fpb-pil{display:flex;transition:transform .15s}
#fp-boka [aria-expanded="true"] .fpb-pil{transform:rotate(90deg)}
#fp-boka .fpb-plus{display:none;width:36px;height:36px;border:1px solid var(--kol);border-radius:50%;align-items:center;justify-content:center;font-size:20px;font-weight:300;line-height:1}
#fp-boka .fpb-plus::before{content:"+"}
#fp-boka [aria-expanded="true"] .fpb-plus::before{content:"–"}
#fp-boka .fpb-panel{padding:0 0 20px}
#fp-boka .fpb-faltgrid{display:flex;flex-direction:column;gap:14px}
#fp-boka .fpb-falt p{margin:0;font-size:15px;line-height:1.5;color:var(--text2)}
#fp-boka .fpb-falt p.fpb-faltrubrik{margin:0 0 4px;font-size:12px;letter-spacing:.12em;font-weight:600;color:var(--morksalvia);text-transform:uppercase}
#fp-boka .fpb-falt a{font-weight:600;white-space:nowrap}
#fp-boka .fpb-tankpa{margin:14px 0 0;padding:10px 14px;background:#FBF1E8;border-radius:10px;font-size:14px;line-height:1.5;color:#4A2A1B}
#fp-boka .fpb-tankpa strong{font-weight:600}
#fp-boka .fpb-bokval{margin-top:16px;display:flex;flex-direction:column;gap:8px}
#fp-boka .fpb-boka{display:flex;align-items:center;justify-content:center;text-align:center;min-height:52px;padding:10px 22px;background:var(--kol);color:#F8F6F2!important;border:1px solid var(--kol);border-radius:12px;text-decoration:none;font-size:16px;font-weight:500;line-height:1.3}
#fp-boka .fpb-boka.sekundar{background:transparent;color:var(--kol)!important}
#fp-boka .fpb-baratext{margin:14px 0 0;font-size:14px;color:var(--text3)}
#fp-boka .fpb-allalank{margin-top:12px;font-size:15px;font-weight:500;min-height:44px;display:inline-flex;align-items:center;text-underline-offset:4px}
#fp-boka .fpb-situationer{margin-top:28px;scroll-margin-top:90px}
#fp-boka .fpb-situationer h2.fpb-sm{padding-bottom:6px}
#fp-boka .fpb-situationer ul{list-style:none;margin:0;padding:0}
#fp-boka .fpb-situationer li{border-bottom:1px solid var(--linje)}
#fp-boka .fpb-sitknapp{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:12px;padding:14px 0;min-height:56px;cursor:pointer;color:var(--kol)}
#fp-boka .fpb-sitknapp:focus-visible{outline:2px solid var(--kol);outline-offset:2px}
#fp-boka .fpb-sitknapp span:first-child{flex:1;display:flex;flex-direction:column;gap:2px}
#fp-boka .fpb-sitknapp strong{font-size:16px;font-weight:500;line-height:1.35}
#fp-boka .fpb-sitknapp small{font-size:13px;color:var(--text3)}
#fp-boka .fpb-sitknapp svg{flex:none;width:16px;height:16px}
#fp-boka .fpb-prata{margin-top:28px;padding:22px 20px;background:var(--gron);border-radius:16px;display:flex;flex-direction:column;gap:12px;scroll-margin-top:90px}
#fp-boka .fpb-prata:focus{outline:none}
#fp-boka .fpb-prata h2{margin:0;font-family:Cormorant,Georgia,serif;font-style:italic;font-weight:400;font-size:30px!important;line-height:1.1!important}
#fp-boka .fpb-prata p{margin:0;font-size:15px;line-height:1.5;color:#3E4A40}
#fp-boka .fpb-prata .fpb-ringrad{font-size:14px}
#fp-boka .fpb-prata .fpb-ringrad a{font-weight:600}
#fp-boka .fpb-knapp{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:10px 18px;border-radius:12px;text-decoration:none;font-size:15px;font-weight:500;border:1px solid var(--kol);background:#fff}
#fp-boka .fpb-knapp.fyllt{background:var(--kol);color:#F8F6F2!important}
#fp-boka .fpb-knapp span:last-child{white-space:nowrap;font-weight:400}
#fp-boka .fpb-traffa{display:none}
#fp-boka .fpb-veta{margin-top:36px}
#fp-boka .fpb-veta h2.fpb-sm{padding-bottom:4px}
#fp-boka .fpb-veta details{border-bottom:1px solid var(--linje)}
#fp-boka .fpb-veta summary{list-style:none;min-height:56px;padding:14px 0;display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:16px;font-weight:500;cursor:pointer}
#fp-boka .fpb-veta summary::-webkit-details-marker{display:none}
#fp-boka .fpb-veta summary::after{content:"+";font-size:20px;font-weight:300;color:var(--kol)}
#fp-boka .fpb-veta details[open] summary::after{content:"–"}
#fp-boka .fpb-veta details p{margin:0 0 16px;font-size:15px;line-height:1.55;color:var(--text2)}
#fp-boka .fpb-trygg{margin-top:24px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#fp-boka .fpb-trygg div{display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center;font-size:13px;line-height:1.35;color:var(--text2)}
#fp-boka .fpb-kliniker{margin-top:36px;padding-bottom:40px}
#fp-boka .fpb-klinikgrid{margin-top:12px;display:flex;flex-direction:column;gap:12px}
#fp-boka .fpb-kortklinik{padding:18px;background:#fff;border:1px solid var(--linje);border-radius:14px;display:flex;flex-direction:column;gap:4px;font-size:14px;line-height:1.5;color:var(--text3)}
#fp-boka .fpb-kortklinik strong{font-size:18px;font-weight:500;color:var(--kol)}
#fp-boka .fpb-kortklinik a{font-weight:500}
#fp-boka .fpb-kortklinik a.fpb-karta{margin-top:4px;min-height:44px;display:inline-flex;align-items:center;align-self:flex-start;text-underline-offset:4px}
@media (min-width:900px){
  #fp-boka .fpb-wrap{padding:32px 32px 8px}
  #fp-boka .fpb-topp{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:56px;align-items:start}
  #fp-boka h1{font-size:56px!important;line-height:1!important}
  #fp-boka .fpb-intro{font-size:17px;line-height:1.55}
  #fp-boka .fpb-lista{margin-top:0}
  #fp-boka .fpb-radknapp{padding:18px 20px;min-height:80px}
  #fp-boka .fpb-radtext{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:24px;row-gap:2px}
  #fp-boka .fpb-namn,#fp-boka .fpb-kort,#fp-boka .fpb-bara{grid-column:1}
  #fp-boka .fpb-pris{grid-column:2;grid-row:1 / span 2;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;margin:0}
  #fp-boka .fpb-pris strong{font-size:16px}
  #fp-boka .fpb-pris span{margin:0;font-size:13px}
  #fp-boka .fpb-pil{display:none}
  #fp-boka .fpb-plus{display:flex}
  #fp-boka[data-klinik="gbg"] [data-bara-sthlm] .fpb-plus{opacity:.55}
  #fp-boka .fpb-panel{padding:0 20px 24px}
  #fp-boka .fpb-faltgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 32px}
  #fp-boka .fpb-bokval{flex-direction:row;flex-wrap:wrap}
  #fp-boka .fpb-boka{min-height:52px;font-size:15px;border-radius:10px}
  #fp-boka .fpb-situationer{margin-top:40px}
  #fp-boka .fpb-sitknapp{padding:14px 20px}
  #fp-boka .fpb-prata{margin-top:20px;padding:20px 24px;gap:10px}
  #fp-boka .fpb-prataplats + .fpb-klinik{margin-top:24px}
  #fp-boka .fpb-mobil{display:none!important}
  #fp-boka .fpb-veta{margin-top:56px}
  #fp-boka .fpb-vetagrid{margin-top:12px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
  #fp-boka .fpb-veta details{padding:20px;background:#fff;border:1px solid var(--linje);border-radius:14px}
  #fp-boka .fpb-veta summary{min-height:0;padding:0 0 8px;font-weight:600;cursor:default;pointer-events:none;line-height:1.3}
  #fp-boka .fpb-veta summary::after{display:none}
  #fp-boka .fpb-veta details p{margin:0;font-size:14px}
  #fp-boka .fpb-trygg{display:none}
  #fp-boka .fpb-kliniker{margin-top:48px}
  #fp-boka .fpb-klinikgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
}
@media (min-width:900px) and (max-width:1199px){
  #fp-boka .fpb-vetagrid{grid-template-columns:repeat(3,minmax(0,1fr))}
}
</style>

<div class="fpb-wrap">
  <div class="fpb-topp">
    <div class="fpb-vanster">
      <p class="fpb-etikett">Boka tid</p>
      <h1>Vad vill du boka?</h1>
      <p class="fpb-intro">Privat fertilitetsklinik i Stockholm och Göteborg. Ingen remiss, inga väntetider.</p>
      <!-- Gröna rutan direkt under introt på dator, så att hela rutan syns utan att skrolla (Jonna 3/12). -->
      <div class="fpb-prataplats"></div>
      <div class="fpb-klinik">
        <p class="fpb-etikett" id="fpb-klinikrubrik">Välj klinik</p>
        <div class="fpb-seg" role="group" aria-labelledby="fpb-klinikrubrik">
          <button type="button" data-valj="sthlm" aria-pressed="true">Stockholm</button>
          <button type="button" data-valj="gbg" aria-pressed="false">Göteborg</button>
        </div>
        <p class="fpb-plats" data-visa="sthlm">${esc(k.sthlm.kort)}<br>${esc(k.sthlm.tider)}</p>
        <p class="fpb-plats" data-visa="gbg">${esc(k.gbg.kort)}<br>${esc(k.gbg.tider)}</p>
        <p class="fpb-gbgruta" data-visa="gbg">Ring ${TEL} eller <a href="#fpb-prata" data-till="prata">boka en telefonkonsultation</a>, så hittar vi en tid.</p>
        <a class="fpb-situationslank" href="#fpb-situationer" data-till="situationer">Vet du inte vad du ska boka? Utgå från din situation</a>
      </div>
    </div>

    <div class="fpb-hoger">
      <div class="fpb-lista" aria-labelledby="fpb-listrubrik">
        <h2 class="fpb-sm" id="fpb-listrubrik">Våra tjänster</h2>
        <ul class="fpb-rader">${TJANSTER.map(rad).join("")}
        </ul>
        <a class="fpb-allalank" href="/pages/prislista">Se alla tjänster och priser</a>
      </div>

      <div class="fpb-situationer" id="fpb-situationer" aria-labelledby="fpb-sitrubrik">
        <h2 class="fpb-sm" id="fpb-sitrubrik">Osäker på vad du behöver?</h2>
        <ul>
          ${SITUATIONER.map((s) => `<li><button type="button" class="fpb-sitknapp" data-till="${s.till}"><span><strong>${esc(s.text)}</strong><small>${esc(s.leder)}</small></span>${pil}</button></li>`).join("\n          ")}
        </ul>
      </div>
      <div class="fpb-mobilprata">${prataRuta()}</div>
    </div>
  </div>

  <!-- Du träffar oss (v2 punkt 7): byggd men dold tills foton och Fridas text finns. -->
  <div class="fpb-traffa" hidden>
    <h2>Du träffar oss</h2>
    <p><strong>Marie</strong> har arbetat med fertilitet sedan 1989. Du träffar oss, inte ett callcenter.</p>
  </div>

  <div class="fpb-veta" aria-labelledby="fpb-vetarubrik">
    <h2 class="fpb-sm" id="fpb-vetarubrik">Bra att veta innan du bokar</h2>
    <div class="fpb-vetagrid">
      ${VETA.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n      ")}
    </div>
  </div>

  <div class="fpb-trygg">
    <div>${IKON.bock}Ingen remiss</div>
    <div>${IKON.klocka}Inga väntetider</div>
    <div>${IKON.kort}Delbetala med Klarna</div>
  </div>

  <div class="fpb-kliniker" aria-labelledby="fpb-klinikerrubrik">
    <h2 class="fpb-sm" id="fpb-klinikerrubrik">Våra kliniker</h2>
    <div class="fpb-klinikgrid">
      <div class="fpb-kortklinik"><strong>${esc(k.sthlm.namn)}</strong><span>${esc(k.sthlm.adress)}</span><span>${esc(k.sthlm.tider)}</span><span>${esc(k.sthlm.extra)}</span><a class="fpb-karta" href="${esc(k.sthlm.karta)}" target="_blank" rel="noopener">Vägbeskrivning</a></div>
      <div class="fpb-kortklinik"><strong>${esc(k.gbg.namn)}</strong><span>${esc(k.gbg.adress)}</span><span>Tider efter förfrågan. Ring ${TEL} eller <a href="#fpb-prata" data-till="prata">boka en telefonkonsultation</a>.</span><a class="fpb-karta" href="${esc(k.gbg.karta)}" target="_blank" rel="noopener">Vägbeskrivning</a></div>
    </div>
  </div>
</div>

<script>
(function(){
  var rot=document.getElementById('fp-boka'); if(!rot) return;
  var dator=window.matchMedia('(min-width: 900px)');
  function klinik(){return rot.getAttribute('data-klinik');}
  function stang(rad){rad.querySelector('.fpb-panel').hidden=true;rad.querySelector('.fpb-radknapp').setAttribute('aria-expanded','false');}
  function oppna(rad){rad.querySelector('.fpb-panel').hidden=false;rad.querySelector('.fpb-radknapp').setAttribute('aria-expanded','true');}
  function till(mal){
    if(mal==='situationer'){rot.querySelector('#fpb-situationer').scrollIntoView({behavior:'smooth',block:'start'});return;}
    if(mal==='prata'){var p=rot.querySelector('#fpb-prata');p.scrollIntoView({behavior:'smooth',block:'start'});p.focus({preventScroll:true});return;}
    var rad=rot.querySelector('#fpb-'+mal); if(!rad) return;
    rot.querySelectorAll('.fpb-rad').forEach(function(r){if(r!==rad)stang(r);});
    oppna(rad); rad.scrollIntoView({behavior:'smooth',block:'start'});
  }
  rot.addEventListener('click',function(ev){
    var val=ev.target.closest('[data-valj]');
    if(val){rot.setAttribute('data-klinik',val.getAttribute('data-valj'));
      rot.querySelectorAll('[data-valj]').forEach(function(b){b.setAttribute('aria-pressed',String(b===val));});return;}
    var rk=ev.target.closest('.fpb-radknapp');
    if(rk){var rad=rk.closest('.fpb-rad');if(rk.getAttribute('aria-expanded')==='true')stang(rad);else oppna(rad);return;}
    var t=ev.target.closest('[data-till]');
    if(t){ev.preventDefault();till(t.getAttribute('data-till'));return;}
    /* Klickhändelse utan tjänst (brief v2 punkt 12): bara att en bokaknapp användes. */
    if(ev.target.closest('[data-bokning]')){window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'booking_click'});}
  });
  /* Grön ruta: vänsterspalten på dator, efter situationerna på mobil. */
  var prata=rot.querySelector('#fpb-prata'), vplats=rot.querySelector('.fpb-prataplats'), mplats=rot.querySelector('.fpb-mobilprata');
  function flytta(){var mal=dator.matches?vplats:mplats; if(prata.parentNode!==mal) mal.appendChild(prata);}
  /* Bra att veta: allt synligt på dator. */
  function veta(){if(dator.matches)rot.querySelectorAll('.fpb-veta details').forEach(function(d){d.open=true;});}
  flytta(); veta();
  if(dator.addEventListener) dator.addEventListener('change',function(){flytta();veta();});
})();
</script>
<style>
/* Boka här-knappen i sidhuvudet behövs inte på bokningssidan (v2 punkt 1) */
[data-book]{display:none!important}
</style>
</div>
`;
}

function sattHuvud(h) {
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${TITEL}</title>`);
  h = h.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${BESKRIVNING}">`);
  h = h.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${DOMAN}${ADRESS}">`);
  h = h.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${BESKRIVNING}">`);
  return h;
}

/**
 * Bygger sidan. Skalet tas ur den byggda Boka tid-sidan, så att huvud,
 * meny och sidfot alltid är desamma som på resten av sajten.
 */
export async function byggBokasidan(utkatalog, skalfil = "pages/boka-tid.html") {
  const skal = await fs.readFile(path.join(utkatalog, skalfil), "utf8");
  let h = bytMitten(skal, innehall());
  /* Chattbubblan visas inte på bokningssidan (Sophies brief v2, punkt 10):
     den täckte pilarna och bokaknapparna. Sidan har telefon och
     telefonkonsultation. Skripten tas bort, så chatten laddas inte alls. */
  const fore = h.length;
  h = h.replace(/\s*<script src="https:\/\/chatt\.varden\.se\/widget-embed\.js"[^>]*><\/script>/, "")
       .replace(/\s*<script src="\/fp-chatt\.js"[^>]*><\/script>/, "");
  if (/chatt\.varden\.se|fp-chatt\.js/.test(h)) throw new Error("bokningssidan: chattskripten finns kvar");
  h = sattHuvud(h);
  const fil = path.join(utkatalog, ADRESS.replace(/^\//, "") + ".html");
  await fs.writeFile(fil, h, "utf8");
  return { fil: path.relative(utkatalog, fil), storlek: h.length };
}

/* Kör direkt: node bygg-bokasidan.mjs ut */
if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await byggBokasidan(process.argv[2] || "ut");
  console.log(`bokningssidan: ${r.fil}, ${r.storlek} tecken`);
}
