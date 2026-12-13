# Solar para casas de idosos — plano definitivo

Dec 13, 2026 · @Someone

## Resumo

O Solar passa a falar com o gestor e os cuidadores de uma casa de idosos (ILPI) que vai enfrentar cerca de 10 dias de apagão causado por uma tempestade solar. O app terá 3 abas, e o visual continua o mesmo: cada tela nova reaproveita um layout que já existe em `design/*.dc.html`.

| Aba | Hoje | Depois |
| --- | --- | --- |
| 1. Missão Solar | Só o título no código (o design tem o simulador de 6 rodadas) | Protocolo passo a passo por fase do apagão. Os passos saem dos dados da casa e quem marca um passo como feito marca para toda a equipe |
| 2. Meu Plano → **Plano da Casa** | Só o título no código (o design tem a calculadora de 72 h, o checklist e o cartão de geladeira) | Cadastro da casa, quartos sem nome, cálculo para 10 dias, contatos, Plano de Contingência em A4 e a **Ronda dos quartos** (que vem da aba 4) |
| 3. Bairro | Pronta | Ganha pinos de saúde (hospital/UPA e oxigênio) e novos tipos na rede de ajuda (voluntário, diesel, cilindro de O2, gelo para remédios) |
| 4. Vizinho | Pronta (condomínio, Supabase, fila offline, painel) | **Sai do app.** A lógica dela vira a ronda dos quartos e o painel da casa |

### Decisões tomadas

- **Tema:** continua o apagão solar, agora num cenário de uns 10 dias sem energia.
- **Quem usa:** o gestor monta o plano e os cuidadores usam no dia a dia. Os dois veem tudo, mas só o gestor edita o plano e muda a fase do apagão.
- **Aba 4:** a aba sai, mas a grade, o registro “tudo bem / precisa de algo”, a fila offline e o painel em tela cheia passam para a aba 2, agora com quartos no lugar de apartamentos.
- **Aba 1:** vira um protocolo passo a passo (sem jogo), dividido nas fases Alerta → Primeiras 24 h → Dias 2 a 10 → Volta da energia. Ele se adapta aos dados da casa.
- **Residentes:** aparecem por quarto, sem nome (Quarto 1, 2, 3…). Cada quarto guarda quantos idosos tem e as necessidades de cada um. Isso evita guardar dados pessoais de saúde ligados a um nome.
- **Dados:** ficam no Supabase com fila offline, para gestor e cuidadores verem a mesma casa em aparelhos diferentes.
- **Impressão:** o Plano de Contingência A4 substitui o Cartão de Geladeira.
- **Nomes:** a casa de demonstração é o **Lar Aurora** e a aba 2 se chama **Plano da Casa**. O app continua com o nome Solar.
- **Visual:** nada muda. As telas novas usam os mesmos componentes, cores (tokens) e tamanhos. Onde o CLAUDE.md fala em mockup, vale o mockup de origem indicado em cada tela.

## Regras de negócio

Três regras guiam o app inteiro: quem pode fazer o quê, em que fase o apagão está e quanto a casa precisa para 10 dias.

### Papéis

| Ação | Gestor | Cuidador |
| --- | --- | --- |
| Cadastrar a casa e ver o código dela | Sim | Não |
| Entrar numa casa com o código | Não precisa | Sim |
| Editar quartos, equipe, estrutura e contatos | Sim | Não: só vê |
| Mudar a fase (“A energia caiu” / “A energia voltou” / “Encerrar”) | Sim | Não: só vê a fase |
| Marcar passos do protocolo | Sim | Sim |
| Fazer ronda e registrar “Como foi?” | Sim | Sim |
| Imprimir o Plano de Contingência e abrir o painel | Sim | Sim |

O papel fica salvo no aparelho, junto com a casa. Por ser um protótipo de hackathon, não há login: quem tem o código entra como cuidador.

### Fases do apagão

A casa guarda dois horários no banco: `apagao_inicio` e `apagao_fim`. A fase sai deles:

| Fase | Quando | O que aparece |
| --- | --- | --- |
| Alerta | `apagao_inicio` vazio | Alerta G4 (nível da demo), botão “A energia caiu” para o gestor |
| Primeiras 24 h | Menos de 24 h desde o início | “Apagão — dia 1 de \~10”, botão “A energia voltou” |
| Dias 2 a 10 | 24 h ou mais desde o início, sem fim | “Apagão — dia X de \~10”. Depois do dia 10: “Dia X (passou dos 10 dias previstos)” |
| Volta da energia | `apagao_fim` preenchido | Passos de volta e botão “Encerrar e voltar ao normal”, que limpa os dois horários |

Todos podem ver e marcar passos de qualquer fase pelo seletor de fases. Só a fase atual aparece aberta ao entrar na aba. Os passos marcados como **diários** (fase Dias 2 a 10) só contam como feitos no dia em que foram marcados e voltam a ficar abertos à meia-noite.

### Turnos

Manhã das 6 h às 14 h, tarde das 14 h às 22 h e noite das 22 h às 6 h. A grade de quartos mostra o turno atual: um quarto sem registro no turno fica “Sem ronda neste turno”. Um quarto com “Precisa de algo” continua pendente (como os pedidos da aba 4) até receber um “Tudo bem”, em qualquer turno.

### Cálculo para 10 dias

As entradas são os quartos (idosos e necessidades), a equipe por turno e a estrutura da casa. Nas fórmulas, D = 10 dias. Todos os valores são aproximados e servem só para a demonstração, como o design já avisa.

| Item | Fórmula | Exemplo Lar Aurora |
| --- | --- | --- |
| Água | (idosos × 4 L + pessoas da equipe no dia × 2 L) × D | (24 × 4 + 14 × 2) × 10 = 1.240 L |
| Água a separar em galões | água − litros da caixa d’água (mínimo 0) | 1.240 − 1.000 = 240 L |
| Refeições | (idosos × 5 + pessoas da equipe no dia) × D | (24 × 5 + 14) × 10 = 1.340 |
| Diesel (com gerador) | 4 L/h × 12 h por dia × D, menos o diesel que já tem | 480 − 200 = faltam 280 L |
| Cilindros de oxigênio de 10 L | com gerador: 2 de reserva por idoso com concentrador; sem gerador: 2 por idoso por dia × D | 3 idosos, com gerador = 6 |
| Aspiradores manuais | 1 por idoso que usa aspirador de secreção | 2 |
| Caixas térmicas | arredondar para cima (idosos com remédio na geladeira ÷ 5), mínimo 1 se houver | 4 idosos = 1 caixa + 4 placas de gelo |
| Lanternas | maior turno + arredondar para cima (quartos ÷ 4) | 6 + 3 = 9 |
| Jogos de pilhas | lanternas × 4 | 36 |
| Power banks | maior turno + 2 | 8 |
| Dinheiro | R$ 500 + R$ 30 × idosos | R$ 1.220 |

No Lar Aurora a equipe é de 6 pessoas de manhã, 5 à tarde e 3 à noite (14 no dia).

As velas do design saem: perto de oxigênio e de idosos, elas são risco de incêndio. Avisos que aparecem conforme os dados:

- **Sempre:** “Não use velas: risco de incêndio, principalmente perto de oxigênio.”
- **Oxigênio:** “Concentrador para sem energia. Tenha cilindros cheios e confirme a vazão de cada um com o médico.”
- **Remédio na geladeira:** “Caixa térmica + gelo reutilizável. Confirme com o médico ou farmacêutico como conservar.” (texto do design)
- **CPAP:** com gerador, “Deixe o CPAP na lista de prioridade do gerador à noite.”; sem gerador, “Fale com o médico sobre as noites sem CPAP.”
- **Cama elétrica:** “Antes do corte, deixe as camas na posição baixa e travada.”
- **Acamados:** “Mudança de posição a cada 2 horas, mesmo no escuro.”
- **Cadeirantes:** “Se a casa tem elevador, ele vai parar: deixe quem usa cadeira de rodas no térreo.”
- **Fogão elétrico:** “Priorize alimentos que não precisam cozinhar.” (texto do design)
- **Sem gerador:** “Os aparelhos vitais vão depender de cilindros e baterias. Veja os pontos de energia na aba Bairro.”

## Arquitetura e banco

O código da aba 4 não é apagado de uma vez: primeiro ele é movido para uma pasta nova, `src/casa/`, que as abas 1 e 2 compartilham, e só depois a aba sai. O Supabase passa a ser usado pelas abas 1 e 2. A aba 3 continua só no localStorage.

### Pastas

| Caminho | O que tem | Vem de |
| --- | --- | --- |
| `src/casa/dados.ts` | Tipos `Casa`, `Quarto`, `Necessidades`, rótulos das necessidades, tipos de ronda, `turnoAtual()`, casa de demonstração `LAR_AURORA` | `vizinho/dados.ts` |
| `src/casa/vinculo.ts` | Casa e papel salvos no aparelho, `criarCasa`, `buscarCasa` | `vizinho/vinculo.ts` |
| `src/casa/fila.ts` | Fila offline genérica e as filas `rondas`, `passos` e `casa` | `vizinho/fila.ts` |
| `src/casa/useCasa.ts` | Hook com a casa, as rondas e os passos (servidor + filas + cache, sincroniza a cada 10 s e quando a internet volta) | `vizinho/useRegistros.ts` |
| `src/casa/calculo.ts` | `calcular(casa)`: quantidades e avisos para 10 dias | novo |
| `src/casa/protocolo.ts` | Passos de cada fase, `faseAtual(casa)`, `passosDaCasa(casa, fase)` | novo |
| `src/casa/banco.sql` | Tabelas novas do Supabase | `vizinho/banco.sql` |
| `src/abas/plano/` | Entrar, Plano da Casa, Quartos, Ficha do quarto, Contatos, Plano A4, Ronda e Painel | `Plano.tsx` + telas do Vizinho |
| `src/abas/missao/` | Protocolo por fase | `Missao.tsx` |

### Tipos principais

```ts
type Necessidades = {
  oxigenio: number; aspirador: number; camaEletrica: number; cpap: number
  remedioGeladeira: number; acamado: number; cadeirante: number
}
type Quarto = { numero: string; idosos: number; necessidades: Necessidades }
type Casa = {
  id: string; nome: string; responsavel: string
  quartos: Quarto[]
  equipe: { manha: number; tarde: number; noite: number }
  estrutura: { gerador: boolean; dieselLitros: number; caixaLitros: number; fogao: 'gas' | 'eletrico'; elevador: boolean }
  contatos: { rotulo: string; nome: string; telefone: string }[]
  apagaoInicio: string | null; apagaoFim: string | null; atualizadoEm: string
}
type Vinculo = { casa: Casa; papel: 'gestor' | 'cuidador' }
```

Cada número em `necessidades` vai de 0 até `idosos` do quarto, e cada quarto tem de 1 a 4 idosos.

### Supabase (arquivo `src/casa/banco.sql`)

| Tabela | Colunas | Políticas |
| --- | --- | --- |
| `casas` | `id` text pk (vai no código da casa), `nome`, `responsavel`, `quartos` jsonb, `equipe` jsonb, `estrutura` jsonb, `contatos` jsonb, `apagao_inicio` timestamptz, `apagao_fim` timestamptz, `atualizado_em` timestamptz | select, insert e **update** livres (protótipo) |
| `rondas` | `client_id` uuid pk, `casa_id`, `quarto`, `ronda_id`, `status` (`tudo_bem` / `precisa`), `observacao`, `criado_em` | select e insert livres |
| `passos` | `client_id` uuid pk, `casa_id`, `passo_id`, `feito` bool, `criado_em` | select e insert livres |

As três tabelas entram no `supabase_realtime`. Os passos são um registro de eventos: o estado de um passo é o último evento dele (e, nos passos diários, só os eventos de hoje contam). As tabelas antigas (`condominios`, `pedidos`, `registros`) ficam no banco sem uso, e nada é apagado.

### Offline

- Rondas e passos usam a mesma fila do Vizinho: salvam no aparelho, mostram “aguardando sincronização” e enviam com upsert por `client_id`.
- A casa (o plano) é salva no aparelho a cada mudança e enviada por upsert quando houver internet. Ganha a versão com o `atualizado_em` mais novo.
- Criar a casa e entrar com código precisam de internet (como no Vizinho). Sem Supabase configurado, a casa de demonstração Lar Aurora funciona só no aparelho.

### Casa de demonstração: Lar Aurora

12 quartos com 2 idosos cada (24 idosos), equipe de 6 / 5 / 3 pessoas, gerador com 200 L de diesel, caixa d’água de 1.000 L, fogão a gás, com elevador.

| Quarto | Necessidades |
| --- | --- |
| 2 | 1 oxigênio, 1 acamado |
| 3 | 1 remédio na geladeira |
| 5 | 1 oxigênio, 1 aspirador, 1 cama elétrica, 1 acamado |
| 6 | 1 CPAP |
| 7 | 2 remédio na geladeira, 1 cadeirante |
| 8 | 1 cadeirante |
| 9 | 1 oxigênio, 1 aspirador, 1 cama elétrica, 1 acamado |
| 11 | 1 remédio na geladeira, 1 cama elétrica |
| 12 | 1 cadeirante |

Totais: 3 oxigênio, 2 aspirador, 3 cama elétrica, 1 CPAP, 4 remédio na geladeira, 3 acamados, 3 cadeirantes. Contatos de exemplo: Médico responsável, Fornecedor de oxigênio, Fornecedor de diesel e Distribuidora de energia, com `[NOME]` e `[TELEFONE]` como no design.

## Aba 1 — Missão Solar: protocolo por fase

A aba vira uma tela só: o alerta no topo, as barras de prontidão, o seletor de fases e a lista de passos da casa. O simulador (1-1, 1-2 e 1-3) sai, mas os blocos visuais dele são reaproveitados.

### Tela 1-A — Protocolo (layout)

```text
Solar                                    [Modo celular | Tela cheia]
┌ Painel de alerta (igual 1-1, cor pelo nível/fase) ──────────────┐
│ [G4] Tempestade severa                                          │
│ Risco de apagão nas próximas 6 horas.                           │
│ A previsão é de uns 10 dias sem energia, internet e GPS.        │
│ Siga os passos abaixo antes do corte.                           │
│ [Ver plano da casa]                      Demo: mudar nível      │
└─────────────────────────────────────────────────────────────────┘
(chip, estilo "Rodada 1 de 6")  Lar Aurora · Gestor
Prontidão da casa        (título, estilo "Você está preparado?")
Energia  ████░░ 40%      Água    ██░░░░ 25%
Saúde    █░░░░░ 10%      Equipe  ████░░ 60%
[ Alerta | 24 h | Dias 2 a 10 | Volta ]   (grupo do ViewToggle)
Passos desta fase              3 de 16 feitos   (barra de 2-2)
☐ Pedir 6 cilindros de oxigênio cheios ao fornecedor.
   [Por causa de: 3 idosos com oxigênio]  (tag, estilo "Do simulador")
☑ Encher galões e garrafas: 240 L além da caixa d'água.
   ▸ toque no texto abre "Como fazer" (bloco de 1-2 em sun-soft)
[ A energia caiu ]   (botão principal, só para o gestor)
```

- **Painel de alerta por fase:** na fase Alerta ele mostra o nível da demo (G1–G5, cores do LEIA-ME). Nas fases 24 h e Dias 2 a 10 vira “Apagão — dia 3 de \~10” em orange, com “Sem energia desde 12/12 às 14:05”. Na Volta, fica em green-soft com o título “Energia de volta”.
- **Barras:** são as 4 barras de 1-1 com os rótulos Energia, Água, Saúde e Equipe. Cada barra mostra feitos ÷ total dos passos daquela categoria na fase escolhida, e some se a categoria não tiver passos.
- **Mudar de fase:** o botão do gestor abre um bloco de confirmação no estilo de 1-2 (“Confirmar: a energia caiu agora?” com os botões Confirmar e Cancelar), sem janela do navegador. Os textos são “A energia caiu” na fase Alerta, “A energia voltou” nas fases 24 h e Dias 2 a 10 e “Encerrar e voltar ao normal” na Volta.
- **Sem casa cadastrada:** aparece um card “Cadastre a casa no Plano da Casa para ver os passos da sua casa.” com o botão “Ir para o Plano da Casa”. Abaixo dele, a lista mostra só os passos marcados “sempre”.
- **Offline:** marcar um passo funciona sem internet e entra na fila. O selo de conexão é o mesmo do AppShell.

### Passos de cada fase (`src/casa/protocolo.ts`)

Os textos entre chaves vêm de `calcular(casa)`. A coluna Condição define quando o passo aparece; o passo condicional ganha a tag “Por causa de: …”.

| Fase | Id | Categoria | Condição | Texto |
| --- | --- | --- | --- | --- |
| Alerta | a-equipe | Equipe | sempre | Avisar toda a equipe e deixar o próximo turno de sobreaviso. |
| Alerta | a-familias | Equipe | sempre | Mandar mensagem às famílias dos residentes avisando do plano, antes de a internet cair. |
| Alerta | a-distribuidora | Energia | oxigênio, CPAP ou aspirador > 0 | Ligar para a distribuidora e pedir prioridade: a casa tem {n} idosos que dependem de aparelhos. |
| Alerta | a-gerador | Energia | tem gerador | Abastecer o gerador e testar ligado por 10 minutos. |
| Alerta | a-diesel | Energia | tem gerador e falta diesel | Comprar {faltaDiesel} L de diesel. |
| Alerta | a-ponto-energia | Energia | sem gerador | Achar no mapa do Bairro o ponto de energia mais perto da casa. |
| Alerta | a-agua | Água | sempre | Encher galões e garrafas: {aguaSeparar} L além da caixa d’água. |
| Alerta | a-comida | Água | sempre | Garantir {refeicoes} refeições para 10 dias. |
| Alerta | a-cilindros | Saúde | oxigênio > 0 | Pedir {cilindros} cilindros de oxigênio cheios ao fornecedor. |
| Alerta | a-baterias | Saúde | oxigênio ou aspirador > 0 | Carregar as baterias dos concentradores portáteis e separar {aspiradores} aspiradores manuais. |
| Alerta | a-geladeira | Saúde | remédio na geladeira > 0 | Separar {caixas} caixa(s) térmica(s) e gelo para os remédios de {n} idosos. |
| Alerta | a-camas | Saúde | cama elétrica > 0 | Deixar as {n} camas elétricas na posição baixa e travada. |
| Alerta | a-elevador | Equipe | cadeirante > 0 e tem elevador | Levar os {n} idosos que usam cadeira de rodas para o térreo. |
| Alerta | a-luz | Energia | sempre | Carregar {powerBanks} power banks e separar {lanternas} lanternas com {pilhas} jogos de pilhas. |
| Alerta | a-dinheiro | Equipe | sempre | Sacar R$ {dinheiro} em dinheiro. |
| Alerta | a-imprimir | Equipe | sempre | Imprimir o Plano de Contingência e fixar no posto de enfermagem. |
| 24 h | h-gerador | Energia | tem gerador | Ligar o gerador só no que é prioridade: oxigênio, geladeira de remédios e CPAP à noite. |
| 24 h | h-trocar-o2 | Saúde | oxigênio > 0 e sem gerador | Trocar os concentradores por cilindros e anotar a hora de início de cada um. |
| 24 h | h-ronda | Equipe | sempre | Fazer a primeira ronda nos {quartos} quartos (Plano da Casa › Ronda). |
| 24 h | h-o2 | Saúde | oxigênio > 0 | Conferir o oxigênio dos {n} idosos a cada 2 horas. |
| 24 h | h-posicao | Saúde | acamado > 0 | Mudar de posição os {n} idosos acamados a cada 2 horas. |
| 24 h | h-hidratar | Água | sempre | Oferecer água a cada idoso a cada 2 horas: sem ventilador, o risco de desidratação sobe. |
| 24 h | h-geladeira | Saúde | remédio na geladeira > 0 | Manter a geladeira de remédios fechada e abrir só no horário das doses. |
| 24 h | h-torneiras | Água | sempre | Usar a água só para beber, remédios e higiene. |
| 24 h | h-luz | Energia | sempre | Deixar lanterna ou luz de emergência nos corredores e banheiros: risco de queda à noite. |
| 24 h | h-escala | Equipe | sempre | Montar a escala dos próximos dias com descanso para todos. |
| Dias 2 a 10 | d-ronda (diário) | Equipe | sempre | Fazer a ronda de todos os quartos em cada turno. |
| Dias 2 a 10 | d-diesel (diário) | Energia | tem gerador | Abastecer o gerador (cerca de 48 L por dia) e anotar quanto sobra. |
| Dias 2 a 10 | d-cilindros (diário) | Saúde | oxigênio > 0 | Contar os cilindros cheios. Se não der para 2 dias, pedir na rede de ajuda do Bairro. |
| Dias 2 a 10 | d-gelo (diário) | Saúde | remédio na geladeira > 0 | Repor o gelo das caixas térmicas. |
| Dias 2 a 10 | d-agua (diário) | Água | sempre | Conferir a água que sobra. Se não der para 3 dias, pedir na rede de ajuda. |
| Dias 2 a 10 | d-quadro (diário) | Equipe | sempre | Atualizar o quadro do posto de enfermagem. |
| Dias 2 a 10 | d-equipe (diário) | Equipe | sempre | Conferir se a equipe está descansando e se alimentando. |
| Dias 2 a 10 | d-voluntarios | Equipe | sempre | Pedir voluntários para a casa na rede de ajuda do Bairro. |
| Volta | v-esperar | Energia | tem gerador | Esperar 30 minutos de energia estável antes de desligar o gerador. |
| Volta | v-religar | Energia | oxigênio, CPAP ou cama elétrica > 0 | Religar os aparelhos um de cada vez, começando pelos concentradores de oxigênio. |
| Volta | v-remedios | Saúde | remédio na geladeira > 0 | Separar os remédios que ficaram fora da temperatura para o farmacêutico avaliar. |
| Volta | v-ronda | Equipe | sempre | Fazer uma ronda final em todos os quartos. |
| Volta | v-familias | Equipe | sempre | Avisar as famílias que a energia voltou. |
| Volta | v-repor | Água | sempre | Repor o que foi usado: água, comida, diesel, pilhas e cilindros. |
| Volta | v-anotar | Equipe | sempre | Anotar o que faltou e atualizar o Plano da Casa. |

Cada passo também tem um “Como fazer” de 1 a 2 frases, escrito no `protocolo.ts`. Os passos de oxigênio, CPAP e remédios terminam com “Confirme com o médico responsável.”

## Aba 2 — Plano da Casa: plano, quartos e ronda

A aba tem uma tela de entrada e, depois dela, um seletor “Plano | Ronda” no topo, no mesmo estilo do seletor “Mapa | Rede de ajuda” do Bairro. O gestor abre em Plano e o cuidador abre em Ronda. As telas usam a coluna de 390 px do Vizinho, inclusive em tela cheia.

| Tela | Layout de origem | Quem vê |
| --- | --- | --- |
| 2-0 Entrar | Cadastro do Vizinho | Todos, até escolher a casa |
| 2-1 Plano da Casa | 2-1 calculadora + 2-2 contatos | Gestor edita, cuidador só lê |
| 2-2 Quartos | Grade de 4-2 / EscolherApto | Gestor edita, cuidador só lê |
| 2-3 Ficha do quarto | Steppers de 2-1 + aviso de 3-3 | Gestor |
| 2-4 Plano de Contingência A4 | 2-3 cartão de geladeira | Todos |
| 2-5 Ronda | 4-1 início do Vizinho | Todos |
| 2-6 Escolher quarto | 4-2 sem o QR | Todos |
| 2-7 Como foi? | 4-3 | Todos |
| 2-8 Ronda salva | 4-4 | Todos |
| /painel Painel da casa | 4-6 | Todos (tela cheia) |

### 2-0 Entrar

```text
Sua casa                                   (h1 do Cadastro)
┌ Sou gestor: cadastrar a casa ─────────────┐
│ Nome da casa      [Ex.: Lar Bem Viver   ] │
│ Responsável       [Ex.: Ana, gestora    ] │
│ Número de quartos [Ex.: 12              ] │
│ [ Criar casa ]                            │
└───────────────────────────────────────────┘
┌ Sou cuidador: entrar com o código ────────┐
│ Código da casa [Ex.: lar-bem-viver-k3f9 ] │
│ [ Entrar ]                                │
└───────────────────────────────────────────┘
Usar a casa de demonstração (Lar Aurora)  (botão secundário)
```

A casa nova nasce com N quartos de 1 idoso e sem necessidades, equipe 0/0/0 e os contatos vazios. Ela já abre na Ficha do quarto 1 e o gestor preenche um quarto de cada vez. Os erros seguem o Cadastro, em red-ink 14 px: “Dê um nome para a casa.”, “Informe de 1 a 60 quartos.” e “Não achamos uma casa com esse código.”

### 2-1 Plano da Casa

```text
[ Plano | Ronda ]
Lar Aurora                                         (h1)
Código da casa: lar-aurora-k3f9  [Copiar]          (chip, só gestor)
┌ Quartos ──────────────────────────────────────────┐
│ 12 quartos · 24 idosos                            │
│ (chips) 3 oxigênio · 2 aspirador · 3 cama elétrica│
│ 1 CPAP · 4 remédio na geladeira · 3 acamados ·    │
│ 3 cadeirantes                                     │
│ [ Editar quartos ]   (cuidador: Ver quartos)      │
└───────────────────────────────────────────────────┘
Equipe por turno     Manhã [-] 6 [+]  Tarde [-] 5 [+]  Noite [-] 3 [+]
Estrutura            Tem gerador (switch)   Diesel que já tem [200] L
                     Caixa d'água [1000] L  Fogão [elétrico | a gás]
                     Tem elevador (switch)
A casa precisa de, para 10 dias   (card de resultado de 2-1)
  1.240 L de água · 240 L a separar em galões
  1.340 refeições · 280 L de diesel a comprar
  6 cilindros de oxigênio · 2 aspiradores manuais
  1 caixa térmica + 4 placas de gelo
  9 lanternas e 36 jogos de pilhas · 8 power banks · R$ 1.220
Avisos                            (notas de 2-1)
Contatos da casa                  (linhas de 2-2, tocar abre nome + telefone)
  Médico responsável · Fornecedor de oxigênio
  Fornecedor de diesel · Distribuidora de energia
[ Gerar Plano de Contingência ]   (botão principal)
Trocar de casa                    (botão de texto, como “Demo: mudar nível”)
```

Cada mudança salva a casa no aparelho e entra na fila da casa. Os itens do resultado que dão zero não aparecem.

### 2-2 Quartos e 2-3 Ficha do quarto

```text
← Voltar                                    ┃ ← Voltar
Quartos do Lar Aurora                       ┃ Quarto 5
┌──────┐┌──────┐┌──────┐                    ┃ Idosos no quarto     [-] 2 [+]
│  1   ││  2   ││  3   │                    ┃ Usa oxigênio         [-] 1 [+]
│      ││ O2   ││Geladeira                  ┃ Aspirador de secreção[-] 1 [+]
│      ││Acamado│      │                    ┃ Cama elétrica        [-] 1 [+]
└──────┘└──────┘└──────┘  …                 ┃ CPAP                 [-] 0 [+]
[ + Adicionar quarto ]  Remover o último    ┃ Remédio na geladeira [-] 0 [+]
                                            ┃ Acamado              [-] 1 [+]
                                            ┃ Cadeirante           [-] 0 [+]
                                            ┃ Por segurança, não informe nomes.
                                            ┃ Só quantidades.  (aviso de 3-3)
                                            ┃ [ Salvar ]  [ Cancelar ]
```

As tags dentro de cada quarto usam o estilo da tag “Mora sozinho” da grade do Vizinho. Nenhum stepper de necessidade passa do número de idosos do quarto, e diminuir os idosos corta as necessidades para o novo máximo.

### 2-4 Plano de Contingência A4

Segue o layout de 2-3 e a mesma impressão (`impressao.css`). O título é “Solar — Plano de contingência para apagão de 10 dias” e o subtítulo, “Lar Aurora · 24 idosos em 12 quartos · equipe 6 / 5 / 3 · Data: \[DATA\]”. Os blocos vêm nesta ordem:

1. Quantidades calculadas (a mesma tabela Item | Quantidade, sem velas).
2. Prioridade do gerador: oxigênio → geladeira de remédios → CPAP à noite → luz de emergência. Sem gerador, entra o aviso correspondente.
3. Quartos com cuidado especial (tabela Quarto | Necessidades | Cuidado). Exemplo: “5 | oxigênio, aspirador, acamado | conferir O2 e mudar de posição a cada 2 h”.
4. Avisos.
5. Contatos públicos (SAMU 192, Bombeiros 193, Defesa Civil 199, Polícia 190) e os contatos da casa.
6. Protocolo por fase em checklist para marcar à mão, só com os títulos dos passos.
7. O rodapé “Valores aproximados para fins de demonstração. Fixe no posto de enfermagem.”

### Ronda (2-5 a 2-8)

```text
[ Plano | Ronda ]
Lar Aurora          [Offline]        (cabeçalho de 4-1)
(chip) Turno da tarde · 14h às 22h   1 ronda aguardando sincronização
┌ 27 rondas hoje ───────────────────┐  (card sun-soft de 4-1)
│ Cuidado de toda a casa, sem ranking.│
└───────────────────────────────────┘
Precisa de algo                      (Pedidos pendentes de 4-1)
  Quarto 5 — cilindro no fim
Rondas                               (Missões de 4-1)
  Ronda de rotina        7 de 12 quartos sem ronda neste turno
  Mudar de posição       3 acamados
  Oferecer água
  Conferir oxigênio      3 idosos
  Dar remédio da geladeira
  Atualizar o quadro do posto
[ Imprimir Plano de Contingência ]   [ Abrir painel da casa ]
```

| Ronda | Id | Quartos que podem ser escolhidos | Aparece quando |
| --- | --- | --- | --- |
| Ronda de rotina | rotina | todos | sempre |
| Mudar de posição | posicao | com acamado | acamado > 0 |
| Oferecer água | agua | todos | sempre |
| Conferir oxigênio | oxigenio | com oxigênio | oxigênio > 0 |
| Dar remédio da geladeira | remedio | com remédio na geladeira | remédio na geladeira > 0 |
| Atualizar o quadro do posto | quadro | nenhum: registra “Posto” e pula 2-6 (como o mural da portaria) | sempre |
| Atender pedido | atender | o quarto do pedido já vem selecionado | ao tocar num “Precisa de algo” |

- **2-6 Escolher quarto:** é a tela 4-2 sem o QR e sem “Simular leitura”. Tem Voltar, o chip com o nome da ronda e o título “Escolha o quarto”. Os quartos que não servem para a ronda ficam em cell-none e desativados.
- **2-7 Como foi?:** o título é “Quarto 5 · Mudar de posição”. O placeholder passa a ser “Ex.: o cilindro está no fim.” e o erro, “Conte do que o quarto precisa.” As regras de “Tudo bem” e “Precisa de algo” são as mesmas do LEIA-ME.
- **2-8 Ronda salva:** offline, “Ronda registrada” com o selo Offline; online, “Ronda enviada” com o texto “O painel da casa já foi atualizado.”
- **Ícones:** a rotina usa o da visita, a água usa o de água e o quadro usa o do mural do Vizinho. Oxigênio, remédio e mudança de posição ganham ícones novos no mesmo estilo (viewBox 24, traço 2, pontas arredondadas).

### /painel — Painel da casa

É o layout de 4-6 com o título “Painel do Lar Aurora”. O número grande mostra as “rondas hoje”, ao lado de um chip “Apagão — dia 3 de \~10” (ou “Antes do apagão”). A grade “Quartos neste turno” tem a legenda Ronda feita, tudo bem / Precisa de algo / Sem ronda neste turno, mais as tags O2 e Acamado. A tabela “Últimos registros” tem as colunas Quarto | Ronda | Status | Horário. Ela atualiza em tempo real pelo Supabase, como hoje.

## Aba 3 — Bairro: novos pinos e tipos de ajuda

A aba continua igual e só no localStorage. Ela ganha dois tipos de pino, um ponto de diesel e quatro tipos de ajuda. O resto (popup, filtros, formulário, remover card, lado a lado em tela cheia) fica como está.

### Pinos (`pontos.ts`, `Mapa.tsx`, `Bairro.tsx`)

| Tipo | Rótulo do filtro | Borda / ícone | Ícone (traço) | Pontos novos |
| --- | --- | --- | --- | --- |
| `hospital` | Hospital | #A3261C / #A3261C (red-ink) | cruz: `M12 5v14M5 12h14` | UPA 24h e Hospital, com gerador e atendimento de emergência |
| `oxigenio` | Oxigênio | #685F57 / #2B2724 (muted / ink) | cilindro: `M9 7h6v13H9zM10 7V4h4v3` | Distribuidora de oxigênio: recarga de cilindros, com fila e prioridade para casas de idosos |
| `energia` (já existe) | Energia | igual | igual | Posto com diesel: vende diesel em galão para gerador, só em dinheiro |

Os filtros ficam Todos, Energia, Água, Farmácia, Hospital, Oxigênio e Abrigo. Se não couberem numa linha de 390 px, a linha rola na horizontal, sem quebrar. As posições x/y dos pontos novos são medidas com `?calibrar=1`, em lugares reais da imagem `public/mapa-bairro.png` e nas ruas que já existem.

### Rede de ajuda (`ajudas.ts`, `Rede.tsx`)

| Tipo novo | Id | Exemplo inicial |
| --- | --- | --- |
| Voluntário para a casa | `voluntario` | Preciso de ajuda · Rua São Roque |
| Diesel para gerador | `diesel` | Posso ajudar · Rua Cordélia |
| Cilindro de oxigênio | `oxigenio` | Preciso de ajuda · Rua José Antônio Fontes |
| Gelo para remédios | `gelo` | Posso ajudar · Rua João Machado e Silva |

Os ícones novos seguem o estilo dos ícones da Rede. Os exemplos entram com ids novos (`exemplo-6` a `exemplo-9`), e o código que já atualiza as ruas dos exemplos tem que acrescentar os exemplos que faltam a quem já tem `solar:ajudas` salvo. O aviso de privacidade de 3-3 continua igual.

## Passo a passo para duas pessoas

O trabalho fica dividido em 3 fases e 4 branches, para nenhum dos dois mexer no mesmo arquivo ao mesmo tempo. A **Pessoa A** fica com a base, o Plano da Casa e a Ronda. A **Pessoa B** fica com o Bairro, a Missão Solar e o Painel. Os números são os prompts da próxima seção.

| Fase | Pessoa A | Pessoa B | Quem espera quem |
| --- | --- | --- | --- |
| 0 | Sobe o plano no `main` | Puxa o `main` | B espera A (2 min) |
| 1 | Branch `base-casa`: prompts 0, 1, 2 e 3 | Branch `bairro-idosos`: prompt 11 | Ninguém: arquivos diferentes |
| 2 | Branch `plano-casa`: prompts 4, 5, 6 e 7 | Branch `missao-painel`: prompts 10 e 8 | Os dois só começam depois que `base-casa` entra no `main` |
| 3 | Branch `tirar-vizinho`: prompt 9, depois o prompt 12 | Testa o roteiro de demo junto | A espera as duas branches da fase 2 entrarem no `main` |

### Fase 0 — os dois

**Pessoa A:** exporte este doc em Markdown, salve em `docs/plano-idosos.md` e suba direto no `main`.

```bash
git checkout main && git pull
git add docs/plano-idosos.md && git commit -m "docs: plano para casas de idosos"
git push
```

**Pessoa B:** `git checkout main && git pull`.

### Fase 1 — ao mesmo tempo

**Pessoa A — base (`base-casa`)**

1. `git checkout -b base-casa`
2. Cole o **Prompt 0**. Para ver: o `CLAUDE.md` e o `design/LEIA-ME.md` mudaram, e o código não.
3. Cole o **Prompt 1**. Abra o Supabase, vá em SQL Editor, cole o conteúdo de `src/casa/banco.sql` e clique em Run. Para ver: no Table Editor aparecem `casas`, `rondas` e `passos`, com o Lar Aurora em `casas`.
4. Cole o **Prompt 2** e depois o **Prompt 3**. Para ver: `npm run build` passa, e o app continua igual (ainda não tem tela nova).
5. Suba e junte no `main` logo, porque a Pessoa B depende disso:

```bash
git add . && git commit -m "base da casa: banco, fila, calculo e protocolo"
git push -u origin base-casa
# abra o PR no GitHub e faça o merge, ou:
git checkout main && git pull && git merge base-casa && git push
```

6. Avise a Pessoa B: "base no main".

**Pessoa B — Bairro (`bairro-idosos`)**

1. `git checkout -b bairro-idosos`
2. Cole o **Prompt 11**.
3. Para ver: `npm run dev`, aba Bairro. Os 7 filtros aparecem; o filtro Hospital mostra os pinos vermelhos e o popup abre; na Rede de ajuda aparecem os 4 cards novos; num card novo, "Cilindro de oxigênio" aparece nos tipos.
4. Suba e junte no `main` (não depende da Pessoa A):

```bash
git add . && git commit -m "bairro: pinos de saude e novas ajudas"
git push -u origin bairro-idosos
git checkout main && git pull && git merge bairro-idosos && git push
```

### Fase 2 — ao mesmo tempo, depois que `base-casa` estiver no `main`

**Pessoa A — Plano da Casa e Ronda (`plano-casa`)**

1. `git checkout main && git pull && git checkout -b plano-casa`
2. **Prompt 4.** Para ver: na aba Plano da Casa, "Usar a casa de demonstração" mostra 24 idosos, 12 quartos e "1.240 L de água". Mudar a equipe muda os números.
3. **Prompt 5.** Para ver: em "Editar quartos", o Quarto 5 tem as tags O2 e Acamado. Aumentar "Usa oxigênio" no Quarto 1 muda o card de totais.
4. **Prompt 6.** Para ver: "Gerar Plano de Contingência" abre a prévia de impressão A4 sem velas.
5. **Prompt 7.** Para ver: em Ronda, faça "Mudar de posição" → Quarto 5 → "Precisa de algo". O quarto aparece em "Precisa de algo". Faça de novo com o DevTools em Offline e veja o chip "aguardando sincronização" sumir quando voltar o Online.
6. Suba e junte:

```bash
git add . && git commit -m "plano da casa, quartos, A4 e ronda"
git push -u origin plano-casa
git checkout main && git pull && git merge plano-casa && git push
```

**Pessoa B — Missão Solar e Painel (`missao-painel`)**

1. `git checkout main && git pull && git checkout -b missao-painel`
2. **Prompt 10.** Para ver: sem casa, a aba mostra o card "Cadastre a casa…". Para testar com casa antes de o Plano da Casa ficar pronto, abra `http://localhost:5173/?aba=missao&demo=1`: o app entra no Lar Aurora como gestor. Aparecem os passos com a tag "Por causa de: 3 idosos com oxigênio"; "A energia caiu" → Confirmar muda para "Apagão — dia 1 de \~10".
3. **Prompt 8.** Para ver: abra `/painel`. Aparece "Painel do Lar Aurora" com os 12 quartos. Para ver a grade mudando sem a Ronda pronta, insira uma linha em `rondas` pelo Table Editor do Supabase (`casa_id` lar-aurora, `quarto` 5, `ronda_id` rotina, `status` precisa).
4. Antes de juntar, traga o que a Pessoa A já juntou e resolva conflitos (se houver, é só em `src/App.tsx`: mantenha as duas mudanças):

```bash
git add . && git commit -m "missao solar por fase e painel da casa"
git pull origin main
git push -u origin missao-painel
git checkout main && git pull && git merge missao-painel && git push
```

### Fase 3 — fechamento

**Pessoa A (`tirar-vizinho`)**

1. `git checkout main && git pull && git checkout -b tirar-vizinho`
2. **Prompt 9.** Para ver: a barra tem 3 abas, `?aba=vizinho` cai no Plano da Casa e a pasta `src/abas/vizinho` sumiu.
3. **Prompt 12.** O Claude Code passa o checklist de testes e corrige o que falhar.
4. Junte no `main`.

**Os dois juntos:** façam o roteiro de demo da última seção, um no computador (gestor) e outro no celular (cuidador).

### Regras para não dar conflito

- Arquivos da **Pessoa A**: `src/casa/*`, `src/abas/plano/*` (menos `Painel.tsx`), `src/components/TabBar.tsx`, `src/lib/abas.ts`, `CLAUDE.md`, `design/LEIA-ME.md`.
- Arquivos da **Pessoa B**: `src/abas/bairro/*`, `src/abas/missao/*` e `src/abas/plano/Painel.tsx`.
- `src/App.tsx`: só a Pessoa B mexe na fase 2 (rota `/painel`), e só a Pessoa A na fase 3.
- Se o Claude Code de uma pessoa quiser mudar um arquivo da outra, pare e combinem antes.
- Na fase 2, se a Pessoa B precisar de algo novo em `src/casa`, peça para a Pessoa A fazer e juntar no `main`.

## Prompts para o Claude Code, em ordem

São 13 prompts, para colar um de cada vez no Claude Code, dentro da pasta `solar`. Faça um commit depois de cada um que funcionar. Antes do primeiro, exporte este doc em Markdown e salve como `docs/plano-idosos.md`: os prompts citam as seções dele pelo título.

### Prompt 0 — Regras do projeto

```text
Vamos repaginar o Solar para casas de idosos (ILPI). O plano completo está em docs/plano-idosos.md: leia tudo antes de começar.

Nesta etapa, mude só documentação:
1. CLAUDE.md: o app passa a ter 3 abas (Missão Solar, Plano da Casa, Bairro) e fala com o gestor e os cuidadores de uma casa de idosos num apagão solar de ~10 dias. As abas 1 e 2 usam o Supabase com fila offline, pelo código em src/casa/. A aba 3 continua só no localStorage. Acrescente a regra: "Telas novas reaproveitam os layouts dos mockups indicados em docs/plano-idosos.md; nenhum estilo novo". Acrescente também: "Nunca guardar nome de residente: quartos são identificados só por número".
2. design/LEIA-ME.md: no topo, uma nota dizendo que as telas 1-2, 1-3, 2-2 (checklist), 4-2 (QR) e a aba Vizinho deixaram de existir como telas e servem só de referência de layout, com o mapa telas antigas → telas novas da tabela da seção "Aba 2" do plano.

Não mude código nesta etapa.
```

### Prompt 1 — Banco de dados

```text
Leia docs/plano-idosos.md, seção "Arquitetura e banco".

Crie src/casa/banco.sql, no mesmo estilo de src/abas/vizinho/banco.sql (pode rodar de novo sem apagar nada):
- tabela casas (id text pk, nome, responsavel, quartos jsonb, equipe jsonb, estrutura jsonb, contatos jsonb, apagao_inicio timestamptz null, apagao_fim timestamptz null, atualizado_em timestamptz default now(), criado_em);
- tabela rondas (client_id uuid pk, casa_id references casas, quarto text, ronda_id text, status text check in ('tudo_bem','precisa'), observacao text default '', criado_em timestamptz);
- tabela passos (client_id uuid pk, casa_id references casas, passo_id text, feito boolean, criado_em timestamptz);
- RLS com select e insert livres nas três e update livre só em casas (protótipo, deixe um comentário dizendo isso);
- as três no supabase_realtime;
- insert do Lar Aurora (id 'lar-aurora') com os dados da seção "Casa de demonstração: Lar Aurora", on conflict do nothing.
Não mexa nas tabelas antigas. No fim, me diga em 3 linhas como rodar o arquivo no SQL Editor do Supabase.
```

### Prompt 2 — Base compartilhada `src/casa`

```text
Leia docs/plano-idosos.md, seções "Regras de negócio" e "Arquitetura e banco".

Crie a pasta src/casa a partir do código da aba Vizinho, sem apagar nem mudar src/abas/vizinho ainda:
- dados.ts: tipos Necessidades, Quarto, Casa e Vinculo exatamente como no plano; NECESSIDADES (ordem e rótulos: Usa oxigênio, Aspirador de secreção, Cama elétrica, CPAP, Remédio na geladeira, Acamado, Cadeirante, e rótulos curtos para tags: O2, Aspirador, Cama, CPAP, Geladeira, Acamado, Cadeirante); totais(casa); LAR_AURORA; rotuloQuarto(numero) que devolve "Quarto 5" ou "Posto"; POSTO = 'Posto'; RONDAS (tabela de rondas do plano, com id, título, filtro de quartos e condição); turnoAtual(data) e inicioDoTurno(data), com manhã 6–14, tarde 14–22 e noite 22–6 (a noite cruza a meia-noite).
- vinculo.ts: Vinculo { casa, papel: 'gestor' | 'cuidador' } salvo com src/lib/storage.ts (chave 'casa-vinculo'); criarCasa({nome, responsavel, numQuartos}) e buscarCasa(codigo) no Supabase, com as mesmas mensagens de erro e timeout do vinculo.ts do Vizinho; o id é gerado igual (slug + sufixo). Atalho de teste: se a URL tiver ?demo=1 e não houver vínculo, grave LAR_AURORA como gestor.
- fila.ts: copie a fila genérica do Vizinho (criarFila, novoClientId, EVENTO_FILA = 'solar:fila-casa') e crie as filas 'rondas' e 'passos'. Crie também salvarCasaLocal(casa) e enviarCasa(), que fazem upsert em casas só se o atualizado_em local for mais novo que o do servidor.
- useCasa.ts: adapte useVizinho. Ele deve devolver a casa (local + servidor, ganha o atualizado_em mais novo), rondas, passos, qtdPendentes, qtdRondasHoje, pendentes (último registro do quarto = precisa), statusDoQuarto(numero) no turno atual, e as funções salvarCasa(casa), registrarRonda(...), marcarPasso(passoId, feito) e mudarFase('caiu' | 'voltou' | 'encerrar'). Sincroniza a cada 10 s, quando a internet volta e por realtime. Sem Supabase, tudo funciona só no aparelho.
Não crie telas nesta etapa. Rode npm run build e npm run lint e corrija os erros.
```

### Prompt 3 — Cálculo e protocolo

```text
Leia docs/plano-idosos.md, seções "Cálculo para 10 dias" e "Passos de cada fase".

1. Crie src/casa/calculo.ts com calcular(casa), que devolve as quantidades da tabela (água, água a separar, refeições, diesel total e a comprar, cilindros, aspiradores, caixas térmicas e placas de gelo, lanternas, pilhas, power banks, dinheiro) e a lista de avisos, cada um com a condição do plano. Use as constantes do plano em nomes claros no topo do arquivo (D = 10, 4 L por idoso por dia etc.). Sem velas.
2. Crie src/casa/protocolo.ts com:
   - type Fase = 'alerta' | '24h' | 'dias' | 'volta' e faseAtual(casa, agora) e diaDoApagao(casa, agora), pelas regras de "Fases do apagão";
   - PASSOS: todos os passos da tabela do plano, com id, fase, categoria ('energia' | 'agua' | 'saude' | 'equipe'), diario, condicao(casa, calculo), texto(calculo, totais), porCausaDe(totais) (texto da tag, ou null quando o passo for "sempre") e comoFazer (1 a 2 frases suas, em português simples; os de oxigênio, CPAP e remédios terminam com "Confirme com o médico responsável.");
   - passosDaCasa(casa | null, fase): sem casa, só os passos "sempre";
   - estadoDosPassos(eventos, agora): o último evento de cada passo; nos diários, só contam eventos de hoje.
Confira com o Lar Aurora que calcular() dá os números da coluna "Exemplo Lar Aurora" do plano. Rode build e lint.
```

### Prompt 4 — Aba 2: entrar e Plano da Casa

```text
Leia docs/plano-idosos.md, seção "Aba 2", telas 2-0 e 2-1, e reveja design/2-1-calculadora.dc.html, design/2-2-checklist.dc.html (só a parte de contatos) e src/abas/vizinho/Cadastro.tsx.

1. Troque o conteúdo de src/abas/plano/Plano.tsx por um roteador: sem vínculo mostra Entrar (2-0); com vínculo mostra o seletor "Plano | Ronda" (mesmo componente/estilo do seletor do Bairro) e a tela escolhida. O gestor abre em Plano e o cuidador em Ronda. Por enquanto a Ronda mostra só o título "Ronda". Use a mesma Coluna de 390 px do Vizinho.
2. Entrar.tsx: baseado em Cadastro.tsx, com os campos, textos e erros do plano. "Usar a casa de demonstração" grava LAR_AURORA como gestor (e tenta buscá-la no Supabase se houver internet).
3. PlanoCasa.tsx (2-1): card Quartos com os totais em chips; Equipe por turno com os steppers de 2-1; Estrutura com o interruptor (cor switch), os campos de litros no estilo dos campos de 3-3 e o toggle de fogão de 2-1; o card "A casa precisa de, para 10 dias" com calcular(); Avisos no estilo das notas de 2-1; o código da casa com Copiar (só gestor); "Trocar de casa" como botão de texto. Para o cuidador os controles ficam só leitura (mostre o valor no lugar do stepper).
O botão "Editar quartos" e os contatos podem só aparecer nesta etapa; eles ganham ação nos prompts 5 e 6.
Toda mudança chama salvarCasa(). Mude o rótulo da aba 2 no TabBar para "Plano da Casa" (autorizado). Rode build e lint.
```

### Prompt 5 — Quartos e Ficha do quarto

```text
Leia docs/plano-idosos.md, telas 2-2 e 2-3, e reveja a grade de src/abas/vizinho/Leitura.tsx e Cadastro.tsx (EscolherApto) e os steppers de design/2-1-calculadora.dc.html.

Crie Quartos.tsx e FichaQuarto.tsx em src/abas/plano:
- Quartos: Voltar, título "Quartos do <nome>", grade de quartos com as tags curtas das necessidades no estilo da tag "Mora sozinho"; para o gestor, "+ Adicionar quarto" (botão secundário) e "Remover o último" (texto; só remove se tiver mais de 1 quarto). Tocar num quarto abre a Ficha (gestor) ou só mostra a ficha sem edição (cuidador).
- Ficha: steppers "Idosos no quarto" (1 a 4) e um por necessidade (0 até o número de idosos; ao diminuir os idosos, corte as necessidades); aviso "Por segurança, não informe nomes. Só quantidades." no estilo do aviso de 3-3; Salvar e Cancelar. Salvar volta para Quartos.
- Depois de criar uma casa em Entrar, abra direto a Ficha do Quarto 1.
Ligue o botão "Editar quartos"/"Ver quartos" do PlanoCasa. Rode build e lint.
```

### Prompt 6 — Contatos e Plano de Contingência A4

```text
Leia docs/plano-idosos.md, telas 2-1 (contatos) e 2-4, e reveja design/2-2-checklist.dc.html (contatos), design/2-3-cartao-geladeira.dc.html e src/abas/vizinho/impressao.css.

1. Contatos da casa no PlanoCasa: as 4 linhas do plano, com o comportamento do LEIA-ME (tocar abre nome e telefone no estilo dos campos de 3-3 e um botão Salvar). Só o gestor edita.
2. PlanoA4.tsx: o Plano de Contingência, convertido exatamente do layout de 2-3, com os 7 blocos na ordem do plano. Use calcular(), os quartos com necessidade > 0 e os passos de protocolo.ts (só os títulos, por fase, com caixinha para marcar à mão). Copie impressao.css para src/abas/plano.
3. "Gerar Plano de Contingência" abre a A4 e chama window.print(), como os Cartões do Vizinho fazem hoje; a A4 tem um Voltar que não sai na impressão.
Rode build e lint.
```

### Prompt 7 — Ronda

```text
Leia docs/plano-idosos.md, seção "Ronda (2-5 a 2-8)", e reveja src/abas/vizinho/Vizinho.tsx, Inicio.tsx, Leitura.tsx, ComoFoi.tsx e Salvo.tsx.

Crie src/abas/plano/ronda/ com Ronda.tsx (o roteador de telas, como Vizinho.tsx), RondaInicio.tsx (4-1), EscolherQuarto.tsx (4-2 sem QR e sem "Simular leitura"), ComoFoi.tsx (4-3) e Salvo.tsx (4-4), adaptando o código do Vizinho e usando useCasa():
- chip do turno atual; contador "rondas hoje"; "Precisa de algo" com os pendentes (tocar abre 2-6 com o quarto selecionado e a ronda "Atender pedido");
- a lista de rondas da tabela do plano, só as que aparecem para esta casa, com a linha de apoio (ex.: "7 de 12 quartos sem ronda neste turno", "3 acamados");
- "Atualizar o quadro do posto" pula 2-6 e registra o quarto "Posto";
- em 2-6, quartos que não servem para a ronda ficam em cell-none e desativados;
- textos de 2-7 e 2-8 do plano; as regras de Tudo bem e Precisa de algo são as do LEIA-ME;
- os botões "Imprimir Plano de Contingência" (abre a A4) e "Abrir painel da casa" (abre /painel em outra aba);
- os ícones de oxigênio, remédio e mudança de posição são novos, no estilo dos ícones do Vizinho (viewBox 24, traço 2, pontas arredondadas).
Ligue a Ronda no seletor do Plano.tsx. Teste offline (DevTools > Network > Offline): registrar, ver o chip "aguardando sincronização", voltar online e ver sumir. Rode build e lint.
```

### Prompt 8 — Painel da casa

```text
Leia docs/plano-idosos.md, seção "/painel — Painel da casa", e reveja src/abas/vizinho/Painel.tsx e design/4-6-painel.dc.html.

Crie src/abas/plano/Painel.tsx adaptando o Painel do Vizinho para a casa do vínculo: o título "Painel do <nome>", o número de rondas hoje, o chip da fase ("Apagão — dia X de ~10" ou "Antes do apagão"), a grade "Quartos neste turno" com a legenda e as tags do plano e a tabela "Últimos registros" (Quarto | Ronda | Status | Horário), em tempo real. Sem vínculo, mostre "Escolha uma casa no Plano da Casa." com um botão para /?aba=plano.
Em App.tsx, aponte a rota /painel para este Painel com aba="plano" (autorizado). Rode build e lint.
```

### Prompt 9 — Remover a aba Vizinho

```text
A aba Vizinho sai do app. Antes de apagar, confirme com grep que nada fora de src/abas/vizinho importa arquivos de lá (só App.tsx pode importar; troque o que faltar pelo equivalente em src/casa ou src/abas/plano).

Mudanças autorizadas em arquivos compartilhados:
- src/lib/abas.ts: ABAS = ['missao', 'plano', 'bairro']. Quem abrir ?aba=vizinho vai para 'plano'.
- src/components/TabBar.tsx: 3 itens (Missão Solar, Plano da Casa, Bairro), grid-cols-3 no celular. Mantenha os mesmos estilos.
- src/App.tsx: tire Vizinho de PAGINAS.
- src/components/icones.tsx: apague IconePredio se ninguém mais usar.
Depois apague a pasta src/abas/vizinho. Não apague os arquivos design/4-*.dc.html (servem de referência de layout). Rode build e lint e abra as 3 abas para conferir.
```

### Prompt 10 — Aba 1: protocolo por fase

```text
Leia docs/plano-idosos.md, seção "Aba 1", e reveja design/1-1-alerta.dc.html, design/1-2-dilema-erro.dc.html (só o bloco de retorno) e design/2-2-checklist.dc.html (lista e barra de progresso).

Implemente src/abas/missao (Missao.tsx e os componentes que precisar) como a tela 1-A do plano:
- painel de alerta convertido exatamente de 1-1, com "Demo: mudar nível" (G1–G5 com as cores do LEIA-ME) na fase Alerta e as variações de texto e cor das outras fases;
- chip "<casa> · Gestor/Cuidador" no estilo de "Rodada 1 de 6";
- "Prontidão da casa" com as 4 barras de 1-1 renomeadas para Energia, Água, Saúde e Equipe, calculadas pela fase escolhida;
- seletor de fases no estilo do grupo do ViewToggle, abrindo na fase atual;
- lista de passos com o checkbox e a barra de progresso de 2-2, a tag "Por causa de: …" no estilo da etiqueta "Do simulador" e, ao tocar no texto, o "Como fazer" no bloco de retorno de 1-2 em sun-soft;
- botão principal de fase só para o gestor, com a confirmação em bloco (sem window.confirm), chamando mudarFase();
- sem casa: o card e o botão "Ir para o Plano da Casa" do plano;
- "Ver plano da casa" leva a /?aba=plano.
Marcar ou desmarcar um passo chama marcarPasso() e funciona offline. Rode build e lint.
```

### Prompt 11 — Aba 3: Bairro

```text
Leia docs/plano-idosos.md, seção "Aba 3".

1. Em src/abas/bairro/pontos.ts e Mapa.tsx, crie os tipos 'hospital' e 'oxigenio' com as cores e traços do plano e os pontos novos (UPA 24h, Hospital, Distribuidora de oxigênio e Posto com diesel no tipo energia). Para x/y, use posições plausíveis em ruas da imagem e deixe um comentário // TODO calibrar com ?calibrar=1.
2. Em Bairro.tsx, os filtros passam a ser Todos, Energia, Água, Farmácia, Hospital, Oxigênio e Abrigo, e a linha rola na horizontal se não couber, sem mudar o estilo dos chips.
3. Em ajudas.ts e Rede.tsx, crie os tipos voluntario, diesel, oxigenio e gelo, com os rótulos do plano e ícones no estilo da Rede, e os exemplos exemplo-6 a exemplo-9. Quem já tem solar:ajudas salvo deve ganhar os exemplos novos que faltam, sem perder os cards dele.
Rode build e lint.
```

### Prompt 12 — Revisão de ponta a ponta

```text
Faça uma revisão completa contra docs/plano-idosos.md, sem mudar o visual:
1. Siga o roteiro da seção "Testes e roteiro de demo" e me diga, item por item, o que passou e o que falhou; corrija o que falhou.
2. Procure textos antigos que não fazem mais sentido (condomínio, apartamento, vizinho, síndico, morador, velas, 72 horas, "Meu Plano") e troque pelos do plano.
3. Confira que todo botão leva a algum lugar ou faz algo, nas 3 abas, no modo celular e em tela cheia.
4. Rode npm run build e npm run lint sem erros.
```

## Testes e roteiro de demo

A demo usa dois aparelhos, o computador como gestor e o celular como cuidador, e conta a história do alerta até a volta da energia em uns 3 minutos.

### Roteiro de demo

1. **Computador, aba Plano da Casa:** "Usar a casa de demonstração". O app mostra 24 idosos em 12 quartos e o cálculo para 10 dias. Copiar o código.
2. **Celular, aba Plano da Casa:** "Sou cuidador", colar o código. O app abre na Ronda.
3. **Computador, aba Missão Solar:** o alerta G4 aparece com os passos da fase Alerta. Mostrar a tag "Por causa de: 3 idosos com oxigênio" e marcar 2 passos.
4. **Celular, aba Missão Solar:** os 2 passos já aparecem marcados. Marcar mais um.
5. **Computador:** "A energia caiu" → Confirmar. O alerta vira "Apagão — dia 1 de \~10" e a lista passa para as Primeiras 24 h.
6. **Celular:** ligar o modo avião. Fazer "Mudar de posição" no Quarto 5 → "Precisa de algo", com a observação "o cilindro está no fim". O app mostra "Ronda registrada" e o selo Offline.
7. **Computador:** abrir o painel em tela cheia. O Quarto 5 ainda aparece sem ronda.
8. **Celular:** desligar o modo avião. O painel do computador muda o Quarto 5 para "Precisa de algo" na hora.
9. **Aba Bairro:** filtro Oxigênio → popup da distribuidora. Publicar "Preciso de ajuda · Cilindro de oxigênio".
10. **Computador:** "Gerar Plano de Contingência" e mostrar a prévia da impressão.

### Checklist de testes

- [ ] Criar casa nova (com internet), entrar com o código em outro navegador e ver os mesmos dados.
- [ ] Criar casa sem internet: aparece a mensagem de erro e nada é salvo.
- [ ] Cuidador não consegue editar quartos, equipe, estrutura, contatos nem mudar a fase.
- [ ] Ficha do quarto: as necessidades nunca passam do número de idosos, e diminuir os idosos corta as necessidades.
- [ ] O cálculo do Lar Aurora bate com a coluna de exemplo da seção "Cálculo para 10 dias".
- [ ] Sem gerador: somem os passos de diesel, aparece "Achar no mapa do Bairro o ponto de energia…" e o cálculo dá 20 cilindros por idoso com oxigênio.
- [ ] Passos diários marcados ontem aparecem abertos hoje (mude a data do sistema ou o `agora` num teste).
- [ ] Turnos: às 21:59 o turno é tarde e às 22:00 é noite. A noite que cruza a meia-noite conta como um turno só.
- [ ] "Precisa de algo" sem observação não salva e mostra o erro. Um "Tudo bem" depois tira o quarto dos pendentes.
- [ ] "Atualizar o quadro do posto" registra "Posto" sem passar pela grade.
- [ ] Offline: ronda e passo entram na fila e sobem quando a internet volta, sem duplicar.
- [ ] Sem `.env.local` (sem Supabase): a casa de demonstração funciona inteira só no aparelho.
- [ ] `?aba=vizinho` cai no Plano da Casa, e a barra de abas tem 3 itens no celular e em tela cheia.
- [ ] A impressão A4 cabe em páginas A4, sem botões e sem a barra de abas.
- [ ] A aba Bairro tem os 7 filtros, os pinos novos abrem o popup e os cards antigos do usuário continuam lá.
- [ ] Nenhum texto fala em condomínio, apartamento, vizinho, síndico, morador, velas ou 72 horas.

### Pontos em aberto

- As fórmulas e os textos de saúde (oxigênio, CPAP, insulina) são aproximados para a demonstração. Antes de mostrar a uma ILPI de verdade, vale a revisão de um enfermeiro ou médico.
- Os x/y dos pinos novos no mapa precisam ser calibrados à mão com `?calibrar=1`.
