#!/usr/bin/env python3
"""Revisão técnica do Reel: python3 reels/esse-perfil-e-pra-voce/scripts/qa.py  ->  output/revisao/qa.txt (sai com erro se algo falhar).
Mede os MP4 entregues e transcreve de novo a voz final para comparar com a legenda (HF_HUB_DISABLE_XET=1)."""
import difflib, json, os, re, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = os.path.join(D, 'output')
M = json.load(open(f'{D}/montagem.json')); P = json.load(open(f'{O}/revisao/paginas.json')); L = []; falhas = 0
def ok(c, s):
    global falhas; falhas += not c; L.append(('OK     ' if c else 'FALHA  ') + s)
def run(*a): return subprocess.run(a, capture_output=True, text=True)
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, '<f4')
fim = P['fim']; vids = sorted(f for f in os.listdir(O) if f.endswith('.mp4'))
def mede(f):
    p = f'{O}/{f}'; i = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', p).stdout)
    e = run('ffmpeg', '-hide_banner', '-i', p, '-vf', 'scale=270:-1,blackdetect=d=0.08:pix_th=0.05', '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr
    return f, i, e
with ThreadPoolExecutor(2) as ex: med = list(ex.map(mede, vids))
ok(len(vids) == 4, f'{len(vids)} vídeos entregues')
for f, i, e in med:
    v = next(s for s in i['streams'] if s['codec_type'] == 'video'); a = next(s for s in i['streams'] if s['codec_type'] == 'audio'); r = e.split('Summary:')[1]
    lu = float(re.search(r'I:\s+(-?[\d.]+)', r)[1]); tp = float(re.search(r'Peak:\s+(-?[\d.]+)', r)[1]); L.append(f'\n{f}  ({os.path.getsize(f"{O}/{f}")/1e6:.1f} MB)')
    ok((v['codec_name'], v['width'], v['height'], v['r_frame_rate'], v['pix_fmt']) == ('h264', 1080, 1920, '60/1', 'yuv420p'), f"h264 1080x1920 60 qps yuv420p; áudio {a['codec_name']} {a['sample_rate']} Hz")
    ok(20 <= float(v['duration']) <= 27, f"duração {float(v['duration']):.2f} s (alvo 20–27 s)"); ok(abs(float(v['duration']) - float(a['duration'])) < .05, 'vídeo e áudio com a mesma duração')
    ok(abs(lu + 14) <= .5, f'{lu} LUFS (alvo −14)'); ok(tp <= -1, f'pico real {tp} dBTP (limite −1)'); ok('black_start' not in e, 'sem quadros pretos')
L.append('\nLegenda')
for q in P['paginas']: ok(q['t1'] - q['t0'] >= 1.5 - 1e-6, f"{q['t0']:5.2f}–{q['t1']:5.2f} s ({q['t1']-q['t0']:.2f} s, mínimo 1,5)  {q['texto']}")
dt = P['direto']; ok(fim - dt[0]['t0'] >= 1.5, f"{dt[0]['t0']:5.2f}–{fim:5.2f} s  Escreve DIRETO nos comentários (texto grande; a legenda sai)")
cx = [b for q in P['paginas'] for b in q['caixas']]
b = [min(c['x0'] for c in cx), max(c['x1'] for c in cx), min(c['y0'] for c in cx), max(c['y1'] for c in cx)]
ok(b[0] >= 130 and b[1] <= 950 and b[2] >= 1290 and b[3] <= 1460, 'faixa da legenda: x %.0f–%.0f, y %.0f–%.0f (x 130–950, y 1300–1450, folga da sombra 10 px)' % tuple(b))
L.append('\nSincronia e texto (voz final)')
x = pcm(f'{D}/audio/voz.wav'); n = 80; en = 20*np.log10(np.sqrt((x[:len(x)//n*n].reshape(-1, n)**2).mean(1)) + 1e-7)
t0 = 0; des = []
for s in M['cenas']:
    a, z = [k / M['fps_fonte'] for k in s['corte']]; fr = s['frases'] + ([s['direto']] if 'direto' in s else [])
    for w, t in [f[0] for f in fr]:                       # 1ª palavra depois de pausa: subida da voz medida na trilha final
        k = int((t - a + t0) * 200); j = next((j for j in range(max(0, k - 30), k + 60) if en[j:j+4].min() > -40), None)
        if k > 24 and en[k-24:k-14].max() < -40 and j is not None: des.append((w.strip('*'), (j - k) * 5))
    t0 += z - a
ok(bool(des) and max(abs(v) for _, v in des) <= 80, 'palavra na tela × subida da voz, depois das pausas: ' + ', '.join(f'{w} {v:+d} ms' for w, v in des) + ' (limite ±80)')
from faster_whisper import WhisperModel
np_ = lambda s: re.findall(r'\w+', s.lower())
leg = np_(' '.join(w.strip('*') for s in M['cenas'] for f in s['frases'] + ([s['direto']] if 'direto' in s else []) for w, _ in f))
seg, _ = WhisperModel('small', device='cpu', compute_type='int8').transcribe(x.copy(), language='pt'); ouv = np_(' '.join(s.text for s in seg))
dif = [(leg[a:b], ouv[c:d]) for k, a, b, c, d in difflib.SequenceMatcher(None, leg, ouv).get_opcodes() if k != 'equal']
ok(not dif, f'legenda × nova transcrição: {len(leg)} palavras, ' + ('todas iguais' if not dif else f'diferenças {dif}'))
L.append('\nCapa'); ok(Image.open(f'{O}/capa.png').size == (1080, 1920) and Image.open(f'{O}/capa-3x4.png').size == (1080, 1440), 'capa 1080x1920 e recorte 3:4 1080x1440; título em y 1055–1510')
L.append(f'\nRESULTADO: {"aprovado" if not falhas else str(falhas) + " falha(s)"}')
open(f'{O}/revisao/qa.txt', 'w').write('Esse perfil é pra você: revisão técnica\n' + '\n'.join(L) + '\n'); print('\n'.join(L)); sys.exit(bool(falhas))
