/* =====================================================================
   FAZLO Digital — carrossel "Sua pousada só vende pelo Booking?" (Conteúdo 002)
   6 slides 1080x1350. Fundo claro, texto escuro; o lima entra só como marca-texto,
   atrás da palavra (lima em letra sobre fundo claro não tem contraste).
   02 e 03 são o mesmo desenho: antes, todo hóspede passa por uma porta só; depois, vai direto.
   04 recortes reais do FAZLO Hospeda · 05 capturas reais do site da Pousada Vale dos Canteiros.
   ===================================================================== */
(function () {
  'use strict';
  const W = 1080, H = 1350, M = 84, TAU = Math.PI * 2;
  const C = { bg: '#F7F7F4', ink: '#0A0D0D', soft: '#3A4444', lime: '#C6FA41', line: '#DCDED8', mid: '#A9B0AC', white: '#FFFFFF' };
  const D = "'FZD Display'", T = "'FZD Text'";
  let A;

  const set = (c, size, weight, fam, ls) => { c.font = `${weight} ${size}px ${fam}`; c.letterSpacing = `${ls * size}px`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  function sombra(c, f, b = 40, a = 0.16, dy = 18) { c.save(); c.shadowColor = `rgba(10,13,13,${a})`; c.shadowBlur = b; c.shadowOffsetY = dy; f(); c.restore(); }

  // linhas de texto; *trecho* ganha o marca-texto lima. Devolve a última linha de base
  function texto(c, linhas, y, o) {
    const { size, weight = 800, fam = D, lh = 1.16, cor = C.ink, ls = -0.02, x = M, max = W - 2 * M } = o;
    linhas.forEach((l, i) => {
      set(c, size, weight, fam, ls);
      const yy = y + i * size * lh, partes = l.split('*');
      if (c.measureText(partes.join('')).width > max) throw new Error(`linha larga demais: ${l}`);
      let xx = x;
      partes.forEach((p, k) => {
        const w = c.measureText(p).width;
        if (k % 2) { c.fillStyle = C.lime; rr(c, xx - size * 0.12, yy - size * 0.88, w + size * 0.22, size * 1.12, size * 0.12); c.fill(); }
        c.fillStyle = cor; c.fillText(p, xx, yy); xx += w;
      });
    });
    return y + (linhas.length - 1) * size * lh;
  }
  const fundo = (c) => { c.fillStyle = C.bg; c.fillRect(0, 0, W, H); };
  const apoio = (c, linhas, y) => texto(c, linhas, y, { size: 38, weight: 500, fam: T, lh: 1.42, cor: C.soft, ls: -0.005 });

  // ---------------------------------------------------------------- o caminho (02 e 03)
  function pessoa(c, x, y, r) {
    c.fillStyle = C.white; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = C.ink; c.stroke();
    c.save(); c.beginPath(); c.arc(x, y, r - 3, 0, TAU); c.clip(); c.fillStyle = C.ink;
    c.beginPath(); c.arc(x, y - r * 0.18, r * 0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y + r * 0.82, r * 0.58, r * 0.56, 0, 0, TAU); c.fill(); c.restore();
  }
  function pousada(c, x, y, s, porta) {                                  // centro da base em x, y
    c.fillStyle = C.ink; c.beginPath(); c.moveTo(x - s * 0.62, y - s * 0.52); c.lineTo(x, y - s * 1.02); c.lineTo(x + s * 0.62, y - s * 0.52); c.closePath(); c.fill();
    rr(c, x - s * 0.48, y - s * 0.56, s * 0.96, s * 0.56, [0, 0, 10, 10]); c.fill();
    c.fillStyle = porta; rr(c, x - s * 0.12, y - s * 0.36, s * 0.24, s * 0.36, [s * 0.12, s * 0.12, 0, 0]); c.fill();
    [-0.36, 0.2].forEach((k) => { c.fillStyle = C.bg; rr(c, x + s * k, y - s * 0.38, s * 0.16, s * 0.16, 4); c.fill(); });
  }
  const PY = [780, 950, 1120], PX = 150, HX = 880, HY = 1032;
  function curva(c, x0, y0, x1, y1, cor, lw) { c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1); c.strokeStyle = cor; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }

  const slides = [
    // 01 capa: foto real (varanda da Pousada Vale dos Canteiros)
    (c) => {
      fundo(c);
      texto(c, ['Sua pousada', 'só vende pelo', '*Booking?*'], 214, { size: 104, weight: 900, lh: 1.17 });
      const y = 590, h = H - y, f = A.capa, e = Math.max(W / f.width, h / f.height), sw = W / e, sh = h / e;
      c.imageSmoothingQuality = 'high'; c.drawImage(f, (f.width - sw) * 0.5, (f.height - sh) * 0.6, sw, sh, 0, y, W, h);
      c.fillStyle = C.lime; c.fillRect(0, y, W, 8);
      set(c, 32, 600, T, 0); const s = 'arrasta →', w = c.measureText(s).width;
      c.fillStyle = C.bg; rr(c, W - M - w - 52, H - 128, w + 52, 68, 34); c.fill(); c.fillStyle = C.ink; c.fillText(s, W - M - w - 26, H - 83);
    },
    // 02 uma porta só
    (c) => {
      fundo(c);
      const y = texto(c, ['O problema não', 'é o Booking.', '*É depender só dele.*'], 200, { size: 74 });
      apoio(c, ['Comissão em toda reserva, hóspede que', 'não é seu e operação no caderno.'], y + 100);
      const gx = 505, gy = 950;
      PY.forEach((p) => curva(c, PX, p, gx, gy, C.mid, 9));
      curva(c, gx, gy, HX - 60, gy, C.mid, 9);
      PY.forEach((p) => pessoa(c, PX, p, 62));
      sombra(c, () => { c.fillStyle = C.ink; rr(c, gx - 78, gy - 190, 156, 380, 20); c.fill(); });        // a única porta do caminho
      c.fillStyle = C.bg; rr(c, gx - 36, gy - 62, 72, 124, [36, 36, 0, 0]); c.fill();
      curva(c, gx - 36, gy, gx + 36, gy, C.mid, 9);
      pousada(c, HX, HY, 210, C.bg);
    },
    // 03 direto
    (c) => {
      fundo(c);
      const y = texto(c, ['Com site próprio,', 'a reserva vem', '*direto.*'], 200, { size: 80 });
      apoio(c, ['O hóspede consulta a disponibilidade e chama', 'no seu WhatsApp. Sem comissão no meio.'], y + 104);
      PY.forEach((p) => { curva(c, PX, p, HX - 50, 950, C.ink, 20); });
      PY.forEach((p) => { curva(c, PX, p, HX - 50, 950, C.lime, 13); });
      PY.forEach((p) => pessoa(c, PX, p, 62));
      const bx = 505, by = 950;                                            // a mensagem do hóspede, no caminho (balão genérico)
      sombra(c, () => { c.fillStyle = C.white; rr(c, bx - 118, by - 84, 236, 150, 34); c.fill(); });
      c.fillStyle = C.white; c.beginPath(); c.moveTo(bx + 62, by + 56); c.lineTo(bx + 118, by + 104); c.lineTo(bx + 112, by + 30); c.closePath(); c.fill();
      c.lineWidth = 6; c.strokeStyle = C.ink; c.beginPath();
      c.moveTo(bx - 84, by - 84); c.lineTo(bx + 84, by - 84); c.arcTo(bx + 118, by - 84, bx + 118, by - 50, 34); c.lineTo(bx + 118, by + 104); c.lineTo(bx + 62, by + 66);
      c.lineTo(bx - 84, by + 66); c.arcTo(bx - 118, by + 66, bx - 118, by + 32, 34); c.lineTo(bx - 118, by - 50); c.arcTo(bx - 118, by - 84, bx - 84, by - 84, 34); c.closePath(); c.fillStyle = C.white; c.fill(); c.lineJoin = 'round'; c.stroke();
      [-52, 0, 52].forEach((k) => { c.fillStyle = C.ink; c.beginPath(); c.arc(bx + k, by - 9, 13, 0, TAU); c.fill(); });
      pousada(c, HX, HY, 210, C.lime);
    },
    // 04 Hospeda: três recortes reais
    (c) => {
      fundo(c);
      const y = texto(c, ['E a operação', 'sai do *caderno.*'], 200, { size: 80 });
      apoio(c, ['Com o FAZLO Hospeda: reservas, hóspedes,', 'comandas e caixa num lugar só.'], y + 104);
      const rec = (im, [sx, sy, sw, sh], x, yy, w, bg) => {
        const h = w * sh / sw;
        sombra(c, () => { c.fillStyle = bg; rr(c, x, yy, w, h, 24); c.fill(); });
        c.save(); rr(c, x, yy, w, h, 24); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(im, sx, sy, sw, sh, x, yy, w, h); c.restore();
        c.lineWidth = 2; c.strokeStyle = C.line; rr(c, x, yy, w, h, 24); c.stroke();
        return h;
      };
      const top = 508, k = 912 / 1290, h1 = rec(A.calendario, [0, 1318, 1290, 632], M, top, 912, '#fff');
      const [x0, y0, x1, y1] = [722, 1450, 1236, 1722].map((v, i) => (i % 2 ? top + (v - 1318) * k : M + v * k));
      c.lineWidth = 9; c.strokeStyle = C.ink; rr(c, x0, y0, x1 - x0, y1 - y0, 14); c.stroke(); c.lineWidth = 6; c.strokeStyle = C.lime; c.stroke();
      const y2 = top + h1 + 28, h2 = (912 - 28) / (672 / 246 + 578 / 306), w2 = h2 * 672 / 246;   // os dois com a mesma altura
      rec(A.detalhes, [28, 190, 672, 246], M, y2, w2, '#fff');
      rec(A.painel, [48, 893, 578, 306], M + w2 + 28, y2, 912 - 28 - w2, C.ink);
      set(c, 24, 500, T, 0); c.fillStyle = '#66706D'; c.fillText('Modelo, com valores de exemplo', M, y2 + h2 + 66);
    },
    // 05 o site no ar
    (c) => {
      fundo(c);
      texto(c, ['*Site no ar,* consulta', 'de disponibilidade', 'integrada ao WhatsApp.'], 190, { size: 57 });
      const pw = 424, top = 474, s = (pw - 24) / 780;
      const fone = (x, tela) => {
        const h = H - top + 90;
        sombra(c, () => { c.fillStyle = C.ink; rr(c, x, top, pw, h, 62); c.fill(); }, 50, 0.24, 20);
        c.save(); rr(c, x + 12, top + 12, pw - 24, h, 50); c.clip(); c.fillStyle = '#FBFAF6'; c.fillRect(x, top, pw, h);
        c.translate(x + 12, top + 12); c.scale(s, s); c.imageSmoothingQuality = 'high'; tela(); c.restore();
      };
      fone(M, () => { c.drawImage(A['m-00'], 0, 1282, 780, 700, 0, 1282, 780, 700); c.drawImage(A['hero-1'], 0, 0); c.drawImage(A['header-top'], 0, 0); });
      fone(W - M - pw, () => c.drawImage(A['form-3'], 0, 0));
    },
    // 06 fecho
    (c) => {
      fundo(c);
      const y = texto(c, ['Quer que a gente', 'analise a sua', 'pousada?'], 220, { size: 84 });
      const yb = y + 215;
      texto(c, ['Comenta'], yb, { size: 48, weight: 600, fam: T, ls: -0.01 });
      set(c, 164, 900, D, -0.02); const w = c.measureText('DIRETO').width;
      c.fillStyle = C.lime; rr(c, M, yb + 44, W - 2 * M, 236, 30); c.fill();
      c.fillStyle = C.ink; c.fillText('DIRETO', M + (W - 2 * M - w) / 2, yb + 44 + 118 + 164 * 0.365);
      texto(c, ['que eu te mando o', 'diagnóstico gratuito.'], yb + 366, { size: 48, weight: 600, fam: T, lh: 1.36, ls: -0.01 });
      const lw = 270; c.drawImage(A.logo, M - lw * 0.045, H - 168, lw, lw * 145 / 612);
    },
  ];

  FZC.define({ id: 'manifesto-booking', width: W, height: H, setup(api) { A = api.assets; }, slides });
})();
