# FAZLO Digital: carrossel "Sua pousada só vende pelo Booking?" (Conteúdo 002)

**Status: 2ª versão, aguardando a foto da Clara (slide 02) e aprovação.** 6 slides PNG 1080×1350 (4:5). Nada foi publicado.

> **Não publicar ainda:** o slide 02 tem uma vaga marcada "PROVISÓRIO". O arquivo de revisão, `lia-fazlo.jpg` e `clara-dona-de-pousada.jpg` não chegaram na sessão; esta versão segue o resumo da mensagem. Falta conferir com o arquivo de revisão.

![prévia](output/previa.jpg)

Slides em `output/01.png` … `output/06.png`, revisão em `output/revisao/`, legenda do post (texto do pacote, sem mudança) em `legenda.txt`.

| | Visual |
|---|---|
| 01 | A Lia em foto grande, no tratamento da capa do Reel "Esse perfil é pra você" (quadro do vídeo da cena 2) |
| 02 | Vaga da foto da Clara na recepção |
| 03 | O botão real "Enviar consulta pelo WhatsApp" do site e a mensagem real que ele monta, numa conversa **recriada** (não é captura do WhatsApp), com "Modelo, com dados de exemplo" |
| 04 | Recortes reais do FAZLO Hospeda, ampliados (reservas, hóspede, caixa), com "Modelo, com valores de exemplo". Não há tela de comandas no repositório |
| 05 | Igual à 1ª versão: capturas reais do site da Pousada Vale dos Canteiros em moldura de celular |
| 06 | A Lia aponta para o DIRETO (quadro do vídeo da cena 3) e a logo FAZLO |

**Pôr a foto da Clara:** salvar em `src/assets/clara.jpg`, incluir `"clara": "carrosseis/manifesto-booking/src/assets/clara.jpg"` nos `assets` do `carrossel.json` e refazer. O enquadramento é ajustado no slide 02 do `slides.js`.

**Identidade:** exceção pedida no pacote: fundo claro (`#F7F7F4`) e texto escuro. O lima entra como marca-texto, atrás da palavra; em letra, só na capa, sobre fundo escuro. Unbounded e Sora.

**Refazer:** `npm run carousel -- manifesto-booking`
