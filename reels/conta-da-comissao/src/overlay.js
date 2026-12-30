/*
 * Tudo o que vai por cima da imagem da câmera, em fundo transparente: a metade de baixo do split (a conta),
 * a legenda palavra por palavra (tools/legenda-palavras/legenda.js), a palavra CONTA e a logo do fechamento. E a capa.
 *   await pronto; quadro(t, { legenda })
 */
const LIMA = '#C6FA41', PRETO = '#050606';
const cv = document.getElementById('c'), c = cv.getContext('2d', { willReadFrequently: true });
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = (u) => 1 - Math.pow(1 - clamp(u), 3), inOut = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const ORIGEM = { logo: '/brand/logo/kit/FAZLO-logo-branca-transparente.svg' };
const SPLIT = 740, CX0 = 130, CX1 = 950;   // a câmera ocupa y 0–740; a conta, x 130–950
let M, I = {}, LEG, CENA = [], FIM, DIR;

const pronto = (async () => {
  M = await (await fetch('/reels/conta-da-comissao/montagem.json')).json();
  for (const k in ORIGEM) I[k] = await img(ORIGEM[k]);
  for (const f of ["800 50px 'FZD Display'", "900 50px 'FZD Display'", "600 26px 'FZD Text'"]) await document.fonts.load(f, 'Aáção');
  let t0 = 0;
  for (const s of M.cenas) { const [a, b] = s.corte, d = (b - a) / M.fps_fonte, z = t0; CENA.push({ ...s, t0, t1: t0 + d, em: (x) => x - a / M.fps_fonte + z }); t0 += d; }
  FIM = t0;
  const dados = { tempo: 'video', cenas: CENA.map((s) => ({ id: s.id, frases: s.frases.map((f) => ({ palavras: f.map(([w, x]) => ({ w: w.replace('*', ''), chave: w[0] === '*', t0: s.em(x), t1: s.em(x) })) })) })) };
  const ult = CENA[CENA.length - 1];
  DIR = ult.chamada.map(([w, x]) => ({ w, t0: ult.em(x) }));
  LEG = LEGENDA.cria(dados, { fim: DIR[0].t0 });                        // a última frase é a CONTA grande: a legenda sai
  LEG.paginas.forEach((p) => { p.t1 = Math.min(p.t1, CENA.find((s) => s.id === p.cena).t1); });   // nunca passa do corte
})();

const cenaEm = (t) => CENA.find((s) => t < s.t1) || CENA[CENA.length - 1];
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

/*
 * A conta: 20 blocos = 20 reservas de R$ 350 (R$ 7.000). 15% = 3 blocos, que viram lima e valem R$ 1.050. Cada parte entra na palavra que a cita.
 */
const LAY = {                                                            // com legenda: tudo acima de y 1286; sem: até y 1520
  com: { n: 54, y1: 884, s1: 922, by: 952, bh: 66, cy: 1048, ch: 226, num: 56 },
  sem: { n: 54, y1: 912, s1: 954, by: 1010, bh: 110, cy: 1168, ch: 300, num: 56 },
};
function conta(s, t, legenda) {
  const L = LAY[legenda ? 'com' : 'sem'], D = "'FZD Display'", T = "'FZD Text'", q = s.conta, W = CX1 - CX0;
  const e = (k, d = 0.18, at = 0) => out((t - s.em(q[k]) - at) / d);      // entrada de cada parte
  const tx = (str, x, y, size, peso, fam, cor, al = 'left') => { c.font = `${peso} ${size}px ${fam}`; c.letterSpacing = `${fam === D ? -0.02 * size : 0}px`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = cor; c.fillText(str, x, y); return c.measureText(str).width; };
  c.fillStyle = PRETO; c.fillRect(0, SPLIT, 1080, 1920 - SPLIT);
  c.fillStyle = LIMA; c.fillRect(0, SPLIT, 1080, 4);
  c.fillStyle = LIMA; c.beginPath(); c.arc(CX0 + 8, 794, 7, 0, 7); c.fill();
  tx('Exemplo · reservas de 1 diária', CX0 + 30, 803, 27, 600, T, '#fff');
  // 350 × 20 = 7.000
  const parte = (k, f) => { const u = e(k); if (u > 0) { c.save(); c.globalAlpha = u; c.translate(0, (1 - u) * 14); f(); c.restore(); } };
  const x20 = CX0 + 332;
  parte('diaria', () => { tx('R$ 350', CX0, L.y1, L.n, 800, D, '#fff'); tx('diária', CX0 + 2, L.s1, 26, 600, T, '#AEB8B4'); });
  parte('reservas', () => { c.font = `800 ${L.n}px ${D}`; c.letterSpacing = `${-0.02 * L.n}px`; tx('×', (CX0 + c.measureText('R$ 350').width + x20) / 2, L.y1, L.n, 600, T, '#8E9893', 'center'); tx('20', x20, L.y1, L.n, 800, D, '#fff'); tx('reservas', x20 + 2, L.s1, 26, 600, T, '#AEB8B4'); });
  parte('total', () => { const w = tx('R$ 7.000', CX1, L.y1, L.n, 800, D, '#fff', 'right'); tx('=', (x20 + 96 + CX1 - w) / 2, L.y1, L.n, 600, T, '#8E9893', 'center'); tx('no mês', CX1 - w + 4, L.s1, 26, 600, T, '#AEB8B4'); });
  // os 20 blocos
  const g = 8, bw = (W - 19 * g) / 20;
  for (let i = 0; i < 20; i++) {
    const u = e('reservas', 0.16, i * 0.045), v = i < 3 ? e('quinze', 0.16, i * 0.12) : 0; if (u <= 0) continue;
    const x = CX0 + i * (bw + g), h = L.bh * u;
    c.globalAlpha = i < 3 ? 1 : 1 - 0.45 * e('quinze', 0.3); c.fillStyle = '#59635F'; rr(x, L.by + L.bh - h, bw, h, 7); c.fill(); c.globalAlpha = 1;
    if (v > 0) { c.fillStyle = LIMA; rr(x, L.by + L.bh * (1 - v), bw, L.bh * v, 7); c.fill(); }
  }
  // 15% = 1.050/mês; em 12 meses, 12.600/ano
  const cw = (W - 20) / 2, cartao = (k0, x, cheio, topo, num, sufixo, kn) => {
    const u = e(k0); if (u <= 0) return; const v = e(kn), dy = (1 - u) * 22;
    c.save(); c.globalAlpha = u; c.translate(0, dy);
    rr(x, L.cy, cw, L.ch, 24); c.fillStyle = cheio ? LIMA : '#141A18'; c.fill(); if (!cheio) { c.lineWidth = 3; c.strokeStyle = LIMA; c.stroke(); }
    const ty = L.cy + L.ch * 0.26, ny = L.cy + L.ch * 0.6, sy = L.cy + L.ch * 0.84;
    tx(topo, x + 28, ty, 29, 600, T, cheio ? PRETO : '#fff');
    if (v > 0) { c.globalAlpha = u * v; const w = tx(num, x + 26, ny + (1 - v) * 10, L.num, 900, D, cheio ? PRETO : LIMA); if (w > cw - 44) throw new Error('número largo: ' + num + ' ' + w); tx(sufixo, x + 28, sy, 31, 600, T, cheio ? PRETO : '#fff'); }
    c.restore();
  };
  cartao('quinze', CX0, false, '15% de comissão', 'R$ 1.050', 'por mês', 'mes');
  cartao('ano', CX0 + cw + 20, true, 'Em 12 meses', 'R$ 12.600', 'por ano', 'ano');
}

function chamada(t, legenda) {
  const F = "'FZD Display'", linha = (ws, y, size, peso, cor) => {
    c.font = `${peso} ${size}px ${F}`; c.letterSpacing = `${-0.01 * size}px`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    let x = 540 - c.measureText(ws.map((q) => q.w).join(' ')).width / 2;
    for (const q of ws) {
      const wd = c.measureText(q.w).width, u = out((t - q.t0) / 0.1);
      if (t >= q.t0) {
        const p = q.w === 'CONTA' ? 1 + 0.08 * Math.sin(Math.PI * clamp((t - q.t0) / 0.24)) : 1;
        c.save(); c.globalAlpha = u; c.fillStyle = cor; c.translate(x + wd / 2, y - 0.365 * size + (1 - u) * 12); c.scale(p, p); c.fillText(q.w, -wd / 2, 0.365 * size); c.restore();
      }
      x += c.measureText(q.w + ' ').width;
    }
  };
  c.save(); c.shadowColor = 'rgba(0,0,0,0.75)'; c.shadowBlur = 20; c.shadowOffsetY = 3;
  if (legenda) linha([DIR[0]], 1262, 50, 800, '#fff');
  linha([DIR[1]], 1398, 138, 900, LIMA);
  if (legenda) linha(DIR.slice(2), 1480, 50, 800, '#fff');
  c.restore();
}

// a roupa e o caderno da Clara são claros: escurece de leve o pé da imagem, para a legenda branca se ler
function sombraPe(a) {
  const g = c.createLinearGradient(0, 1080, 0, 1400); g.addColorStop(0, 'rgba(5,6,6,0)'); g.addColorStop(1, `rgba(5,6,6,${a})`);
  c.fillStyle = g; c.fillRect(0, 1080, 1080, 840);
}

function quadro(t, o) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 1080, 1920);
  const s = cenaEm(t);
  if (s.split) conta(s, t, o.legenda);
  else if (o.legenda) sombraPe(0.55);
  else if (s.chamada) sombraPe(0.55 * clamp((t - DIR[1].t0 + 0.3) / 0.3));
  if (s.chamada) {
    c.save(); c.globalAlpha = clamp((t - s.t0) / 0.3); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 18; c.drawImage(I.logo, 540 - 115, 240, 230, 230 * I.logo.height / I.logo.width); c.restore();
    chamada(t, o.legenda);
  }
  if (o.legenda) LEG.desenha(c, t);
}

let ultimo = null;                                                       // quadro igual ao anterior: não recodifica
async function png(t, o) {
  quadro(t, o);
  const d = new Uint32Array(c.getImageData(0, 0, 1080, 1920).data.buffer);
  if (ultimo && ultimo.length === d.length) { let k = 0; while (k < d.length && d[k] === ultimo[k]) k++; if (k === d.length) return null; }
  ultimo = d;
  return cv.toDataURL('image/png').slice(22);
}

async function capa(src) {
  const f = await img(src);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(f, 0, 0, 1080, 1920);
  const g = c.createLinearGradient(0, 760, 0, 1240); g.addColorStop(0, 'rgba(5,6,6,0)'); g.addColorStop(1, 'rgba(5,6,6,0.96)');
  c.fillStyle = g; c.fillRect(0, 760, 1080, 1160);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  [['QUANTO VOCÊ', '#fff', 1220], ['PAGA DE', '#fff', 1336], ['COMISSÃO?', LIMA, 1466]].forEach(([s, cor, y]) => {
    c.font = `900 ${cor === LIMA ? 115 : 97}px 'FZD Display'`; c.letterSpacing = '-1.5px'; c.fillStyle = cor; c.fillText(s, 84, y); if (84 + c.measureText(s).width > 1000) throw new Error('capa larga: ' + s + ' ' + c.measureText(s).width);
  });
  return cv.toDataURL('image/png').slice(22);
}
const paginas = () => ({ paginas: LEG.paginas.map((p) => ({ cena: p.cena, t0: p.t0, t1: p.t1, texto: p.texto, caixas: p.caixas })), chamada: DIR, fim: FIM, cenas: CENA.map((s) => [s.id, s.t0, s.t1]) });
