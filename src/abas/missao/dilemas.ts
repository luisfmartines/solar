export const BARRAS = ['energia', 'agua', 'seguranca', 'calma'] as const

export type Barra = (typeof BARRAS)[number]
export type Barras = Record<Barra, number>

export type Opcao = {
  texto: string
  efeitos: Partial<Barras>
  /** Só nas escolhas erradas: explicação e item que vai para o checklist. */
  erro?: { explicacao: string; item: string }
}

export type Dilema = {
  pergunta: string
  /** A primeira é a correta; a tela embaralha. */
  opcoes: Opcao[]
}

const GERADOR_FECHADO =
  'Gerador em lugar fechado acumula monóxido de carbono, um gás invisível e sem cheiro que pode matar.'

export const DILEMAS: Dilema[] = [
  {
    pergunta: 'Alerta G4: risco de apagão nas próximas 6 horas. O que você faz primeiro?',
    opcoes: [
      {
        texto: 'Carregar celulares e power bank e encher garrafas de água',
        efeitos: { energia: 20, agua: 20, calma: 10 },
      },
      {
        texto: 'Ficar lendo notícias e perguntando no grupo da família se é verdade',
        efeitos: { energia: -10, calma: -15 },
        erro: {
          explicacao: 'Ler notícias gasta bateria e aumenta a ansiedade. As horas de aviso servem para se preparar.',
          item: 'Carregar celulares e power bank',
        },
      },
      {
        texto: 'Ignorar. Nunca acontece nada.',
        efeitos: { energia: -20, agua: -25 },
        erro: {
          explicacao: 'Sem energia, a bomba do prédio para e a água pode acabar.',
          item: 'Encher garrafas de água',
        },
      },
    ],
  },
  {
    pergunta: 'Você não tem dinheiro em espécie. Tudo é no PIX.',
    opcoes: [
      {
        texto: 'Sacar dinheiro hoje, enquanto os caixas funcionam',
        efeitos: { seguranca: 10, calma: 15 },
      },
      {
        texto: 'Confiar que o PIX vai continuar funcionando',
        efeitos: { calma: -15 },
        erro: {
          explicacao: 'Sem energia e internet, PIX e cartão param. Só o dinheiro vivo funciona.',
          item: 'Sacar dinheiro em espécie',
        },
      },
      {
        texto: 'Deixar para sacar amanhã',
        efeitos: { calma: -10 },
        erro: {
          explicacao: 'Os caixas eletrônicos também dependem de energia.',
          item: 'Sacar dinheiro em espécie',
        },
      },
    ],
  },
  {
    pergunta: 'A luz caiu e está escurecendo.',
    opcoes: [
      {
        texto: 'Usar uma lanterna com pilhas',
        efeitos: { energia: 10, seguranca: 10 },
      },
      {
        texto: 'Acender várias velas espalhadas pela casa',
        efeitos: { seguranca: -20 },
        erro: {
          explicacao: 'Velas espalhadas aumentam o risco de incêndio.',
          item: 'Separar lanternas e pilhas',
        },
      },
      {
        texto: 'Usar a lanterna do celular a noite toda',
        efeitos: { energia: -20 },
        erro: {
          explicacao: 'A lanterna do celular drena a bateria que você vai precisar para se comunicar.',
          item: 'Separar lanternas e pilhas',
        },
      },
    ],
  },
  {
    pergunta: 'Seu vizinho idoso usa concentrador de oxigênio, e a luz acabou.',
    opcoes: [
      {
        texto: 'Ir até lá, ver se ele tem cilindro reserva e ligar para o SAMU (192) se houver falta de ar',
        efeitos: { seguranca: 15, calma: 10 },
      },
      {
        texto: 'Esperar a luz voltar',
        efeitos: { seguranca: -20 },
        erro: {
          explicacao: 'Quem depende de aparelho médico não pode esperar.',
          item: 'Anotar contatos da família no papel',
        },
      },
      {
        texto: 'Ligar o aparelho numa extensão improvisada',
        efeitos: { seguranca: -20 },
        erro: {
          explicacao: 'Ligações improvisadas podem causar choque e incêndio.',
          item: 'Combinar com os vizinhos um plano para quem usa aparelho médico',
        },
      },
    ],
  },
  {
    pergunta: 'Segundo dia sem luz. A geladeira está desligada.',
    opcoes: [
      {
        texto: 'Manter a porta fechada e consumir primeiro o que estraga mais rápido',
        efeitos: { seguranca: 5, calma: 10 },
      },
      {
        texto: 'Abrir toda hora para conferir',
        efeitos: { calma: -10 },
        erro: {
          explicacao: 'Cada abertura deixa o frio escapar e a comida estraga mais rápido.',
          item: 'Comprar alimentos que não precisam cozinhar',
        },
      },
      {
        texto: 'Comer o que estiver com cheiro estranho para não desperdiçar',
        efeitos: { seguranca: -15 },
        erro: {
          explicacao: 'Comida estragada pode causar intoxicação, e os hospitais estarão sobrecarregados.',
          item: 'Comprar alimentos que não precisam cozinhar',
        },
      },
    ],
  },
  {
    pergunta: 'Um vizinho emprestou um gerador a combustível.',
    opcoes: [
      {
        texto: 'Usar do lado de fora, longe de portas e janelas',
        efeitos: { energia: 15, seguranca: 10 },
      },
      {
        texto: 'Usar na garagem fechada, para ninguém roubar',
        efeitos: { seguranca: -25 },
        erro: { explicacao: GERADOR_FECHADO, item: 'Usar gerador só ao ar livre' },
      },
      {
        texto: 'Usar dentro da sala, perto das tomadas',
        efeitos: { seguranca: -25 },
        erro: { explicacao: GERADOR_FECHADO, item: 'Usar gerador só ao ar livre' },
      },
    ],
  },
]
