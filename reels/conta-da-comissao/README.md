# FAZLO Digital · "Quanto você paga de comissão?" (Conteúdo 003)

**Status: aguardando aprovação.** Reel com a Clara em 3 cenas (vídeos enviados prontos, com a fala), cortes secos, conta em split na cena 2. Nada foi publicado.

**Formato:** 1080×1920, 60 qps, 24,2 s, −14 LUFS, só voz (a trilha entra na publicação).

| Entrega | Arquivo |
|---|---|
| Com legenda | `output/fazlo-digital-conta-da-comissao.mp4` |
| Sem legenda | `output/fazlo-digital-conta-da-comissao-sem-legenda.mp4` |
| Capa e recorte 3:4 | `output/capa.png`, `output/capa-3x4.png` |
| Revisão | `output/revisao/qa.txt`, `output/revisao/quadros.jpg` |

## Fala (transcrita dos vídeos; o pacote com o roteiro não chegou na sessão)

1. **Gancho:** Você já somou quanto paga de comissão por mês? Eu somei. Senta.
2. **Conta:** Exemplo: diária de 350, 20 reservas no mês. 15% disso passa de mil reais. Todo mês.
3. **Fechamento:** Reserva direta não paga comissão. Quer fazer essa conta da sua pousada? Escreve CONTA nos comentários.

## Decisões

- **A conta:** 20 blocos = 20 reservas de R$ 350 (R$ 7.000); 15% = 3 blocos = R$ 1.050 por mês; em 12 meses, R$ 12.600. Cada parte entra na palavra que a cita. Rótulo "Exemplo · reservas de 1 diária": sem isso, 350 × 20 não fecha para quem pensa em estadias de 2 ou 3 noites. O valor anual não é falado: entra na pausa antes de "Todo mês".
- **Cortes:** só as pontas de cada cena. As pausas de "Eu somei… Senta." são da fala e ficaram.
- **Voz:** passa-alta em 100 Hz (ronco de ambiente abaixo de 80 Hz), redução leve de ruído, cenas no mesmo nível e limitador.
- **Imagem:** o pé escurece de leve sob a legenda (a roupa e o caderno são claros); as 3 linhas pretas no pé dos arquivos foram cobertas.
- **Sem legenda:** ficam a conta, CONTA e a logo.

## Refazer

```bash
node reels/conta-da-comissao/scripts/montar.cjs                       # 2 vídeos + capa
HF_HUB_DISABLE_XET=1 python3 reels/conta-da-comissao/scripts/qa.py    # revisão
```

Tempos, cortes e destaques: `montagem.json`. Não usa `npm run build` (há imagem de câmera).
