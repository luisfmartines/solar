# Design do Solar — referência para o Claude Code

> **Atenção: o app mudou para casas de idosos (`docs/plano-idosos.md`).**
> As telas 1-2, 1-3, 2-2 (checklist), 4-2 (QR) e a aba Vizinho (4-1 a 4-6) deixaram de existir como telas e servem só de
> referência de layout. Onde este arquivo e o plano discordarem sobre telas, textos ou navegação, vale o plano; as cores,
> fontes e medidas daqui continuam valendo.
>
> Mapa das telas antigas para as telas novas da aba 2 (Plano da Casa). Os números se repetem: o arquivo `2-2-checklist`
> não é a tela nova 2-2.
>
> | Layout de origem | Tela nova |
> | --- | --- |
> | Cadastro do Vizinho (`src/abas/vizinho/Cadastro.tsx`, sem mockup) | 2-0 Entrar |
> | 2-1 calculadora + 2-2 (só os contatos) | 2-1 Plano da Casa |
> | 4-2 (grade de apartamentos) / `EscolherApto` do Vizinho | 2-2 Quartos |
> | 2-1 (steppers) + 3-3 (aviso) | 2-3 Ficha do quarto |
> | 2-3 cartão de geladeira | 2-4 Plano de Contingência A4 |
> | 4-1 início do Vizinho | 2-5 Ronda |
> | 4-2 sem o QR | 2-6 Escolher quarto |
> | 4-3 como foi | 2-7 Como foi? |
> | 4-4 registro salvo | 2-8 Ronda salva |
> | 4-6 painel | /painel Painel da casa |
>
> Os blocos reaproveitados na aba 1 estão na seção "Aba 1" do plano.

Estes 16 arquivos `.dc.html` são as telas exportadas do Claude Design (canvas "Solar — protótipo do app").
São mockups estáticos com HTML e estilos inline. Use-os como fonte EXATA de layout, cores, fontes,
tamanhos, espaçamentos, textos e ícones SVG. Não use o `support.js` nem as tags `<x-dc>`/`<helmet>`: converta o
conteúdo para componentes React + Tailwind.

## Mapa das telas

| Arquivo | Aba | O que é |
| --- | --- | --- |
| 1-1-alerta | Missão Solar | Painel de alerta G4 + rodada do simulador |
| 1-2-dilema-erro | Missão Solar | Rodada depois de uma escolha errada |
| 1-3-resultado | Missão Solar | Tela final do simulador |
| 2-1-calculadora | Meu Plano | Calculadora de 72 horas |
| 2-2-checklist | Meu Plano | Checklist + contatos + botão do cartão |
| 2-3-cartao-geladeira | Meu Plano | Impressão A4 |
| 3-1-mapa | Bairro | Mapa com filtros, pinos e popup (celular) |
| 3-2-rede-ajuda | Bairro | Rede de ajuda (celular) |
| 3-3-novo-card | Bairro | Formulário de novo card |
| 3-4-bairro-desktop | Bairro | Mapa + rede lado a lado (tela cheia) |
| 4-1-vizinho-inicio | Vizinho | Início do prédio |
| 4-2-simular-leitura | Vizinho | Ler o Cartão do Vizinho / escolher apartamento |
| 4-3-como-foi | Vizinho | Registrar como foi |
| 4-4-registro-salvo | Vizinho | Confirmação (estado offline) |
| 4-5-cartoes-vizinho | Vizinho | Impressão A4 dos 12 cartões |
| 4-6-painel | Vizinho | Painel do prédio (rota /painel, tela cheia) |

## Design system (extraído das telas)

Fontes (Google Fonts): **Bricolage Grotesque** 700/800 para logo, títulos e números grandes; **Figtree** 400–800 para todo o resto.

| Token | Cor | Uso |
| --- | --- | --- |
| bg | #FBF6EC | Fundo do app |
| surface | #FFFFFF | Cards, barra de abas |
| ink | #2B2724 | Texto principal |
| muted | #685F57 | Texto secundário |
| line | #EADFCB | Bordas de cards e divisórias |
| line-strong | #D8C8AC | Bordas de botões secundários e campos |
| line-option | #E3D6BF | Borda das opções do simulador |
| sand | #F1E8D8 | Trilhos de barra, chips neutros, grupo do toggle |
| sun | #F5B82E | Botão principal, aba ativa, barras |
| sun-soft | #FDF0CC | Destaques suaves, ícones em círculo |
| switch | #E9A514 | Interruptor ligado |
| orange | #EE8A3C | Alerta G4, barra que caiu, borda de pedido |
| orange-soft | #FDE6D0 | Fundo de alerta e de "precisa de algo" |
| orange-ink | #9A4A10 | Texto sobre laranja, links |
| green | #3F8F55 | Checklist, borda "tudo bem" |
| green-soft | #E2F1E2 | Fundo de sucesso |
| green-ink | #2C6B3D | Texto de sucesso |
| red-soft | #FBE3DF | Fundo do selo Offline |
| red-ink | #A3261C | Texto do selo Offline e erros |
| cell-ok / cell-need / cell-none | #CFE8D2 / #FAD3AE / #E7E2DA | Grade do painel |
| pin energia | borda #E0A000, ícone #7A5500 | Mapa |
| pin água | borda #3B82B5, ícone #245F87 | Mapa |
| pin farmácia | borda #3F8F55, ícone #2C6B3D | Mapa |
| pin abrigo | borda #EE8A3C, ícone #9A4A10 | Mapa |

Raios: pílulas 999px; seções grandes 22–24px; cards 18–20px; botões 16px; campos 14px; botões de ícone 12px.
Botão principal: fundo sun, altura mínima 52px, raio 16px, 17px peso 700. Botão secundário: fundo branco, borda 1.5px line-strong.
Alvos de toque: mínimo 44px.

## Navegação: o que falta nas telas (implementar no estilo acima, sem mudar o que já existe)

Globais
- Tela cheia (≥ 1024px): cabeçalho branco com as abas em linha e o selo de conexão à direita (como 3-4 e 4-6). Modo celular: barra de abas embaixo (como as telas 390).
- Selo Online: verde (green-soft + green-ink, ícone de wi-fi), como em 4-6. Offline: vermelho, como em 3-1.
- Os mockups têm altura fixa; no app a área principal rola e a barra de abas fica fixa.

Aba 1
- Falta o retorno de acerto: mesmo bloco de 1-2, em green-soft/green-ink com ícone de check, sem a etiqueta "Adicionado ao seu plano".
- Rodadas 2 a 6 usam o layout de 1-1; "Próxima" vai para a rodada seguinte e, na 6ª, para o resultado.
- Perfis "Preparado" e "Pego de surpresa" usam o layout de 1-3 com outros textos. Sem itens adicionados: "Nenhum item novo. Você mandou bem."
- Cores dos níveis G1–G5 do botão de demo: G1–G2 green-soft/green; G3 sun-soft/sun; G4 orange-soft/orange (como no design); G5 red-soft/red-ink.

Aba 2
- 2-1 e 2-2 são uma página só: calculadora → checklist → contatos → botão do cartão.
- O checklist padrão é o de 2-2, gerado a partir da calculadora (dinheiro, power banks, ração, caixa térmica).
- Contatos: tocar na linha abre os campos nome e telefone (estilo dos campos de 3-3) e um botão Salvar.

Aba 3
- No celular, 3-1 e 3-2 não se ligam: adicionar um seletor "Mapa | Rede de ajuda" no estilo do grupo "Modo celular / Tela cheia". Em tela cheia, lado a lado como 3-4.
- Todos os pinos abrem o mesmo popup com seus dados; o X e um toque fora fecham.
- Publicar exige a rua preenchida (erro em red-ink, 14px). Depois de publicar ou cancelar, volta para a rede. Cards criados pelo usuário têm um botão de remover.
- Em tela cheia, "Novo card" mostra o formulário de 3-3 dentro da coluna da direita.

Aba 4
- Não há caminho para o painel: em 4-1, abaixo de "Imprimir Cartões do Vizinho", um botão secundário "Abrir painel do prédio" que abre /painel em outra aba.
- 4-2 e 4-3 não têm voltar: adicionar no topo um botão de texto "Voltar" no estilo de "Demo: mudar nível".
- 4-2 não mostra a missão escolhida: adicionar um chip com o nome da missão, no estilo de "Rodada 1 de 6".
- 4-3: a observação fica abaixo dos botões. "Tudo bem" salva na hora (com a observação, se houver). "Precisa de algo" com a observação vazia não salva: foca o campo e mostra o erro "Conte do que o vizinho precisa."
- 4-4 só tem o estado offline. Online: título "Registro enviado", selo Online e o texto "O painel do prédio já foi atualizado."
- A missão "Atualizar o mural da portaria" pula 4-2 e registra o apartamento como "Portaria" (como na tabela de 4-6).
- Tocar num pedido pendente abre 4-2 com aquele apartamento já selecionado e a missão "Atender pedido". Um apartamento sai dos pedidos quando recebe um registro "tudo bem".
- Estados vazios: sem pedidos, "Nenhum pedido pendente." em muted; sem registros na fila, o chip "aguardando sincronização" some.
