/**
 * Klinikerna — läses från data/kliniker.json
 * ==========================================
 *
 * Alla delar av bygget som behöver veta vilka kliniker som finns hämtar
 * dem härifrån: bokningssidan, stadsknapparna, prislistans filter och
 * klinikkoden för Google. En klinik med "synlig": false finns i filen men
 * syns ingenstans på sajten.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HAR = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(HAR, "..", "data", "kliniker.json"), "utf8"));

const ALLA = data.kliniker;
for (const k of ALLA) {
  for (const falt of ["id", "namn", "synlig"]) {
    if (k[falt] === undefined) throw new Error(`data/kliniker.json: en klinik saknar "${falt}"`);
  }
  if (k.synlig) {
    for (const falt of ["tidbok", "adress", "kort", "tider", "karta", "googleKlinikkod"]) {
      if (!k[falt]) throw new Error(`data/kliniker.json: ${k.namn} är synlig men saknar "${falt}"`);
    }
  }
}

/** Klinikerna som syns på sajten, i sajtens ordning. */
export const KLINIKER = ALLA.filter((k) => k.synlig);

/* Prislistans filter läser sina kliniker ur design/behandlingar-data.js
   (designen kan inte läsa data/). De två listorna måste vara lika. */
{
  const fil = path.join(HAR, "..", "design", "behandlingar-data.js");
  const m = fs.readFileSync(fil, "utf8").match(/export const KLINIKER = (\[[^\]]*\]);/);
  if (!m) throw new Error("design/behandlingar-data.js saknar KLINIKER");
  const iPrislistan = JSON.parse(m[1]).join(", ");
  const synliga = KLINIKER.map((k) => k.namn).join(", ");
  if (iPrislistan !== synliga) {
    throw new Error(`Prislistans kliniker (${iPrislistan}) är inte samma som de synliga i data/kliniker.json (${synliga}).`);
  }
}

/** Tidbok per klinik-id, även dolda kliniker, så att bokningslänkar kan
    läggas in innan kliniken syns. */
export const TIDBOK = Object.fromEntries(ALLA.filter((k) => k.tidbok).map((k) => [k.id, k.tidbok]));

/** Klinik per id, bara synliga. */
export const KLINIK = Object.fromEntries(KLINIKER.map((k) => [k.id, k]));

/** "Stockholm och Göteborg", "Stockholm, Göteborg och Sundsvall". */
export const uppraknat = (namn) =>
  namn.length < 2 ? namn.join("") : namn.slice(0, -1).join(", ") + " och " + namn[namn.length - 1];
