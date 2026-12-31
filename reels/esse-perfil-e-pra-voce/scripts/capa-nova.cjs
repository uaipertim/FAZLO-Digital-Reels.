#!/usr/bin/env node
/*
 * Capa nova do Reel (2ª versão): faixa clara com o texto em cima e a Lia embaixo, para não se confundir no grid
 * com a capa do carrossel "Sua pousada só vende pelo Booking?" (fundo escuro, texto embaixo).
 *   node reels/esse-perfil-e-pra-voce/scripts/capa-nova.cjs  ->  output/capa-nova.png, capa-nova-3x4.png, revisao/capa-nova-grid.jpg, revisao/capa-nova.txt
 */
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const { serve, loadPlaywright, chromiumPath } = require('../../../tools/lib.cjs');
const DIR = path.resolve(__dirname, '..'), RAIZ = path.resolve(DIR, '../..'), O = (f) => path.join(DIR, 'output', f), rel = (f) => '/' + path.relative(RAIZ, f).split(path.sep).join('/');
const ff = (...a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); };
const FOTO = O('.capa-foto.png'), CARROSSEL = path.join(RAIZ, 'carrosseis/manifesto-booking/output/01.png');
const TEXTO = 'Bonito é importante. Funcionar é obrigatório.';

// roda na página
async function desenha({ foto, carrossel, video }) {
  const img = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(s)); i.src = s; });
  const tela = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; return [k, c]; };
  const D = "'FZD Display'", T = "'FZD Text'", LIMA = '#C6FA41';
  for (const f of [`800 90px ${D}`, `600 30px ${T}`]) await document.fonts.load(f, 'Aéó');
  const [k, c] = tela(1080, 1920), caixas = [];
  c.fillStyle = '#F7F7F4'; c.fillRect(0, 0, 1080, 1920);
  const fy = 842; c.drawImage(await img(foto), 0, 410, 1080, 1920 - fy, 0, fy, 1080, 1920 - fy);
  c.fillStyle = LIMA; c.fillRect(0, fy, 1080, 8);
  const z = 107; c.font = `800 ${z}px ${D}`; c.letterSpacing = `${-0.02 * z}px`;
  [['Bonito é', 396], ['importante.', 516], ['Funcionar é', 652, 1], ['obrigatório.', 772, 1]].forEach(([s, y, m]) => {
    const w = c.measureText(s).width; caixas.push({ s, x0: 84, x1: 84 + w, y0: y - 0.8 * z, y1: y + 0.24 * z });
    if (m) { c.fillStyle = LIMA; c.beginPath(); c.roundRect(84 - z * 0.12, y - z * 0.86, w + z * 0.22, z * 1.16, z * 0.12); c.fill(); }
    c.fillStyle = '#0A0D0D'; c.fillText(s, 84, y);
  });
  // grid do perfil: o post mais novo (carrossel) à esquerda; em cima, o Reel com o quadro do vídeo, e embaixo com a capa nova
  const cw = 480, ch = 640, L = 260, [g, q] = tela(L + 2 * cw + 4 + 24, 2 * ch + 3 * 24), car = await img(carrossel), vid = await img(video);
  q.fillStyle = '#fff'; q.fillRect(0, 0, g.width, g.height);
  const cel = (im, x, y) => { const h = im.width === 1080 && im.height === 1920 ? 1440 : 1350, w = h * 3 / 4; q.drawImage(im, (1080 - w) / 2, (im.height - h) / 2, w, h, x, y, cw, ch); };
  [['Antes', vid], ['Capa nova', k]].forEach(([s, reel], i) => {
    const y = 24 + i * (ch + 24); q.fillStyle = '#0A0D0D'; q.font = `800 30px ${D}`; q.fillText(s, 24, y + 40);
    q.font = `600 20px ${T}`; q.fillStyle = '#5A6461'; ['Carrossel 002', 'à esquerda,', 'Reel 001 à direita', ...(i ? [] : ['(quadro do vídeo)'])].forEach((l, n) => q.fillText(l, 24, y + 80 + n * 28));
    cel(car, L, y); cel(reel, L + cw + 4, y);
  });
  return { capa: k.toDataURL('image/png').slice(22), grid: g.toDataURL('image/jpeg', 0.93).slice(23), caixas };
}

(async () => {
  ff('-ss', '7.3', '-i', path.join(DIR, 'src/assets/cena-2-demonstracao.mp4'), '-frames:v', '1', FOTO);
  ff('-ss', '3.5', '-i', O('fazlo-digital-esse-perfil-e-pra-voce.mp4'), '-frames:v', '1', O('.quadro.png'));
  const srv = await serve(), b = await loadPlaywright().chromium.launch({ executablePath: chromiumPath() }); let r;
  try {
    const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}${rel(DIR)}/src/overlay.html`);
    r = await p.evaluate(desenha, { foto: rel(FOTO), carrossel: rel(CARROSSEL), video: rel(O('.quadro.png')) });
  } finally { await b.close(); srv.close(); fs.unlinkSync(FOTO); fs.unlinkSync(O('.quadro.png')); }
  fs.writeFileSync(O('capa-nova.png'), Buffer.from(r.capa, 'base64')); fs.writeFileSync(O('revisao/capa-nova-grid.jpg'), Buffer.from(r.grid, 'base64'));
  ff('-i', O('capa-nova.png'), '-vf', 'crop=1080:1440:0:240', O('capa-nova-3x4.png'));
  const tam = (f) => { const h = fs.readFileSync(f); return `${h.readUInt32BE(16)}x${h.readUInt32BE(20)}`; }, L = []; let falhas = 0;
  const ok = (v, s) => { falhas += !v; L.push((v ? 'OK     ' : 'FALHA  ') + s); }, q = r.caixas, m = (k, f) => Math.round(f(...q.map((x) => x[k])));
  ok(tam(O('capa-nova.png')) === '1080x1920' && tam(O('capa-nova-3x4.png')) === '1080x1440', 'capa 1080x1920 e recorte 3:4 1080x1440 (y 240–1680)');
  ok(q.map((x) => x.s).join(' ') === TEXTO, `texto: "${TEXTO}" (sem a pergunta do Booking)`);
  ok(m('y0', Math.min) >= 280 && m('y1', Math.max) <= 1536, `texto dentro do recorte 3:4, com folga: y ${m('y0', Math.min)}–${m('y1', Math.max)}`);
  ok(m('x0', Math.min) >= 64 && m('x1', Math.max) <= 950, `texto fora da coluna de botões: x ${m('x0', Math.min)}–${m('x1', Math.max)}`);
  L.push('', `RESULTADO: ${falhas ? falhas + ' falha(s)' : 'aprovado'}`);
  fs.writeFileSync(O('revisao/capa-nova.txt'), 'Capa nova do Reel "Esse perfil é pra você": revisão\n\n' + L.join('\n') + '\n'); console.log(L.join('\n')); process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
