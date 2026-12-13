import { totais, type Casa, type Totais } from './dados'

// Constantes de docs/plano-idosos.md, "Cálculo para 10 dias". Valores aproximados, só para a demonstração.
/** Dias de apagão previstos. */
export const D = 10
const AGUA_POR_IDOSO_DIA = 4
const AGUA_POR_PESSOA_DA_EQUIPE_DIA = 2
const REFEICOES_POR_IDOSO_DIA = 5
const REFEICOES_POR_PESSOA_DA_EQUIPE_DIA = 1
const DIESEL_LITROS_POR_HORA = 4
const GERADOR_HORAS_POR_DIA = 12
export const DIESEL_POR_DIA = DIESEL_LITROS_POR_HORA * GERADOR_HORAS_POR_DIA
/** Com gerador: reserva para os 10 dias, por idoso com concentrador. */
const CILINDROS_RESERVA_POR_IDOSO = 2
/** Sem gerador: por idoso, por dia. */
const CILINDROS_POR_IDOSO_DIA = 2
const ASPIRADORES_POR_IDOSO = 1
const IDOSOS_POR_CAIXA_TERMICA = 5
const PLACAS_DE_GELO_POR_CAIXA = 4
const QUARTOS_POR_LANTERNA_EXTRA = 4
const JOGOS_DE_PILHAS_POR_LANTERNA = 4
const POWER_BANKS_EXTRAS = 2
const DINHEIRO_BASE = 500
const DINHEIRO_POR_IDOSO = 30

export type Aviso = { id: string; texto: string }

/** Avisos na ordem do plano, cada um com a condição para aparecer. */
const AVISOS: (Aviso & { condicao: (casa: Casa, soma: Totais) => boolean })[] = [
  {
    id: 'velas',
    condicao: () => true,
    texto: 'Não use velas: risco de incêndio, principalmente perto de oxigênio.',
  },
  {
    id: 'oxigenio',
    condicao: (_, soma) => soma.oxigenio > 0,
    texto: 'Concentrador para sem energia. Tenha cilindros cheios e confirme a vazão de cada um com o médico.',
  },
  {
    id: 'remedio-geladeira',
    condicao: (_, soma) => soma.remedioGeladeira > 0,
    texto: 'Caixa térmica + gelo reutilizável. Confirme com o médico ou farmacêutico como conservar.',
  },
  {
    id: 'cpap-com-gerador',
    condicao: (casa, soma) => soma.cpap > 0 && casa.estrutura.gerador,
    texto: 'Deixe o CPAP na lista de prioridade do gerador à noite.',
  },
  {
    id: 'cpap-sem-gerador',
    condicao: (casa, soma) => soma.cpap > 0 && !casa.estrutura.gerador,
    texto: 'Fale com o médico sobre as noites sem CPAP.',
  },
  {
    id: 'cama-eletrica',
    condicao: (_, soma) => soma.camaEletrica > 0,
    texto: 'Antes do corte, deixe as camas na posição baixa e travada.',
  },
  {
    id: 'acamados',
    condicao: (_, soma) => soma.acamado > 0,
    texto: 'Mudança de posição a cada 2 horas, mesmo no escuro.',
  },
  {
    id: 'cadeirantes',
    condicao: (_, soma) => soma.cadeirante > 0,
    texto: 'Se a casa tem elevador, ele vai parar: deixe quem usa cadeira de rodas no térreo.',
  },
  {
    id: 'fogao-eletrico',
    condicao: (casa) => casa.estrutura.fogao === 'eletrico',
    texto: 'Priorize alimentos que não precisam cozinhar.',
  },
  {
    id: 'sem-gerador',
    condicao: (casa) => !casa.estrutura.gerador,
    texto: 'Os aparelhos vitais vão depender de cilindros e baterias. Veja os pontos de energia na aba Bairro.',
  },
]

/** Quanto a casa precisa para 10 dias e os avisos que valem para ela. */
export function calcular(casa: Casa) {
  const { equipe, estrutura } = casa
  const soma = totais(casa)
  const equipeNoDia = equipe.manha + equipe.tarde + equipe.noite
  const maiorTurno = Math.max(equipe.manha, equipe.tarde, equipe.noite)

  const agua = (soma.idosos * AGUA_POR_IDOSO_DIA + equipeNoDia * AGUA_POR_PESSOA_DA_EQUIPE_DIA) * D
  const dieselTotal = estrutura.gerador ? DIESEL_POR_DIA * D : 0
  const cilindrosPorIdoso = estrutura.gerador ? CILINDROS_RESERVA_POR_IDOSO : CILINDROS_POR_IDOSO_DIA * D
  const caixasTermicas = Math.ceil(soma.remedioGeladeira / IDOSOS_POR_CAIXA_TERMICA)
  const lanternas = maiorTurno + Math.ceil(soma.quartos / QUARTOS_POR_LANTERNA_EXTRA)

  // O quarto não diz se é a mesma pessoa que usa vários aparelhos: conta o mínimo certo, sem repetir ninguém.
  const idososComAparelhos = casa.quartos.reduce(
    (n, { necessidades }) => n + Math.max(necessidades.oxigenio, necessidades.aspirador, necessidades.cpap),
    0,
  )

  return {
    /** Litros. */
    agua,
    /** Litros em galões, além da caixa d’água. */
    aguaSeparar: Math.max(0, agua - estrutura.caixaLitros),
    refeicoes: (soma.idosos * REFEICOES_POR_IDOSO_DIA + equipeNoDia * REFEICOES_POR_PESSOA_DA_EQUIPE_DIA) * D,
    /** Litros; 0 sem gerador. */
    dieselTotal,
    /** Litros que faltam, descontado o que a casa já tem. */
    dieselComprar: Math.max(0, dieselTotal - estrutura.dieselLitros),
    /** Cilindros de 10 L. */
    cilindros: soma.oxigenio * cilindrosPorIdoso,
    aspiradores: soma.aspirador * ASPIRADORES_POR_IDOSO,
    caixasTermicas,
    placasDeGelo: caixasTermicas * PLACAS_DE_GELO_POR_CAIXA,
    lanternas,
    /** Jogos de pilhas. */
    pilhas: lanternas * JOGOS_DE_PILHAS_POR_LANTERNA,
    powerBanks: maiorTurno + POWER_BANKS_EXTRAS,
    /** Reais. */
    dinheiro: DINHEIRO_BASE + DINHEIRO_POR_IDOSO * soma.idosos,
    /** Idosos que dependem de oxigênio, aspirador ou CPAP. */
    idososComAparelhos,
    avisos: AVISOS.filter(({ condicao }) => condicao(casa, soma)).map(({ id, texto }): Aviso => ({ id, texto })),
  }
}

export type Calculo = ReturnType<typeof calcular>
