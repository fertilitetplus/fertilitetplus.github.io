/**
 * Priser bryts aldrig över två rader
 * ==================================
 *
 * "3 800 kr" får aldrig stå som "3 800" på en rad och "kr" på nästa, och
 * aldrig som "3" och "800 kr". Beslutat av Jonna 24 november 2026, efter
 * att det syntes i arket på nya bokningssidan.
 *
 * Det här steget går igenom varje byggd sida och byter vanliga mellanslag
 * mot hårda mellanslag (U+00A0) i allt som är ett pris:
 *
 *   2 900 kr   →  2 900 kr   (både tusentalsmellanslaget och före "kr")
 *   från 850 kr → från 850 kr (mellanslaget före "kr")
 *   1 600–2 200 kr → båda talen hålls ihop
 *
 * Bara text som syns ändras: inget inne i taggar (attribut, adresser),
 * inget i <style>. I <script> ändras bara JSON-öar (type="application/json"),
 * där bokningssidan har sina texter. Skriptkod rörs aldrig.
 *
 * Testet "pris" i bygg/tester.mjs kontrollerar efteråt att inget pris går
 * att bryta, så en text som slinker förbi här stoppas före publicering.
 */

import fs from "node:fs/promises";
import path from "node:path";

const HART = " ";

/* Ett mellanslag: vanligt, hårt eller som entitet. */
const M = "(?: | |&nbsp;|&#160;)";

/* Ett tal med tusentalsgrupper följt av "kr". */
export const PRIS = new RegExp(`\\d{1,3}(?:${M}\\d{3})*${M}kr\\b`, "g");

/* Ett tal med tusentalsgrupper, även utan "kr" (t.ex. 1 600–2 200 kr). */
const TUSENTAL = new RegExp(`\\b\\d{1,3}(?:${M}\\d{3})+\\b`, "g");

const hall = (s) => s.replace(/ /g, HART);

/** Håller ihop priser i en bit vanlig text. */
export function hallIhop(text) {
  return text.replace(PRIS, hall).replace(TUSENTAL, hall);
}

/** Går igenom en HTML-fil och ändrar bara text som syns. */
export function hallIhopHtml(html) {
  let antal = 0;
  const räkna = (fore, efter) => { if (fore !== efter) antal++; return efter; };

  /* Dela upp i taggar, skript, stilar och text. */
  const delar = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>)/i);
  for (let i = 0; i < delar.length; i++) {
    const d = delar[i];
    if (!d) continue;
    if (d.startsWith("<script")) {
      if (/type="application\/json"/i.test(d)) {
        const m = d.match(/^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/i);
        if (m) {
          /* JSON: bara strängvärden, och hårt mellanslag som   så
             att JSON:en förblir ren ASCII där den redan var det. */
          const ny = m[2].replace(/"(?:[^"\\]|\\.)*"/g, (s) =>
            s.replace(PRIS, (p) => p.replace(/ /g, "\\u00a0"))
             .replace(TUSENTAL, (p) => p.replace(/ /g, "\\u00a0")));
          delar[i] = m[1] + räkna(m[2], ny) + m[3];
        }
      }
      continue;
    }
    if (d.startsWith("<")) continue;            // tagg, stil eller kommentar
    delar[i] = räkna(d, hallIhop(d));
  }
  return { html: delar.join(""), antal };
}

async function* htmlFiler(katalog) {
  for (const p of await fs.readdir(katalog, { withFileTypes: true })) {
    const full = path.join(katalog, p.name);
    if (p.isDirectory()) yield* htmlFiler(full);
    else if (p.name.endsWith(".html")) yield full;
  }
}

/** Kör steget på hela den byggda sajten. */
export async function hallIhopPriser(utkatalog) {
  const rapport = [];
  for await (const fil of htmlFiler(utkatalog)) {
    const fore = await fs.readFile(fil, "utf8");
    const { html, antal } = hallIhopHtml(fore);
    if (html !== fore) {
      await fs.writeFile(fil, html, "utf8");
      rapport.push({ fil: path.relative(utkatalog, fil), antal });
    }
  }
  return rapport;
}

/** Hittar priser som fortfarande går att bryta. Används av testet. */
export function brytbaraPriser(html) {
  const hittat = [];
  const delar = html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>)/i);
  for (const d of delar) {
    if (!d) continue;
    let text = null;
    if (d.startsWith("<script")) {
      if (/type="application\/json"/i.test(d)) text = d.replace(/\\u00a0/gi, " ");
      else continue;
    } else if (d.startsWith("<")) continue;
    else text = d;
    for (const re of [PRIS, TUSENTAL]) {
      re.lastIndex = 0;
      for (const m of text.matchAll(re)) if (m[0].includes(" ")) hittat.push(m[0]);
    }
  }
  return hittat;
}
