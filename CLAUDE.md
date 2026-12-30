# FAZLO Digital: regras de produção (@fazlodigital)

Este repositório produz os vídeos e o conteúdo do Instagram @fazlodigital. Estratégia, roteiros e legendas vêm prontos de outro chat, e o Willian cola os comandos aqui.

**Se este arquivo divergir de um README ou script do repositório, vale este arquivo.**

## Marca

- FAZLO Digital: estúdio de sites e sistemas para negócios que atendem pelo WhatsApp (pousadas, pet shops e outros segmentos).
- Posicionamento: "A FAZLO mostra como design e tecnologia resolvem problemas reais dos negócios".
- Identidade: fundo preto, verde-limão `#C6FA41`, Unbounded nos títulos e Sora nos textos.
- Logos: `brand/logo/kit/` (SVG oficial). Fontes: `brand/fonts/`. Não existe `public/brand`.
- Grafia oficial: FAZLO, WhatsApp.
- Nome de pousada nunca em caixa alta (ex.: Pousada da Serra).

## Conteúdo

- Nada de promessa de resultado (reservas, vendas, faturamento).
- Demonstração sempre marcada como "modelo", com valores de exemplo.
- Nada de avaliações ou depoimentos inventados, nem marcas reais de terceiros.
- Começar pelo assunto: sem introdução institucional nem logo longo na abertura. A marca fica no fecho, pequena.
- Motion com elementos que participam da ação: nada de ícones soltos e decorativos.
- Legendas do post: emoji à vontade, sem palavra-chave de CTA. Fechar com pergunta ou "salva e manda pra quem...".

## Narração

- A narração chega pronta, feita em outra plataforma: o Willian envia o arquivo.
- **NÃO gerar voz em nenhuma plataforma** e não alterar o conteúdo da fala.
- A narração é a base de tempo do vídeo. Antes de montar cenas e legenda: transcrever com marcação por palavra, conferir com o roteiro enviado e corrigir a grafia (FAZLO, WhatsApp, "15 kg" na tela).
- Tratamento permitido: corte de silêncio no começo e no fim, normalização e limpeza leve. Nada de cortar palavras ou mudar o ritmo sem perguntar.

### FORA DE USO: geração de voz pela ElevenLabs

Ficam no repositório só como histórico. Não apagar e **não executar**:

- `series/pelos-olhos-do-hospede/voz.py` (as funções de mixagem que o `audio.py` importa dele podem ser usadas)
- `reels/site-nao-e-luxo/scripts/voz.py`
- `reels/_amostras/amostras.py`
- na branch `claude/fazlo-digital-serie-explica`: `series/explica/scripts/voz.py`, `testes/voz-ab/voz_ab.py` e `testes/voz-v4-pausas/pausas.py`
- as instruções de voz, modelo, sementes e chave da ElevenLabs nos READMEs

**Cuidado, estes comandos chamam a geração de voz por dentro:**

- `npm run episodio -- <id>`, quando o roteiro tem o campo `voz`
- `series/explica/scripts/episodio.sh`

Conectores de voz disponíveis na sessão (ElevenLabs, Higgsfield) também não devem ser usados para narração. O mesmo vale para skills que geram voz (ex.: `mockup-video-fazlo`): a etapa de narração delas não se aplica aqui.

## Vídeo (1080×1920)

- Áreas seguras: nada importante em y > 1536 nem em x ≥ 950 (coluna de botões). É mais rígido que `core/safe-zones.json`, que a QA usa: conferir também por estes limites.
- Legenda palavra por palavra:
  - faixa y 1300–1450, x 130–950;
  - mínimo de 1,5 s por página;
  - destaque em limão de até 2 palavras (3 em expressões fixas);
  - desligar quando o texto grande da tela já repete a fala.
- Efeitos sonoros nunca mais altos que a narração nem repetitivos.
- Mix: −14 LUFS, true peak ≤ −1 dBTP, voz pelo menos +3 dB acima de trilha + efeitos.

## Fluxo de produção

1. **Parada 1:** narração recebida, transcrita e marcada + storyboard (4 a 6 quadros) → aguardar aprovação.
2. **Parada 2:** render final + capa (com recorte 3:4) + `qa.txt` → commit e push na `main` → enviar MP4, capa, qa e quadros-chave.

- Nunca publicar nem agendar nada: quem publica é o Willian.
- Uma tarefa por vez. Ao terminar uma parada, esperar o próximo comando.
- Responder sempre em português do Brasil.

## Ambiente

O motor é próprio (`core/engine.js`: Canvas 2D → Chromium headless → ffmpeg). **O repositório não usa Remotion.** Comandos e estrutura no `README.md`.

Ambiente de nuvem para abrir as sessões: **`fazlo-digital-reels-whisper`**. Ele libera os endereços de onde vem o modelo do Whisper (`huggingface.co`, `cas-bridge.xethub.hf.co`, `us.aws.cdn.hf.co`) e tem o script que instala as dependências Python. Os ambientes "Default" e "FAZLO Reels" não liberam esses endereços: neles o download do modelo falha (403).

Preparar um contêiner novo (se o script do ambiente não tiver rodado):

```bash
python3 -m pip install -r requirements.txt faster-whisper "av<17"
npm run doctor
```

- Playwright e Chromium já vêm no ambiente de nuvem: não reinstalar.
- `av<17` é necessário: com o `av` 19 o faster-whisper 1.2.1 falha ao abrir o áudio (`metadata_errors`).
- Para baixar o modelo do Whisper, usar `HF_HUB_DISABLE_XET=1`: a rede do ambiente bloqueia o servidor Xet do Hugging Face.

Transcrição por palavra:

```python
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
segmentos, info = m.transcribe('narracao.mp3', language='pt', word_timestamps=True)
```

O Whisper erra palavras, sobretudo em trechos curtos ("chega aí" virou "chegaria"), e às vezes acrescenta um "E": transcrever a narração inteira, usar os tempos dele e conferir o texto com o roteiro enviado.

`tools/legenda-palavras/`: o `legenda.js` (páginas e desenho) serve para qualquer narração. O `legenda.py` só lê o alinhamento salvo da ElevenLabs e limita o destaque a 2 palavras; para narração enviada, as palavras vêm da transcrição.

## Branches

- `main`: onde as entregas entram.
- `claude/fazlo-digital-serie-explica`: tem a Série Explica e o case Guardião da Serra, ainda não unidos à `main` (há conflito em `reels/README.md` e `tools/legenda-palavras/`). Não unir sem combinar.
