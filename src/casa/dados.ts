export type Necessidades = {
  oxigenio: number
  aspirador: number
  camaEletrica: number
  cpap: number
  remedioGeladeira: number
  acamado: number
  cadeirante: number
}

/** Quartos são identificados só por número: nunca guardar nome de residente. */
export type Quarto = { numero: string; idosos: number; necessidades: Necessidades }

export type Casa = {
  id: string
  nome: string
  responsavel: string
  quartos: Quarto[]
  equipe: { manha: number; tarde: number; noite: number }
  estrutura: {
    gerador: boolean
    dieselLitros: number
    caixaLitros: number
    fogao: 'gas' | 'eletrico'
    elevador: boolean
  }
  contatos: { rotulo: string; nome: string; telefone: string }[]
  apagaoInicio: string | null
  apagaoFim: string | null
  atualizadoEm: string
}

/** Casa e papel de quem usa este aparelho. */
export type Vinculo = { casa: Casa; papel: 'gestor' | 'cuidador' }

/** Necessidades na ordem da ficha do quarto; "curto" é o texto das tags da grade. */
export const NECESSIDADES: { id: keyof Necessidades; rotulo: string; curto: string }[] = [
  { id: 'oxigenio', rotulo: 'Usa oxigênio', curto: 'O2' },
  { id: 'aspirador', rotulo: 'Aspirador de secreção', curto: 'Aspirador' },
  { id: 'camaEletrica', rotulo: 'Cama elétrica', curto: 'Cama' },
  { id: 'cpap', rotulo: 'CPAP', curto: 'CPAP' },
  { id: 'remedioGeladeira', rotulo: 'Remédio na geladeira', curto: 'Geladeira' },
  { id: 'acamado', rotulo: 'Acamado', curto: 'Acamado' },
  { id: 'cadeirante', rotulo: 'Cadeirante', curto: 'Cadeirante' },
]

export const SEM_NECESSIDADES: Necessidades = {
  oxigenio: 0,
  aspirador: 0,
  camaEletrica: 0,
  cpap: 0,
  remedioGeladeira: 0,
  acamado: 0,
  cadeirante: 0,
}

export type Totais = Necessidades & { quartos: number; idosos: number }

/** Soma dos idosos e de cada necessidade em todos os quartos. */
export function totais(casa: Casa): Totais {
  const soma: Totais = { ...SEM_NECESSIDADES, quartos: casa.quartos.length, idosos: 0 }
  for (const quarto of casa.quartos) {
    soma.idosos += quarto.idosos
    for (const { id } of NECESSIDADES) soma[id] += quarto.necessidades[id]
  }
  return soma
}

/** Os quatro contatos de toda casa, na ordem do plano. */
export const ROTULOS_CONTATOS = [
  'Médico responsável',
  'Fornecedor de oxigênio',
  'Fornecedor de diesel',
  'Distribuidora de energia',
]

const quartoAurora = (numero: number, necessidades: Partial<Necessidades> = {}): Quarto => ({
  numero: String(numero),
  idosos: 2,
  necessidades: { ...SEM_NECESSIDADES, ...necessidades },
})

/** Casa de demonstração: também existe no banco (banco.sql), mas funciona sem ele. */
export const LAR_AURORA: Casa = {
  id: 'lar-aurora',
  nome: 'Lar Aurora',
  responsavel: 'Gestor do Lar Aurora',
  quartos: [
    quartoAurora(1),
    quartoAurora(2, { oxigenio: 1, acamado: 1 }),
    quartoAurora(3, { remedioGeladeira: 1 }),
    quartoAurora(4),
    quartoAurora(5, { oxigenio: 1, aspirador: 1, camaEletrica: 1, acamado: 1 }),
    quartoAurora(6, { cpap: 1 }),
    quartoAurora(7, { remedioGeladeira: 2, cadeirante: 1 }),
    quartoAurora(8, { cadeirante: 1 }),
    quartoAurora(9, { oxigenio: 1, aspirador: 1, camaEletrica: 1, acamado: 1 }),
    quartoAurora(10),
    quartoAurora(11, { remedioGeladeira: 1, camaEletrica: 1 }),
    quartoAurora(12, { cadeirante: 1 }),
  ],
  equipe: { manha: 6, tarde: 5, noite: 3 },
  estrutura: { gerador: true, dieselLitros: 200, caixaLitros: 1000, fogao: 'gas', elevador: true },
  contatos: ROTULOS_CONTATOS.map((rotulo) => ({ rotulo, nome: '[NOME]', telefone: '[TELEFONE]' })),
  apagaoInicio: null,
  apagaoFim: null,
  // data antiga de propósito: a versão do banco sempre ganha desta cópia
  atualizadoEm: '2026-01-01T00:00:00.000Z',
}

/** "Quarto" da ronda do quadro, que não passa pela escolha de quarto. */
export const POSTO = 'Posto'

/** "Quarto 5" ou "Posto". */
export const rotuloQuarto = (numero: string) => (numero === POSTO ? POSTO : `Quarto ${numero}`)

export type RondaId = 'rotina' | 'posicao' | 'agua' | 'oxigenio' | 'remedio' | 'quadro' | 'atender'

export type TipoRonda = {
  id: RondaId
  titulo: string
  /** Quartos que podem ser escolhidos. Se nenhum pode (quadro), a ronda é registrada no POSTO. */
  servePara: (quarto: Quarto) => boolean
  /** Se a ronda aparece na lista desta casa. */
  aparece: (casa: Casa) => boolean
}

/** Tipos de ronda, na ordem da lista. */
export const RONDAS: TipoRonda[] = [
  { id: 'rotina', titulo: 'Ronda de rotina', servePara: () => true, aparece: () => true },
  {
    id: 'posicao',
    titulo: 'Mudar de posição',
    servePara: (quarto) => quarto.necessidades.acamado > 0,
    aparece: (casa) => totais(casa).acamado > 0,
  },
  { id: 'agua', titulo: 'Oferecer água', servePara: () => true, aparece: () => true },
  {
    id: 'oxigenio',
    titulo: 'Conferir oxigênio',
    servePara: (quarto) => quarto.necessidades.oxigenio > 0,
    aparece: (casa) => totais(casa).oxigenio > 0,
  },
  {
    id: 'remedio',
    titulo: 'Dar remédio da geladeira',
    servePara: (quarto) => quarto.necessidades.remedioGeladeira > 0,
    aparece: (casa) => totais(casa).remedioGeladeira > 0,
  },
  { id: 'quadro', titulo: 'Atualizar o quadro do posto', servePara: () => false, aparece: () => true },
  // fora da lista: só abre ao tocar num quarto que "Precisa de algo"
  { id: 'atender', titulo: 'Atender pedido', servePara: () => true, aparece: () => false },
]

export type Turno = { id: 'manha' | 'tarde' | 'noite'; titulo: string; horario: string }

/** Manhã das 6 h às 14 h, tarde das 14 h às 22 h e noite das 22 h às 6 h. */
export function turnoAtual(data: Date): Turno {
  const hora = data.getHours()
  if (hora >= 6 && hora < 14) return { id: 'manha', titulo: 'Turno da manhã', horario: '6h às 14h' }
  if (hora >= 14 && hora < 22) return { id: 'tarde', titulo: 'Turno da tarde', horario: '14h às 22h' }
  return { id: 'noite', titulo: 'Turno da noite', horario: '22h às 6h' }
}

/** Quando começou o turno de "data". De madrugada, a noite começou às 22 h da véspera. */
export function inicioDoTurno(data: Date): Date {
  const inicio = new Date(data)
  if (data.getHours() < 6) inicio.setDate(inicio.getDate() - 1)
  inicio.setHours({ manha: 6, tarde: 14, noite: 22 }[turnoAtual(data).id], 0, 0, 0)
  return inicio
}
