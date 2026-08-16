/* Zieht Standbilder aus der interaktiven Fassung, damit Papier- und
   Bildschirmfassung garantiert dieselben Kurven zeigen.
   Aufruf:  node standbilder.mjs                                            */
const { chromium } = await import(process.env.PLAYWRIGHT_PFAD);
const fs = await import('fs');
const ORDNER = new URL('./bilder/', import.meta.url).pathname;
fs.mkdirSync(ORDNER, { recursive: true });

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2 });
await p.goto('file:///home/user/MichaelGlaubitz/selbstlern-kennlinien/kennlinien-stunde.html');
await p.waitForTimeout(600);

async function gehe(i) { await p.evaluate(n => zeige(n), i); await p.waitForTimeout(200); }

/* --- Kennlinien beider Bauteile, Marke bei 12 V --- */
await gehe(2);
await p.evaluate(() => {
  document.querySelector('#bauteilwahl button[data-bt="beide"]').click();
  const r = document.getElementById('r-par');
  r.value = 120; r.dispatchEvent(new Event('input'));
});
await p.waitForTimeout(300);
await (await p.$('#c-modell')).screenshot({ path: ORDNER + 'kennlinien_beide.png' });

/* --- Nur Draht, Marke bei 2 V (fuer den Einstieg) --- */
await p.evaluate(() => {
  document.querySelector('#bauteilwahl button[data-bt="beide"]').click();
  const r = document.getElementById('r-par');
  r.value = 20; r.dispatchEvent(new Event('input'));
});
await p.waitForTimeout(300);
await (await p.$('#c-modell')).screenshot({ path: ORDNER + 'kennlinien_2volt.png' });

/* --- NTC-Diagramm mit korrekt eingetragenen Werten --- */
await gehe(4);
const soll = ['5,74', '2,68', '1,37', '0,76', '0,44'];
const felder = await p.$$('#tab-mess input');
for (let i = 0; i < felder.length; i++) await felder[i].fill(soll[i]);
await p.click('#k-pruefe-mess');
await p.waitForTimeout(400);
await (await p.$('#c-diagramm')).screenshot({ path: ORDNER + 'ntc_diagramm.png' });

/* --- Wasserbad bei 20 und bei 100 GradC --- */
for (const t of [20, 100]) {
  await p.evaluate(v => { const r = document.getElementById('r-theta'); r.value = v; r.dispatchEvent(new Event('input')); }, t);
  await p.waitForTimeout(250);
  await (await p.$('#c-bad')).screenshot({ path: ORDNER + `wasserbad_${t}.png` });
}

for (const f of fs.readdirSync(ORDNER)) {
  console.log('  ', f, Math.round(fs.statSync(ORDNER + f).size / 1024) + ' kB');
}
await b.close();
