# FAZLO Digital · "Esse perfil é pra você."

**Status: aguardando aprovação.** Reel com apresentadora em 3 cenas (vídeos enviados prontos, com a fala), cortes secos, split com telas reais na cena 2. Nada foi publicado.

**Formato:** 1080×1920, 60 qps, 23,58 s, −14 LUFS, só voz (a trilha entra na publicação).

| Entrega | Arquivo |
|---|---|
| Com split e legenda (Reels) | `output/fazlo-digital-esse-perfil-e-pra-voce.mp4` |
| Com split, sem legenda (TikTok/Shorts) | `output/fazlo-digital-esse-perfil-e-pra-voce-sem-legenda.mp4` |
| Sem split, com legenda | `output/fazlo-digital-esse-perfil-e-pra-voce-sem-split.mp4` |
| Sem split, sem legenda | `output/fazlo-digital-esse-perfil-e-pra-voce-sem-split-sem-legenda.mp4` |
| Capa e recorte 3:4 | `output/capa.png`, `output/capa-3x4.png` |
| **Capa nova** (aguardando aprovação) e recorte 3:4 | `output/capa-nova.png`, `output/capa-nova-3x4.png` |
| Capa nova ao lado do carrossel, e revisão | `output/revisao/capa-nova-grid.jpg`, `output/revisao/capa-nova.txt` |
| Revisão | `output/revisao/qa.txt`, `output/revisao/quadros.jpg` |

## Fala (transcrita dos vídeos; o roteiro não veio junto)

1. **Gancho:** Se a sua pousada só vende pelo Booking, esse perfil é pra você.
2. **Demonstração:** A gente cria o site da pousada e organiza a operação: reserva, hóspede e caixa, sem caderno.
3. **Fechamento:** Bonito é importante. Funcionar é obrigatório. Quer que eu analise a sua pousada? Escreve DIRETO nos comentários.

## Decisões

- **Telas do split:** não há gravação de tela. São as capturas já autorizadas do site da Pousada Vale dos Canteiros (`como-funciona-o-raio-x`) e os prints reais do FAZLO Hospeda (`mandou-mensagem`), estes marcados como "modelo, valores de exemplo". Cada tela entra na palavra que a cita.
- **Cortes:** só sobras do começo e do fim de cada cena. As pausas dentro da fala foram mantidas.
- **Voz:** passa-alta em 85 Hz (havia um zumbido de 59 Hz na cena 2), redução leve de ruído, cenas no mesmo nível e limitador.
- **Sem legenda:** ficam só DIRETO, a logo e os rótulos das telas.
- **Os vídeos têm credencial C2PA do Google** (mídia gerada por IA); o render não a preserva.

## Capa nova

No grid, o Reel ficou ao lado do carrossel "Sua pousada só vende pelo Booking?" com imagem e texto parecidos. A capa nova usa o texto "Bonito é importante. Funcionar é obrigatório." em faixa clara, em cima, e a Lia sorrindo embaixo (quadro da cena 2, 7,3 s): o contrário da capa do carrossel. A 1ª capa fica no repositório.

## Refazer

```bash
node reels/esse-perfil-e-pra-voce/scripts/montar.cjs                       # 4 vídeos + capa
HF_HUB_DISABLE_XET=1 python3 reels/esse-perfil-e-pra-voce/scripts/qa.py    # revisão
node reels/esse-perfil-e-pra-voce/scripts/capa-nova.cjs                    # capa nova + grid
```

Tempos, cortes e destaques: `montagem.json`. Não usa `npm run build` (há imagem de câmera).
