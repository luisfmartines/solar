import { calcular, D, DIESEL_POR_DIA, type Calculo } from './calculo'
import { totais, type Casa, type Totais } from './dados'
import type { EventoPasso } from './fila'

export type Fase = 'alerta' | '24h' | 'dias' | 'volta'
export type Categoria = 'energia' | 'agua' | 'saude' | 'equipe'

const DIA_MS = 24 * 60 * 60 * 1000

/** A fase sai dos dois horários da casa. */
export function faseAtual(casa: Casa, agora: Date): Fase {
  if (!casa.apagaoInicio) return 'alerta'
  if (casa.apagaoFim) return 'volta'
  return agora.getTime() - Date.parse(casa.apagaoInicio) < DIA_MS ? '24h' : 'dias'
}

/** Dia do apagão, contado a cada 24 h (1 nas primeiras 24 h). Para na volta da energia. null na fase Alerta. */
export function diaDoApagao(casa: Casa, agora: Date): number | null {
  if (!casa.apagaoInicio) return null
  const ate = casa.apagaoFim ? Date.parse(casa.apagaoFim) : agora.getTime()
  // nunca menos que 1, mesmo com o relógio deste aparelho atrasado
  return Math.max(1, Math.floor((ate - Date.parse(casa.apagaoInicio)) / DIA_MS) + 1)
}

export type Passo = {
  id: string
  fase: Fase
  categoria: Categoria
  /** Volta a ficar aberto à meia-noite. */
  diario: boolean
  condicao: (casa: Casa, calculo: Calculo) => boolean
  texto: (calculo: Calculo, totais: Totais) => string
  /** Só nos passos "sempre" que citam quantidades: o texto usado sem casa cadastrada. */
  textoSemCasa?: string
  /** Texto completo da tag, ou null nos passos "sempre". */
  porCausaDe: (totais: Totais) => string | null
  comoFazer: string
}

const numero = (n: number) => n.toLocaleString('pt-BR')

/** "1 idoso" ou "3 idosos" */
const qtd = (n: number, um: string, varios: string) => `${numero(n)} ${n === 1 ? um : varios}`

/** ["a", "b", "c"] → "a, b e c" */
const listar = (itens: string[]) =>
  itens.length < 2 ? itens.join('') : `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`

const MOTIVOS = {
  oxigenio: (n: number) => `${qtd(n, 'idoso', 'idosos')} com oxigênio`,
  cpap: (n: number) => `${qtd(n, 'idoso', 'idosos')} com CPAP`,
  aspirador: (n: number) => `${qtd(n, 'idoso', 'idosos')} com aspirador de secreção`,
  remedioGeladeira: (n: number) => `${qtd(n, 'idoso', 'idosos')} com remédio na geladeira`,
  camaEletrica: (n: number) => qtd(n, 'cama elétrica', 'camas elétricas'),
  acamado: (n: number) => qtd(n, 'idoso acamado', 'idosos acamados'),
  cadeirante: (n: number) => `${qtd(n, 'idoso', 'idosos')} em cadeira de rodas`,
}

type Regra = Pick<Passo, 'condicao' | 'porCausaDe'>

/** O passo aparece quando a casa tem alguma destas necessidades, e a tag cita as que ela tem. */
const porNecessidade = (...ids: (keyof typeof MOTIVOS)[]): Regra => ({
  condicao: (casa) => {
    const soma = totais(casa)
    return ids.some((id) => soma[id] > 0)
  },
  porCausaDe: (soma) =>
    `Por causa de: ${listar(ids.filter((id) => soma[id] > 0).map((id) => MOTIVOS[id](soma[id])))}`,
})

const sempre = () => true
const SEMPRE: Regra = { condicao: sempre, porCausaDe: () => null }

const COM_GERADOR: Regra = {
  condicao: (casa) => casa.estrutura.gerador,
  porCausaDe: () => 'Por causa de: gerador da casa',
}

/** Todos os passos, na ordem de docs/plano-idosos.md, "Passos de cada fase". */
export const PASSOS: Passo[] = [
  // Alerta
  {
    id: 'a-equipe',
    fase: 'alerta',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: () => 'Avisar toda a equipe e deixar o próximo turno de sobreaviso.',
    comoFazer:
      'Ligue ou mande mensagem para cada pessoa da escala. Combine um horário de chegada que valha mesmo sem telefone.',
  },
  {
    id: 'a-familias',
    fase: 'alerta',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: () => 'Mandar mensagem às famílias dos residentes avisando do plano, antes de a internet cair.',
    comoFazer:
      'Conte que a casa tem um plano para 10 dias e que pode ficar sem telefone. Diga em que horário as famílias podem vir à casa.',
  },
  {
    id: 'a-distribuidora',
    fase: 'alerta',
    categoria: 'energia',
    diario: false,
    ...porNecessidade('oxigenio', 'cpap', 'aspirador'),
    texto: (calculo) =>
      `Ligar para a distribuidora e pedir prioridade: a casa tem ${qtd(calculo.idososComAparelhos, 'idoso que depende', 'idosos que dependem')} de aparelhos.`,
    comoFazer:
      'Tenha em mãos a conta de luz e a lista dos aparelhos, e anote o número do protocolo. Confirme com o médico responsável.',
  },
  {
    id: 'a-gerador',
    fase: 'alerta',
    categoria: 'energia',
    diario: false,
    ...COM_GERADOR,
    texto: () => 'Abastecer o gerador e testar ligado por 10 minutos.',
    comoFazer:
      'Abasteça com o gerador desligado e frio. Ligue sempre do lado de fora, longe de portas e janelas, porque a fumaça é tóxica.',
  },
  {
    id: 'a-diesel',
    fase: 'alerta',
    categoria: 'energia',
    diario: false,
    // sem gerador, dieselComprar é 0
    condicao: (_, calculo) => calculo.dieselComprar > 0,
    porCausaDe: COM_GERADOR.porCausaDe,
    texto: (calculo) => `Comprar ${numero(calculo.dieselComprar)} L de diesel.`,
    comoFazer:
      'Ligue para o fornecedor de diesel da lista de contatos e peça a entrega ainda hoje. Guarde em galões próprios para combustível, fora da casa e longe do fogo.',
  },
  {
    id: 'a-ponto-energia',
    fase: 'alerta',
    categoria: 'energia',
    diario: false,
    condicao: (casa) => !casa.estrutura.gerador,
    porCausaDe: () => 'Por causa de: casa sem gerador',
    texto: () => 'Achar no mapa do Bairro o ponto de energia mais perto da casa.',
    comoFazer:
      'Abra a aba Bairro e procure os pontos de energia no mapa. Anote o endereço no papel, porque o mapa pode não abrir sem internet.',
  },
  {
    id: 'a-agua',
    fase: 'alerta',
    categoria: 'agua',
    diario: false,
    ...SEMPRE,
    texto: (calculo) =>
      calculo.aguaSeparar > 0
        ? `Encher galões e garrafas: ${numero(calculo.aguaSeparar)} L além da caixa d’água.`
        : `Manter a caixa d’água cheia: ela já cobre os ${D} dias.`,
    textoSemCasa: 'Encher galões e garrafas, além da caixa d’água.',
    comoFazer:
      'Use recipientes limpos e com tampa, e escreva a data em cada um. Guarde na sombra, perto da cozinha.',
  },
  {
    id: 'a-comida',
    fase: 'alerta',
    categoria: 'agua',
    diario: false,
    ...SEMPRE,
    texto: (calculo) => `Garantir ${numero(calculo.refeicoes)} refeições para ${D} dias.`,
    textoSemCasa: `Garantir refeições para ${D} dias.`,
    comoFazer:
      'Conte o que já tem na despensa e compre o que falta, com preferência para o que não precisa de geladeira. Lembre de quem come comida pastosa ou tem dieta especial.',
  },
  {
    id: 'a-cilindros',
    fase: 'alerta',
    categoria: 'saude',
    diario: false,
    ...porNecessidade('oxigenio'),
    texto: (calculo) => `Pedir ${numero(calculo.cilindros)} cilindros de oxigênio cheios ao fornecedor.`,
    comoFazer:
      'Peça também os reguladores e guarde os cilindros em pé, presos e longe do fogo. Confirme com o médico responsável.',
  },
  {
    id: 'a-baterias',
    fase: 'alerta',
    categoria: 'saude',
    diario: false,
    ...porNecessidade('oxigenio', 'aspirador'),
    // só cita os aparelhos que a casa usa
    texto: (calculo, soma) => {
      const separar = `separar ${qtd(calculo.aspiradores, 'aspirador manual', 'aspiradores manuais')}.`
      if (soma.oxigenio === 0) return `S${separar.slice(1)}`
      const carregar = 'Carregar as baterias dos concentradores portáteis'
      return calculo.aspiradores > 0 ? `${carregar} e ${separar}` : `${carregar}.`
    },
    comoFazer:
      'Deixe cada aparelho no quarto de quem usa e mostre à equipe de todos os turnos como ele funciona. Confirme com o médico responsável.',
  },
  {
    id: 'a-geladeira',
    fase: 'alerta',
    categoria: 'saude',
    diario: false,
    ...porNecessidade('remedioGeladeira'),
    texto: (calculo, soma) =>
      `Separar ${qtd(calculo.caixasTermicas, 'caixa térmica', 'caixas térmicas')} e gelo para os remédios de ${qtd(soma.remedioGeladeira, 'idoso', 'idosos')}.`,
    comoFazer:
      'Congele as placas de gelo desde já e ponha um pano entre elas e os remédios, que não podem congelar. Confirme com o médico responsável.',
  },
  {
    id: 'a-camas',
    fase: 'alerta',
    categoria: 'saude',
    diario: false,
    ...porNecessidade('camaEletrica'),
    texto: (_, { camaEletrica: n }) =>
      `Deixar ${n === 1 ? 'a cama elétrica' : `as ${n} camas elétricas`} na posição baixa e travada.`,
    comoFazer:
      'Ajuste a altura e a cabeceira enquanto há energia e trave as rodas. Veja se a cama tem manivela para usar sem luz.',
  },
  {
    id: 'a-elevador',
    fase: 'alerta',
    categoria: 'equipe',
    diario: false,
    condicao: (casa) => casa.estrutura.elevador && totais(casa).cadeirante > 0,
    porCausaDe: porNecessidade('cadeirante').porCausaDe,
    texto: (_, { cadeirante: n }) =>
      `Levar ${n === 1 ? 'o idoso que usa' : `os ${n} idosos que usam`} cadeira de rodas para o térreo.`,
    comoFazer:
      'Faça a mudança antes do corte, com os remédios e as roupas de cada um. Depois, não use mais o elevador, para ninguém ficar preso.',
  },
  {
    id: 'a-luz',
    fase: 'alerta',
    categoria: 'energia',
    diario: false,
    ...SEMPRE,
    texto: (calculo) =>
      `Carregar ${numero(calculo.powerBanks)} power banks e separar ${qtd(calculo.lanternas, 'lanterna', 'lanternas')} com ${numero(calculo.pilhas)} jogos de pilhas.`,
    textoSemCasa: 'Carregar power banks e separar lanternas com jogos de pilhas.',
    comoFazer:
      'Teste cada lanterna e deixe uma com cada pessoa do turno e as outras nos corredores. Não use velas.',
  },
  {
    id: 'a-dinheiro',
    fase: 'alerta',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: (calculo) => `Sacar R$ ${numero(calculo.dinheiro)} em dinheiro.`,
    textoSemCasa: 'Sacar dinheiro para as compras da casa.',
    comoFazer:
      'Sem energia e internet, cartão e Pix podem parar. Peça notas pequenas, guarde em lugar trancado e anote cada gasto.',
  },
  {
    id: 'a-imprimir',
    fase: 'alerta',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: () => 'Imprimir o Plano de Contingência e fixar no posto de enfermagem.',
    comoFazer:
      'Na aba Plano da Casa, toque em “Gerar Plano de Contingência” e imprima enquanto há energia. Faça uma cópia para cada andar.',
  },

  // Primeiras 24 horas
  {
    id: 'h-gerador',
    fase: '24h',
    categoria: 'energia',
    diario: false,
    ...COM_GERADOR,
    texto: () => 'Ligar o gerador só no que é prioridade: oxigênio, geladeira de remédios e CPAP à noite.',
    comoFazer:
      'Tire da tomada o que não é prioridade e mantenha o gerador do lado de fora, longe das janelas. Confirme com o médico responsável.',
  },
  {
    id: 'h-trocar-o2',
    fase: '24h',
    categoria: 'saude',
    diario: false,
    condicao: (casa) => !casa.estrutura.gerador && totais(casa).oxigenio > 0,
    porCausaDe: porNecessidade('oxigenio').porCausaDe,
    texto: () => 'Trocar os concentradores por cilindros e anotar a hora de início de cada um.',
    comoFazer:
      'Cole uma etiqueta no cilindro com o número do quarto, a hora e a vazão indicada na receita. Confirme com o médico responsável.',
  },
  {
    id: 'h-ronda',
    fase: '24h',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: (_, { quartos: n }) =>
      `Fazer a primeira ronda ${n === 1 ? 'no quarto' : `nos ${n} quartos`} (Plano da Casa › Ronda).`,
    textoSemCasa: 'Fazer a primeira ronda em todos os quartos (Plano da Casa › Ronda).',
    comoFazer:
      'Passe em cada quarto com uma lanterna e registre “Tudo bem” ou “Precisa de algo”. Comece por quem usa aparelhos.',
  },
  {
    id: 'h-o2',
    fase: '24h',
    categoria: 'saude',
    diario: false,
    ...porNecessidade('oxigenio'),
    texto: (_, { oxigenio: n }) =>
      `Conferir o oxigênio ${n === 1 ? 'do idoso que usa' : `dos ${n} idosos`} a cada 2 horas.`,
    comoFazer:
      'Veja o ponteiro do cilindro, a mangueira e a respiração; se houver falta de ar, ligue para o SAMU (192). Confirme com o médico responsável.',
  },
  {
    id: 'h-posicao',
    fase: '24h',
    categoria: 'saude',
    diario: false,
    ...porNecessidade('acamado'),
    texto: (_, { acamado: n }) =>
      `Mudar de posição ${n === 1 ? 'o idoso acamado' : `os ${n} idosos acamados`} a cada 2 horas.`,
    comoFazer:
      'Vire de um lado, de costas e do outro lado, de preferência em duas pessoas. Aproveite para olhar a pele e registre na Ronda.',
  },
  {
    id: 'h-hidratar',
    fase: '24h',
    categoria: 'agua',
    diario: false,
    ...SEMPRE,
    texto: () => 'Oferecer água a cada idoso a cada 2 horas: sem ventilador, o risco de desidratação sobe.',
    comoFazer:
      'Ofereça pouco de cada vez, mesmo a quem diz que não tem sede. Siga a orientação de saúde de quem engasga fácil ou tem limite de líquidos.',
  },
  {
    id: 'h-geladeira',
    fase: '24h',
    categoria: 'saude',
    diario: false,
    ...porNecessidade('remedioGeladeira'),
    texto: () => 'Manter a geladeira de remédios fechada e abrir só no horário das doses.',
    comoFazer:
      'Cole um aviso na porta com os horários das doses e pegue tudo de uma vez. Confirme com o médico responsável.',
  },
  {
    id: 'h-torneiras',
    fase: '24h',
    categoria: 'agua',
    diario: false,
    ...SEMPRE,
    texto: () => 'Usar a água só para beber, remédios e higiene.',
    comoFazer:
      'Sem energia, a bomba para e a caixa d’água pode não encher. Troque o banho de chuveiro por pano úmido e avise toda a equipe.',
  },
  {
    id: 'h-luz',
    fase: '24h',
    categoria: 'energia',
    diario: false,
    ...SEMPRE,
    texto: () => 'Deixar lanterna ou luz de emergência nos corredores e banheiros: risco de queda à noite.',
    comoFazer:
      'Tire tapetes e fios do caminho antes de escurecer. Aponte a luz para o chão ou para a parede, sem ofuscar.',
  },
  {
    id: 'h-escala',
    fase: '24h',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: () => 'Montar a escala dos próximos dias com descanso para todos.',
    comoFazer:
      'Escreva no papel quem trabalha em cada turno e quem fica de reserva. Pense em quem mora longe e pode ficar sem transporte.',
  },

  // Dias 2 a 10
  {
    id: 'd-ronda',
    fase: 'dias',
    categoria: 'equipe',
    diario: true,
    ...SEMPRE,
    texto: () => 'Fazer a ronda de todos os quartos em cada turno.',
    comoFazer:
      'Na aba Plano da Casa, abra Ronda e veja quais quartos estão sem ronda neste turno. Marque este passo quando os turnos do dia tiverem feito a ronda.',
  },
  {
    id: 'd-diesel',
    fase: 'dias',
    categoria: 'energia',
    diario: true,
    ...COM_GERADOR,
    texto: () => `Abastecer o gerador (cerca de ${DIESEL_POR_DIA} L por dia) e anotar quanto sobra.`,
    comoFazer:
      'Desligue o gerador e espere esfriar antes de abastecer. Se o diesel estiver acabando, ligue para o fornecedor ou peça na rede de ajuda do Bairro.',
  },
  {
    id: 'd-cilindros',
    fase: 'dias',
    categoria: 'saude',
    diario: true,
    ...porNecessidade('oxigenio'),
    texto: () => 'Contar os cilindros cheios. Se não der para 2 dias, pedir na rede de ajuda do Bairro.',
    comoFazer:
      'Separe os cheios dos vazios e anote o total no quadro do posto. Confirme com o médico responsável.',
  },
  {
    id: 'd-gelo',
    fase: 'dias',
    categoria: 'saude',
    diario: true,
    ...porNecessidade('remedioGeladeira'),
    texto: () => 'Repor o gelo das caixas térmicas.',
    comoFazer:
      'Troque as placas derretidas por congeladas, sem encostar nos remédios, e feche logo a tampa. Confirme com o médico responsável.',
  },
  {
    id: 'd-agua',
    fase: 'dias',
    categoria: 'agua',
    diario: true,
    ...SEMPRE,
    texto: () => 'Conferir a água que sobra. Se não der para 3 dias, pedir na rede de ajuda.',
    comoFazer:
      'Conte os galões cheios e olhe o nível da caixa d’água no mesmo horário todo dia. Anote no quadro do posto.',
  },
  {
    id: 'd-quadro',
    fase: 'dias',
    categoria: 'equipe',
    diario: true,
    ...SEMPRE,
    texto: () => 'Atualizar o quadro do posto de enfermagem.',
    comoFazer:
      'Escreva o dia do apagão, quem está no turno, o que falta e os quartos que precisam de algo. Use só o número do quarto, sem nomes de residentes.',
  },
  {
    id: 'd-equipe',
    fase: 'dias',
    categoria: 'equipe',
    diario: true,
    ...SEMPRE,
    texto: () => 'Conferir se a equipe está descansando e se alimentando.',
    comoFazer:
      'Pergunte a cada pessoa quando ela dormiu e comeu pela última vez. Se alguém estiver exausto, chame a reserva da escala.',
  },
  {
    id: 'd-voluntarios',
    fase: 'dias',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: () => 'Pedir voluntários para a casa na rede de ajuda do Bairro.',
    comoFazer:
      'Na aba Bairro, abra Rede de ajuda e diga quantas pessoas, em que horário e para qual tarefa. Deixe os cuidados de saúde com a equipe.',
  },

  // Volta da energia
  {
    id: 'v-esperar',
    fase: 'volta',
    categoria: 'energia',
    diario: false,
    ...COM_GERADOR,
    texto: () => 'Esperar 30 minutos de energia estável antes de desligar o gerador.',
    comoFazer:
      'A energia pode voltar e cair de novo. Marque a hora em que ela voltou e, se cair, comece a contar outra vez.',
  },
  {
    id: 'v-religar',
    fase: 'volta',
    categoria: 'energia',
    diario: false,
    ...porNecessidade('oxigenio', 'cpap', 'camaEletrica'),
    texto: (_, soma) =>
      soma.oxigenio > 0
        ? 'Religar os aparelhos um de cada vez, começando pelos concentradores de oxigênio.'
        : 'Religar os aparelhos um de cada vez.',
    comoFazer:
      'Veja se cada aparelho funciona bem antes de ligar o próximo e só então guarde o que estava de reserva. Confirme com o médico responsável.',
  },
  {
    id: 'v-remedios',
    fase: 'volta',
    categoria: 'saude',
    diario: false,
    ...porNecessidade('remedioGeladeira'),
    texto: () => 'Separar os remédios que ficaram fora da temperatura para o farmacêutico avaliar.',
    comoFazer:
      'Guarde-os na geladeira com uma etiqueta “não usar” até a avaliação e não jogue nada fora. Confirme com o médico responsável.',
  },
  {
    id: 'v-ronda',
    fase: 'volta',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: () => 'Fazer uma ronda final em todos os quartos.',
    comoFazer:
      'Veja como está cada idoso e se a luz, a cama e os aparelhos do quarto funcionam. Registre tudo na Ronda.',
  },
  {
    id: 'v-familias',
    fase: 'volta',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: () => 'Avisar as famílias que a energia voltou.',
    comoFazer:
      'Mande uma mensagem geral e ligue para as famílias de quem precisou de atendimento. Diga se as visitas já voltaram ao normal.',
  },
  {
    id: 'v-repor',
    fase: 'volta',
    categoria: 'agua',
    diario: false,
    ...SEMPRE,
    texto: () => 'Repor o que foi usado: água, comida, diesel, pilhas e cilindros.',
    comoFazer:
      'Compare o que sobrou com as quantidades do Plano da Casa e faça uma lista de compras. Comece pelo que acabou primeiro.',
  },
  {
    id: 'v-anotar',
    fase: 'volta',
    categoria: 'equipe',
    diario: false,
    ...SEMPRE,
    texto: () => 'Anotar o que faltou e atualizar o Plano da Casa.',
    comoFazer:
      'Reúna a equipe por alguns minutos e pergunte o que funcionou e o que faltou. Mude o plano enquanto todos ainda lembram.',
  },
]

/** Passo pronto para a tela, com os números da casa. */
export type PassoDaCasa = Pick<Passo, 'id' | 'fase' | 'categoria' | 'diario' | 'comoFazer'> & {
  texto: string
  /** Texto completo da tag ("Por causa de: 3 idosos com oxigênio"), ou null. */
  porCausaDe: string | null
}

// Só para montar os textos sem casa: nenhum número dela aparece, porque esses passos têm textoSemCasa.
const CASA_VAZIA: Casa = {
  id: '',
  nome: '',
  responsavel: '',
  quartos: [],
  equipe: { manha: 0, tarde: 0, noite: 0 },
  estrutura: { gerador: false, dieselLitros: 0, caixaLitros: 0, fogao: 'gas', elevador: false },
  contatos: [],
  apagaoInicio: null,
  apagaoFim: null,
  atualizadoEm: '',
}

/** Passos de uma fase que valem para a casa, com os textos prontos. Sem casa, só os passos "sempre". */
export function passosDaCasa(casa: Casa | null, fase: Fase): PassoDaCasa[] {
  const calculo = calcular(casa ?? CASA_VAZIA)
  const soma = totais(casa ?? CASA_VAZIA)
  return PASSOS.filter(
    (passo) => passo.fase === fase && (casa ? passo.condicao(casa, calculo) : passo.condicao === sempre),
  ).map((passo) => ({
    id: passo.id,
    fase: passo.fase,
    categoria: passo.categoria,
    diario: passo.diario,
    comoFazer: passo.comoFazer,
    texto: !casa && passo.textoSemCasa ? passo.textoSemCasa : passo.texto(calculo, soma),
    porCausaDe: passo.porCausaDe(soma),
  }))
}

const DIARIOS = new Set(PASSOS.filter((passo) => passo.diario).map((passo) => passo.id))

/**
 * O último evento de cada passo; nos diários, só contam os eventos de hoje.
 * O passo está feito quando estado.get(id)?.feito é true.
 */
export function estadoDosPassos(eventos: EventoPasso[], agora: Date): Map<string, EventoPasso> {
  const hoje = agora.toDateString()
  const ultimos = new Map<string, EventoPasso>()
  for (const evento of eventos) {
    if (DIARIOS.has(evento.passo_id) && new Date(evento.criado_em).toDateString() !== hoje) continue
    const ultimo = ultimos.get(evento.passo_id)
    // compara como data: o Postgres e o aparelho escrevem o horário em formatos diferentes
    if (!ultimo || Date.parse(evento.criado_em) > Date.parse(ultimo.criado_em)) ultimos.set(evento.passo_id, evento)
  }
  return ultimos
}
