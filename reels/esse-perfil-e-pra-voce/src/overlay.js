/*
 * Tudo o que vai por cima da imagem da câmera, em fundo transparente: a metade de baixo do split (telas reais),
 * a legenda palavra por palavra (tools/legenda-palavras/legenda.js), o DIRETO e a logo do fechamento. E a capa.
 *   await pronto; quadro(t, { split, legenda })
 */
const LIMA = '#C6FA41', PRETO = '#050606';
const cv = document.getElementById('c'), c = cv.getContext('2d', { willReadFrequently: true });
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = (u) => 1 - Math.pow(1 - clamp(u), 3), inOut = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const H = '/reels/mandou-mensagem/src/assets/hospeda/';
const ORIGEM = { site: '/reels/como-funciona-o-raio-x/src/assets/site/m-00.jpg', painel: H + '01-painel.jpg', calendario: H + '06-calendario-depois.jpg',
  detalhes: H + '05-detalhes.jpg', caixa: H + '01-painel.jpg', logo: '/brand/logo/kit/FAZLO-logo-preta-transparente.svg' };
// rola: de/para (px da fonte), por versão (com legenda: cartão baixo; sem legenda: cartão alto); alvo: o contorno lima (px da fonte)
const TELA = {
  site: { rotulo: 'Site da Pousada Vale dos Canteiros', rola: { com: [470, 1160], sem: [330, 1130] }, em: [0.62, 0.75] },
  painel: { rotulo: 'FAZLO Hospeda · modelo, valores de exemplo', rola: { com: [0, 0], sem: [0, 0] } },
  calendario: { rotulo: 'FAZLO Hospeda · modelo, valores de exemplo', rola: { com: [1240, 1240], sem: [860, 860] }, alvo: [712, 1450, 1236, 1722] },
  detalhes: { rotulo: 'FAZLO Hospeda · modelo, valores de exemplo', rola: { com: [170, 170], sem: [120, 120] }, alvo: [44, 288, 270, 354] },
  caixa: { rotulo: 'FAZLO Hospeda · modelo, valores de exemplo', rola: { com: [530, 530], sem: [159, 159] }, alvo: [48, 893, 626, 1200] },
};
const SPLIT = 740, CX0 = 130, CX1 = 950, CY0 = 836;                     // a câmera ocupa y 0–740; o cartão, x 130–950
let M, I = {}, LEG, CENA = [], FIM, DIR;

const pronto = (async () => {
  M = await (await fetch('/reels/esse-perfil-e-pra-voce/montagem.json')).json();
  for (const k in ORIGEM) I[k] = await img(ORIGEM[k]);
  for (const f of ["800 50px 'FZD Display'", "900 50px 'FZD Display'", "600 26px 'FZD Text'"]) await document.fonts.load(f, 'Aáção');
  let t0 = 0;
  for (const s of M.cenas) { const [a, b] = s.corte, d = (b - a) / M.fps_fonte, z = t0; CENA.push({ ...s, t0, t1: t0 + d, em: (x) => x - a / M.fps_fonte + z }); t0 += d; }
  FIM = t0;
  const dados = { tempo: 'video', cenas: CENA.map((s) => ({ id: s.id, frases: s.frases.map((f) => ({ palavras: f.map(([w, x]) => ({ w: w.replace('*', ''), chave: w[0] === '*', t0: s.em(x), t1: s.em(x) })) })) })) };
  const ult = CENA[CENA.length - 1];
  DIR = ult.direto.map(([w, x]) => ({ w, t0: ult.em(x) }));
  LEG = LEGENDA.cria(dados, { fim: DIR[0].t0 });                        // a última frase é o DIRETO grande: a legenda sai
  LEG.paginas.forEach((p) => { p.t1 = Math.min(p.t1, CENA.find((s) => s.id === p.cena).t1); });   // nunca passa do corte
})();

const cenaEm = (t) => CENA.find((s) => t < s.t1) || CENA[CENA.length - 1];
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

function telas(s, t, legenda) {
  const cy1 = legenda ? 1286 : 1530, h = cy1 - CY0, w = CX1 - CX0;
  c.fillStyle = PRETO; c.fillRect(0, SPLIT, 1080, 1920 - SPLIT);
  c.fillStyle = LIMA; c.fillRect(0, SPLIT, 1080, 4);
  const lista = s.telas.map((q) => ({ ...q, t0: q.de ? s.em(q.de) : s.t0 }));
  let k = 0; lista.forEach((q, i) => { if (t >= q.t0) k = i; });
  const desenha = (q, u) => {                                           // u: entrada (sobe por cima da anterior)
    const T = TELA[q.tela], im = I[q.tela], e = w / im.width, [a, b] = T.rola[legenda ? 'com' : 'sem'], dt = t - q.t0;
    const y = a + (b - a) * (T.em ? inOut((dt - T.em[0]) / T.em[1]) : 0), dy = (1 - u) * h;
    c.save(); rr(CX0, CY0, w, h, 26); c.clip();
    c.fillStyle = '#fff'; c.fillRect(CX0, CY0 + dy, w, h);
    c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, y, im.width, h / e, CX0, CY0 + dy, w, h);
    if (T.alvo) {
      const g = out((dt - 0.16) / 0.22), [x0, y0, x1, y1] = T.alvo, f = 10 * (1 - g);
      if (g > 0) { c.globalAlpha = g; c.lineWidth = 7; c.strokeStyle = '#7FB800'; rr(CX0 + x0 * e - f, CY0 + dy + (y0 - y) * e - f, (x1 - x0) * e + 2 * f, (y1 - y0) * e + 2 * f, 14); c.stroke(); c.lineWidth = 5; c.strokeStyle = LIMA; c.stroke(); }
    }
    c.restore();
  };
  const u = k ? out((t - lista[k].t0) / 0.2) : 1;
  if (u < 1) desenha(lista[k - 1], 1);
  desenha(lista[k], u);
  c.font = "600 26px 'FZD Text'"; c.letterSpacing = '0px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = LIMA; c.beginPath(); c.arc(CX0 + 12, 794, 7, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.fillText(TELA[lista[k].tela].rotulo, CX0 + 34, 803);
}

function direto(t, legenda) {
  const F = "'FZD Display'", linha = (ws, y, size, peso, cor) => {
    c.font = `${peso} ${size}px ${F}`; c.letterSpacing = `${-0.01 * size}px`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    let x = 540 - c.measureText(ws.map((q) => q.w).join(' ')).width / 2;
    for (const q of ws) {
      const wd = c.measureText(q.w).width, u = out((t - q.t0) / 0.1);
      if (t >= q.t0) {
        const p = q.w === 'DIRETO' ? 1 + 0.08 * Math.sin(Math.PI * clamp((t - q.t0) / 0.24)) : 1;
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

function quadro(t, o) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 1080, 1920);
  const s = cenaEm(t);
  if (o.split && s.telas && t < s.em(s.split_ate) - 1e-6) telas(s, t, o.legenda);
  if (s.direto) {
    c.globalAlpha = 0.92 * clamp((t - s.t0) / 0.3); c.drawImage(I.logo, 540 - 115, 240, 230, 230 * I.logo.height / I.logo.width); c.globalAlpha = 1;
    direto(t, o.legenda);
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
  [['BONITO É', '#fff', 1150], ['IMPORTANTE.', '#fff', 1256], ['FUNCIONAR É', LIMA, 1400], ['OBRIGATÓRIO.', LIMA, 1506]].forEach(([s, cor, y]) => {
    c.font = "900 96px 'FZD Display'"; c.letterSpacing = '-1.5px'; c.fillStyle = cor; c.fillText(s, 84, y); if (84 + c.measureText(s).width > 1000) throw new Error('capa larga: ' + s);
  });
  return cv.toDataURL('image/png').slice(22);
}
const paginas = () => ({ paginas: LEG.paginas.map((p) => ({ cena: p.cena, t0: p.t0, t1: p.t1, texto: p.texto, caixas: p.caixas })), direto: DIR, fim: FIM, cenas: CENA.map((s) => [s.id, s.t0, s.t1]) });
