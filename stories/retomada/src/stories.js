/*
 * FAZLO Digital: 3 stories de retomada, no padrão do Reel "Esse perfil é pra você" e do carrossel "Sua pousada só vende pelo Booking?".
 *   01 a Lia · 02 a Clara + recortes reais do FAZLO Hospeda · 03 a Lia aponta para o DIRETO
 *   await pronto; story(i) -> { png (base64), textos: [{ s, x0, y0, x1, y1 }] }   (textos: para a revisão das áreas do app)
 */
const W = 1080, H = 1920, M = 84, LIMA = '#C6FA41', TINTA = '#0A0D0D', FUNDO = '#F7F7F4', D = "'FZD Display'", T = "'FZD Text'";
const c = document.getElementById('c').getContext('2d');
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const F = '/carrosseis/manifesto-booking/src/assets/', S = '/reels/mandou-mensagem/src/assets/hospeda/';
const ORIGEM = { lia: F + 'lia-capa.jpg', clara: F + 'clara.jpg', aponta: F + 'lia-aponta.jpg', painel: S + '01-painel.jpg', calendario: S + '06-calendario-depois.jpg', detalhes: S + '05-detalhes.jpg',
  logo: '/brand/logo/kit/FAZLO-logo-preta-transparente.svg' };
const I = {}; let textos;
const pronto = (async () => {
  for (const k in ORIGEM) I[k] = await img(ORIGEM[k]);
  for (const f of [`800 90px ${D}`, `900 90px ${D}`, `500 40px ${T}`, `600 40px ${T}`]) await document.fonts.load(f, 'Aáçó');
})();

const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function sombra(f, b = 44, a = 0.28, dy = 16) { c.save(); c.shadowColor = `rgba(10,13,13,${a})`; c.shadowBlur = b; c.shadowOffsetY = dy; f(); c.restore(); }
// linhas de texto; *trecho* ganha o marca-texto lima (ou a letra lima, com o.letra)
function texto(linhas, x, y, o) {
  const { size, peso = 800, fam = D, lh = 1.14, cor = TINTA, ls = fam === D ? -0.02 : -0.005, letra } = o;
  linhas.forEach((l, i) => {
    c.font = `${peso} ${size}px ${fam}`; c.letterSpacing = `${ls * size}px`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const yy = y + i * size * lh, limpo = l.replace(/\*/g, ''); let xx = x;
    textos.push({ s: limpo, x0: x, x1: x + c.measureText(limpo).width, y0: yy - 0.8 * size, y1: yy + 0.24 * size });
    l.split('*').forEach((p, k) => {
      const w = c.measureText(p).width;
      if (k % 2 && !letra) { c.fillStyle = LIMA; rr(xx - size * 0.12, yy - size * 0.88, w + size * 0.22, size * 1.12, size * 0.12); c.fill(); }
      c.fillStyle = k % 2 && letra ? LIMA : cor; c.fillText(p, xx, yy); xx += w;
    });
  });
}
function foto(im, sx, sy, k, x, y, w, h, r = 0) { c.save(); rr(x, y, w, h, r); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(im, sx, sy, w / k, h / k, x, y, w, h); c.restore(); }
function tela(im, [sx, sy, sw, sh], x, y, w, bg) {                       // recorte real de tela, em cartão
  const h = w * sh / sw;
  sombra(() => { c.fillStyle = bg; rr(x, y, w, h, 24); c.fill(); });
  foto(im, sx, sy, w / sw, x, y, w, h, 24);
  return h;
}

const STORIES = [
  () => {                                                                // 01: foto inteira, no tratamento da capa do Reel
    const k = 1.07; foto(I.lia, (1125 - W / k) / 2 + 8, 2000 - H / k - 24, k, 0, 0, W, H);
    const g = c.createLinearGradient(0, 860, 0, 1240); g.addColorStop(0, 'rgba(5,6,6,0)'); g.addColorStop(1, 'rgba(5,6,6,0.95)');
    c.fillStyle = g; c.fillRect(0, 860, W, H - 860);
    texto(['Voltamos.'], M, 1150, { size: 128, peso: 900, cor: '#fff' });
    texto(['E agora é', '*100% pousadas.*'], M, 1268, { size: 86, peso: 900, cor: '#fff', letra: true });
    texto(['Site + sistema para vender direto,', 'sem depender só do Booking.'], M, 1462, { size: 45, peso: 600, fam: T, lh: 1.36, cor: '#fff' });
  },
  () => {                                                                // 02: reserva, hóspede e caixa, por cima da mesa da recepção
    c.fillStyle = FUNDO; c.fillRect(0, 0, W, H);
    texto(['Reserva, hóspede', 'e caixa', '*sem caderno.*'], M, 326, { size: 82 });
    texto(['FAZLO Hospeda · modelo, valores de exemplo'], M, 578, { size: 27, peso: 600, fam: T, cor: '#3A4444' });
    const fy = 604; foto(I.clara, 0, 440, W / 1125, 0, fy, W, H - fy);
    c.fillStyle = LIMA; c.fillRect(0, fy, W, 8);
    const x = M, w = W - 2 * x, g = 20, w2 = (w - g) / 2, y = 1100;
    const h = tela(I.calendario, [716, 1444, 526, 276], x, y, w2, '#fff');
    tela(I.detalhes, [38, 274, 290, 290 * h / w2], x + w2 + g, y, w2, '#fff');
    tela(I.painel, [40, 884, 1210, 326], x, y + h + g, w, '#FAFAFA');
  },
  () => {                                                                // 03: a mão da Lia aponta para a palavra
    c.fillStyle = FUNDO; c.fillRect(0, 0, W, H);
    texto(['Diagnóstico', '*gratuito* da', 'sua pousada.'], M, 340, { size: 104 });
    const yb = 1330, k = 0.7, px = W - 1080 * k, py = 602;
    foto(I.aponta, 0, 1400 - (yb - 20 - py) / k, k, px, py, W - px, yb - py + 60, [40, 0, 0, 0]);
    texto(['Comenta'], M, yb - 34, { size: 44, peso: 600, fam: T });
    sombra(() => { c.fillStyle = LIMA; rr(M, yb, W - M, 190, [30, 0, 0, 30]); c.fill(); }, 30, 0.18, 10);
    c.font = `900 172px ${D}`; c.letterSpacing = '-3.44px'; const w = c.measureText('DIRETO').width;
    texto(['DIRETO'], M + (W - M - w) / 2, yb + 95 + 172 * 0.365, { size: 172, peso: 900 });
    texto(['no último post.'], M, yb + 256, { size: 50, peso: 600, fam: T });
    const lw = 220; c.drawImage(I.logo, W - M - lw, yb + 212, lw, lw * 145 / 612);
  },
];
function story(i) {
  textos = []; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); STORIES[i]();
  return { png: document.getElementById('c').toDataURL('image/png').slice(22), textos };
}
