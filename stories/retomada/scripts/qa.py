#!/usr/bin/env python3
"""Prévia e revisão dos 3 stories: tamanho, texto igual ao do pacote e nada escrito sob a interface do app."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
O = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'output'); L = []; falhas = 0
TEXTO = ['Voltamos. E agora é 100% pousadas. Site + sistema para vender direto, sem depender só do Booking.',
         'Reserva, hóspede e caixa sem caderno.', 'Diagnóstico gratuito da sua pousada. Comenta DIRETO no último post.']
EXTRA = {2: 'FAZLO Hospeda · modelo, valores de exemplo'}
X0, X1, Y0, Y1 = 64, 1016, 250, 1600                     # o app cobre o topo (perfil) e o pé (responder)
def ok(c, s):
    global falhas; falhas += not c; L.append(('OK     ' if c else 'FALHA  ') + s)
tx = json.load(open(f'{O}/revisao/textos.json')); ims = []
for i in (1, 2, 3):
    im = Image.open(f'{O}/0{i}.png'); ims.append(im.convert('RGB')); b = tx[i - 1]
    ok(im.size == (1080, 1920) and np.asarray(im.convert('RGBA'))[..., 3].min() == 255, f'0{i}: 1080x1920, opaco')
    s = ' '.join(t['s'] for t in b); e = TEXTO[i - 1] + (' ' + EXTRA[i] if i in EXTRA else '')
    ok(s == e, f'0{i}: texto igual ao do pacote' + (f' + rótulo "{EXTRA[i]}"' if i in EXTRA else '') + ('' if s == e else f' — {s!r}'))
    q = [min(t['x0'] for t in b), max(t['x1'] for t in b), min(t['y0'] for t in b), max(t['y1'] for t in b)]
    ok(q[0] >= X0 and q[1] <= X1 and q[2] >= Y0 and q[3] <= Y1, f'0{i}: texto em x {q[0]:.0f}–{q[1]:.0f}, y {q[2]:.0f}–{q[3]:.0f} (livre do app: x {X0}–{X1}, y {Y0}–{Y1})')
w, h, p = 540, 960, 24
for nome, zonas in (('previa.jpg', False), ('revisao/zonas-do-app.jpg', True)):
    f = Image.new('RGB', (3 * w + 4 * p, h + 2 * p), (20, 20, 20))
    for i, im in enumerate(ims):
        im = im.copy()
        if zonas:
            v = Image.new('RGBA', im.size); d = ImageDraw.Draw(v); d.rectangle([0, 0, 1080, Y0], fill=(255, 0, 80, 110)); d.rectangle([0, Y1, 1080, 1920], fill=(255, 0, 80, 110)); im = Image.alpha_composite(im.convert('RGBA'), v).convert('RGB')
        f.paste(im.resize((w, h), Image.LANCZOS), (p + i * (w + p), p))
    f.save(f'{O}/{nome}', quality=92)
L.append(f'\nRESULTADO: {"aprovado" if not falhas else str(falhas) + " falha(s)"}')
open(f'{O}/revisao/relatorio.txt', 'w').write('Stories de retomada: revisão\n\n' + '\n'.join(L) + '\n'); print('\n'.join(L)); sys.exit(bool(falhas))
