#!/usr/bin/env node
/*
 * Monta o Reel: câmera (cortes secos) + voz tratada + a conta no split, legenda, CONTA e logo por cima.
 *   node reels/conta-da-comissao/scripts/montar.cjs             os 2 vídeos (com e sem legenda) + capa
 *   ... montar.cjs quadros 2.5,8 [--sem-legenda] [--dir pasta]     quadros avulsos      ... montar.cjs capa     só a capa
 */
const fs = require('fs'), path = require('path');
const { spawn, spawnSync } = require('child_process');
const { serve, loadPlaywright, chromiumPath, parseArgs } = require('../../../tools/lib.cjs');
const DIR = path.resolve(__dirname, '..'), O = (f) => path.join(DIR, 'output', f), A = (f) => path.join(DIR, 'src/assets', f);
const M = JSON.parse(fs.readFileSync(path.join(DIR, 'montagem.json'))), F = M.fps_fonte;
const { pos, opt } = parseArgs(process.argv.slice(2));
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'reel-'));
const ff = (args, cap) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-y', ...args], { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status) { console.error(r.stderr.slice(-2500)); process.exit(1); } return cap ? r.stderr : ''; };
const ID = M.id, NOME = (leg) => `fazlo-digital-${ID}${leg ? '' : '-sem-legenda'}.mp4`;
const dur = M.cenas.reduce((s, q) => s + (q.corte[1] - q.corte[0]) / F, 0);

function entradas() { return M.cenas.flatMap((q) => ['-i', A(q.arquivo)]); }
function filtroVideo() {                                                  // cortes por quadro; no split, a câmera ocupa y 0–740. O pé dos arquivos tem 3 linhas pretas: cobertas
  const p = M.cenas.map((q, i) => `[${i}:v]fillborders=bottom=4:mode=smear,trim=start_frame=${q.corte[0]}:end_frame=${q.corte[1]},setpts=PTS-STARTPTS${q.split ? ',crop=1080:740:0:330,pad=1080:1920:0:0:black' : ''},setsar=1[v${i}]`);
  return `${p.join(';')};${p.map((_, i) => `[v${i}]`).join('')}concat=n=${p.length}:v=1:a=0,fps=${M.fps}[base]`;
}

function voz() {                                                          // passa-alta (ronco de ambiente abaixo de 80 Hz), ruído leve, cenas no mesmo nível, −14 LUFS
  const LIMPA = 'highpass=f=100,highpass=f=100,afftdn=nr=6:nf=-55';
  const lufs = (f) => +/I:\s+(-?[\d.]+) LUFS/.exec(ff(['-i', f, '-af', 'ebur128', '-f', 'null', '-'], true).split('Summary:')[1])[1];
  const partes = M.cenas.map((q, i) => {
    const [a, b] = q.corte.map((x) => x / F), d = b - a, f = path.join(TMP, `c${i}.wav`);
    ff(['-i', A(q.arquivo), '-vn', '-af', `${LIMPA},atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st=${d - 0.03}:d=0.03,apad,atrim=end_sample=${Math.round(d * 48000)}`, '-ar', '48000', '-c:a', 'pcm_f32le', f]);
    return { f, g: -18 - lufs(f) };
  });
  const junta = path.join(TMP, 'junta.wav');
  ff([...partes.flatMap((p) => ['-i', p.f]), '-filter_complex', `${partes.map((p, i) => `[${i}:a]volume=${p.g}dB[a${i}]`).join(';')};${partes.map((_, i) => `[a${i}]`).join('')}concat=n=${partes.length}:v=0:a=1`, '-c:a', 'pcm_f32le', junta]);
  let g = 4; const fim = path.join(DIR, 'audio', 'voz.wav');
  for (let k = 0; k < 5; k++) { ff(['-i', junta, '-af', `volume=${g}dB,aresample=192000,alimiter=limit=${10 ** (-1.8 / 20)}:attack=3:release=60:level=0:latency=1,aresample=48000`, '-c:a', 'pcm_s24le', fim]); g += -14 - lufs(fim); }
  console.log(`voz: ganhos por cena ${partes.map((p) => p.g.toFixed(1)).join(' / ')} dB, ${lufs(fim)} LUFS`);
  return fim;
}

(async () => {
  const { srv, port } = await (async () => { const s = await serve(); return { srv: s.srv || s, port: s.port || (s.srv || s).address().port }; })();
  const b = await loadPlaywright().chromium.launch({ executablePath: chromiumPath() });
  const abre = async () => { const p = await b.newPage(); p.on('pageerror', (e) => console.error(e)); await p.goto(`http://127.0.0.1:${port}/reels/${ID}/src/overlay.html`); await p.evaluate(() => pronto); return p; };
  const quadroCamera = (t, f) => ff([...entradas(), '-filter_complex', `${filtroVideo()};[base]trim=start=${t - 0.001},setpts=PTS-STARTPTS[o]`, '-map', '[o]', '-frames:v', '1', f]);
  if (pos[0] === 'quadros') {
    const p = await abre(), dir = opt.dir || O('stills'); fs.mkdirSync(dir, { recursive: true });
    const o = { legenda: !opt['sem-legenda'] };
    for (const t of pos[1].split(',').map(Number)) {
      const cam = path.join(TMP, 'cam.png'), ov = path.join(TMP, 'ov.png'); quadroCamera(t, cam);
      await p.evaluate(() => { ultimo = null; }); fs.writeFileSync(ov, Buffer.from(await p.evaluate(([x, y]) => png(x, y), [t, o]), 'base64'));
      ff(['-i', cam, '-i', ov, '-filter_complex', 'overlay', '-frames:v', '1', path.join(dir, `q${t.toFixed(2).padStart(5, '0')}.png`)]);
    }
  } else if (pos[0] !== 'capa') {
    const wav = voz(), N = Math.round(dur * M.fps);
    const video = async (legenda) => {
      const p = await abre(), arq = O(NOME(legenda));
      const e = spawn('ffmpeg', ['-v', 'error', '-y', ...entradas(), '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(M.fps), '-i', '-', '-i', wav,
        '-filter_complex', `${filtroVideo()};[base]format=gbrp[bb];[bb][${M.cenas.length}:v]overlay=format=gbrp:shortest=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o]`, '-map', '[o]', '-map', `${M.cenas.length + 1}:a`,
        '-c:v', 'libx264', '-profile:v', 'high', '-crf', '18', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
        '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-frames:v', String(N), '-movflags', '+faststart', arq], { stdio: ['pipe', 'inherit', 'inherit'] });
      const fim = new Promise((ok, no) => e.on('close', (k) => (k ? no(new Error(`ffmpeg ${k}`)) : ok())));
      let buf; for (let i = 0; i < N; i++) {
        const d = await p.evaluate(([x, y]) => png(x, y), [(i + 0.001) / M.fps, { legenda }]);
        if (d) buf = Buffer.from(d, 'base64');
        if (!e.stdin.write(buf)) await new Promise((r) => e.stdin.once('drain', r));
      }
      e.stdin.end(); await fim; console.log('vídeo:', path.basename(arq));
    };
    await Promise.all([true, false].map(video));
    const p = await abre(); fs.writeFileSync(O('revisao/paginas.json'), JSON.stringify(await p.evaluate(() => paginas()), null, 1));
  }
  if (pos[0] !== 'quadros') {
    const p = await abre(), f = path.join(DIR, 'output', '.capa-foto.png'); ff(['-ss', String(opt.foto || 4.45), '-i', A(opt.cena || 'cena-1-gancho.mp4'), '-frames:v', '1', f]);
    fs.writeFileSync(O('capa.png'), Buffer.from(await p.evaluate((s) => capa(s), `/reels/${ID}/output/.capa-foto.png`), 'base64')); fs.unlinkSync(f);
    ff(['-i', O('capa.png'), '-vf', 'crop=1080:1440:0:240', O('capa-3x4.png')]);
  }
  await b.close(); srv.close(); fs.rmSync(TMP, { recursive: true });
})().catch((e) => { console.error(e); process.exit(1); });
