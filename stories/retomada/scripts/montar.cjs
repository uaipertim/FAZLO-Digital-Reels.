#!/usr/bin/env node
/* node stories/retomada/scripts/montar.cjs  ->  output/01.png … 03.png, prévia e revisão (scripts/qa.py) */
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { serve, loadPlaywright, chromiumPath } = require('../../../tools/lib.cjs');
const O = path.resolve(__dirname, '../output');
(async () => {
  const srv = await serve(), b = await loadPlaywright().chromium.launch({ executablePath: chromiumPath(), args: ['--font-render-hinting=none'] });
  try {
    const p = await b.newPage(); p.on('pageerror', (e) => console.error(e));
    await p.goto(`http://127.0.0.1:${srv.address().port}/stories/retomada/src/index.html`); await p.evaluate(() => pronto);
    const tx = [];
    for (let i = 0; i < 3; i++) { const r = await p.evaluate((k) => story(k), i); fs.writeFileSync(path.join(O, `0${i + 1}.png`), Buffer.from(r.png, 'base64')); tx.push(r.textos); }
    fs.writeFileSync(path.join(O, 'revisao/textos.json'), JSON.stringify(tx, null, 1));
  } finally { await b.close(); srv.close(); }
  execFileSync('python3', [path.join(__dirname, 'qa.py')], { stdio: 'inherit' });
})().catch((e) => { console.error(e.message || e); process.exit(1); });
