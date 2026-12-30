/* =====================================================================
   FAZLO Digital — carrossel "Sua pousada só vende pelo Booking?" (Conteúdo 002)
   6 slides 1080x1350. Fundo claro, texto escuro; o lima entra só como marca-texto,
   atrás da palavra (lima em letra sobre fundo claro não tem contraste).
   01 e 06 a Lia (quadros dos vídeos do Reel) · 02 a Clara na recepção · 03 o botão real do site e a
   mensagem real que ele monta, numa conversa recriada · 04 recortes reais do FAZLO Hospeda · 05 capturas reais do site da Pousada Vale dos Canteiros.
   ===================================================================== */
(function () {
  'use strict';
  const W = 1080, H = 1350, M = 84;
  const C = { bg: '#F7F7F4', ink: '#0A0D0D', soft: '#3A4444', lime: '#C6FA41', line: '#DCDED8', white: '#FFFFFF' };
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

  // foto recortada 
  function foto(c, im, sx, sy, k, x, y, w, h, r = 0) {                    // k: escala; sx, sy: canto na foto
    c.save(); rr(c, x, y, w, h, r); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(im, sx, sy, w / k, h / k, x, y, w, h); c.restore();
  }
  // recorte real de tela, em cartão
  function rec(c, im, [sx, sy, sw, sh], x, y, w, bg) {
    const h = w * sh / sw;
    sombra(c, () => { c.fillStyle = bg; rr(c, x, y, w, h, 24); c.fill(); });
    c.save(); rr(c, x, y, w, h, 24); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(im, sx, sy, sw, sh, x, y, w, h); c.restore();
    c.lineWidth = 2; c.strokeStyle = C.line; rr(c, x, y, w, h, 24); c.stroke();
    return h;
  }
  const contorno = (c, x, y, w, h, r) => { rr(c, x, y, w, h, r); c.lineWidth = 11; c.strokeStyle = C.ink; c.stroke(); c.lineWidth = 7; c.strokeStyle = C.lime; c.stroke(); };
  const nota = (c, s, y) => { set(c, 24, 500, T, 0); c.fillStyle = '#66706D'; c.fillText(s, M, y); };
  // a mensagem que o site da Pousada Vale dos Canteiros monta (texto exato, conferido no Reel do case)
  const MSG = ['Olá! Vim pelo site da Pousada Vale dos Canteiros', 'e gostaria de consultar uma estadia.', '', 'Entrada: 05/11/2026', 'Saída: 08/11/2026', 'Adultos: 2', 'Crianças: 1', 'Acomodação de interesse: Chalé de Pedra 6', '', 'Poderiam confirmar a disponibilidade e os valores?'];

  const slides = [
    // 01 capa: a mesma foto e o mesmo tratamento da capa do Reel "Esse perfil é pra você"
    (c) => {
      foto(c, A['lia-capa'], 0, 250, 1, 0, 0, W, H);
      const g = c.createLinearGradient(0, 560, 0, 960); g.addColorStop(0, 'rgba(5,6,6,0)'); g.addColorStop(1, 'rgba(5,6,6,0.96)');
      c.fillStyle = g; c.fillRect(0, 560, W, H - 560);
      texto(c, ['Sua pousada', 'só vende pelo'], 1000, { size: 104, weight: 900, lh: 1.12, cor: C.white });
      texto(c, ['Booking?'], 1000 + 2 * 104 * 1.12, { size: 104, weight: 900, cor: C.lime });
      set(c, 34, 600, T, 0); c.fillStyle = C.white; const s = 'arrasta →'; c.fillText(s, W - M - c.measureText(s).width, 1000 + 2 * 104 * 1.12);
    },
    // 02 a Clara na recepção
    (c) => {
      fundo(c);
      const y = texto(c, ['O problema não', 'é o Booking.', '*É depender só dele.*'], 200, { size: 74 });
      apoio(c, ['Comissão em toda reserva, hóspede que', 'não é seu e operação no caderno.'], y + 92);
      const fy = 570, h = H - fy;
      if (A.clara) { const f = A.clara, k = Math.max(W / f.width, h / f.height); foto(c, f, (f.width - W / k) / 2, (f.height - h / k) * 0.3, k, 0, fy, W, h); }
      else {                                                               // vaga da foto: não dá para publicar por engano
        c.fillStyle = '#D9DCD6'; c.fillRect(0, fy, W, h); set(c, 40, 600, T, 0); c.fillStyle = C.soft;
        ['PROVISÓRIO', 'Aqui entra a foto da Clara na recepção', '(clara-dona-de-pousada.jpg)'].forEach((s, i) => c.fillText(s, (W - c.measureText(s).width) / 2, 900 + i * 62));
      }
      c.fillStyle = C.lime; c.fillRect(0, fy, W, 8);
    },
    // 03 do botão real do site para a conversa
    (c) => {
      fundo(c);
      const y = texto(c, ['Com site próprio,', 'a reserva vem *direto.*'], 190, { size: 69 });
      apoio(c, ['O hóspede consulta a disponibilidade e chama', 'no seu WhatsApp. Sem comissão no meio.'], y + 92);
      const top = 482, k = 912 / 696, hb = 150 * k, cy = 748;
      c.strokeStyle = C.ink; c.lineWidth = 22; c.beginPath(); c.moveTo(W / 2, top + 120); c.lineTo(W / 2, cy + 20); c.stroke(); c.strokeStyle = C.lime; c.lineWidth = 14; c.stroke();
      rec(c, A['form-3'], [42, 1446, 696, 150], M, top, 912, '#FBFAF6');
      contorno(c, M + (75 - 42) * k, top + (1467 - 1446) * k, 630 * k, 113 * k, 74);
      sombra(c, () => { c.fillStyle = '#101716'; rr(c, M, cy, 912, H, 40); c.fill(); }, 50, 0.24);
      c.fillStyle = '#1B2523'; rr(c, M, cy, 912, 78, [40, 40, 0, 0]); c.fill();
      set(c, 30, 600, T, 0); c.fillStyle = C.white; c.fillText('Pousada Vale dos Canteiros', M + 36, cy + 50);
      const z = 30, lh = 38, bx = M + 44, bw = 912 - 44 - 24, by = cy + 100, bh = MSG.length * lh + 44;
      c.fillStyle = C.lime; rr(c, bx, by, bw, bh, [28, 28, 6, 28]); c.fill();
      set(c, z, 500, T, -0.005); c.fillStyle = C.ink;
      MSG.forEach((l, i) => { if (c.measureText(l).width > bw - 52) throw new Error('mensagem larga: ' + l); c.fillText(l, bx + 28, by + 50 + i * lh); });
      set(c, 24, 500, T, 0); c.fillStyle = '#9FB0AB'; c.fillText('Modelo, com dados de exemplo', bx, by + bh + 42);
    },
    // 04 Hospeda: recortes reais, ampliados
    (c) => {
      fundo(c);
      const y = texto(c, ['E a operação', 'sai do *caderno.*'], 180, { size: 76 });
      apoio(c, ['Com o FAZLO Hospeda: reservas, hóspedes,', 'comandas e caixa num lugar só.'], y + 92);
      const m = 64, w = W - 2 * m, top = 462, r = [390, 1330, 864, 400], k = w / r[2], h1 = rec(c, A.calendario, r, m, top, w, '#fff');
      contorno(c, m + (722 - r[0]) * k, top + (1450 - r[1]) * k, 514 * k, 264 * k, 20);
      const y2 = top + h1 + 26, w2 = (w - 26) / 2, h2 = w2 * 306 / 578;
      rec(c, A.detalhes, [38, 274, 290, 290 * h2 / w2], m, y2, w2, '#fff');
      rec(c, A.painel, [48, 893, 578, 306], m + w2 + 26, y2, w2, C.ink);
      nota(c, 'Modelo, com valores de exemplo', y2 + h2 + 56);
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
    // 06 fecho: a Lia aponta para o DIRETO
    (c) => {
      fundo(c);
      const px = 520, k = 0.86, yb = 990;
      foto(c, A['lia-aponta'], 560 - (W - px) / k / 2, 1400 - (yb - 22) / k, k, px, 0, W - px, yb + 100);
      texto(c, ['Quer', 'que a', 'gente', 'analise', 'a sua', 'pousada?'], 190, { size: 67, lh: 1.18, max: px - M - 10 });
      texto(c, ['Comenta'], yb - 34, { size: 50, weight: 600, fam: T, ls: -0.01 });
      sombra(c, () => { c.fillStyle = C.lime; rr(c, M, yb, W - M, 190, [30, 0, 0, 30]); c.fill(); }, 30, 0.18, 10);
      set(c, 172, 900, D, -0.02); c.fillStyle = C.ink; const w = c.measureText('DIRETO').width; c.fillText('DIRETO', M + (W - M - w) / 2, yb + 95 + 172 * 0.365);
      texto(c, ['que eu te mando o', 'diagnóstico gratuito.'], yb + 254, { size: 42, weight: 600, fam: T, lh: 1.32, ls: -0.01 });
      const lw = 230; c.drawImage(A.logo, W - M - lw, yb + 236, lw, lw * 145 / 612);
    },
  ];

  FZC.define({ id: 'manifesto-booking', width: W, height: H, setup(api) { A = api.assets; }, slides });
})();
