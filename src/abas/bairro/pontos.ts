export type TipoPonto = 'energia' | 'agua' | 'farmacia' | 'hospital' | 'oxigenio' | 'abrigo'

export type Ponto = {
  id: string
  tipo: TipoPonto
  nome: string
  rua: string
  descricao: string
  /** Posição em pixels na imagem public/mapa-bairro.png (0 = esquerda). Use ?calibrar=1 para medir. */
  x: number
  /** Posição em pixels na imagem public/mapa-bairro.png (0 = topo). */
  y: number
}

export const ROTULOS: Record<TipoPonto, string> = {
  energia: 'Energia',
  agua: 'Água',
  farmacia: 'Farmácia',
  hospital: 'Hospital',
  oxigenio: 'Oxigênio',
  abrigo: 'Abrigo',
}

/** Traços (atributo d) dos ícones de cada tipo, copiados de 3-1. Também usados no HTML dos pinos. */
export const TRACOS_TIPO: Record<TipoPonto, string[]> = {
  energia: ['M13 2L4 14h7l-1 8 9-12h-7z'],
  agua: ['M12 3c3.5 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.8 6-11z'],
  farmacia: ['M10.5 20.5a4.95 4.95 0 0 1-7-7l6-6a4.95 4.95 0 0 1 7 7z', 'M8.5 8.5l7 7'],
  hospital: ['M12 5v14M5 12h14'],
  oxigenio: ['M9 7h6v13H9zM10 7V4h4v3'],
  abrigo: ['M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5'],
}

/** Tamanho em pixels de public/mapa-bairro.png. */
export const LARGURA_MAPA = 2742
export const ALTURA_MAPA = 1439

// x e y em lugares reais da imagem (padaria, farmácias, praças, escola). Ajuste com ?calibrar=1.
export const PONTOS: Ponto[] = [
  {
    id: 'comercio-gerador',
    tipo: 'energia',
    nome: 'Comércio com gerador',
    rua: 'Avenida do Oratório',
    descricao: 'Mercado com gerador próprio. Dá para comprar o básico e carregar o celular.',
    x: 1047,
    y: 338,
  },
  {
    id: 'ponto-recarga',
    tipo: 'energia',
    nome: 'Ponto de recarga',
    rua: 'Rua Pascoal Ranieri Mazzilli',
    descricao: 'Tomadas ligadas a painel solar. Traga o seu cabo para carregar celular e lanterna.',
    x: 1311,
    y: 628,
  },
  {
    id: 'agua-1',
    tipo: 'agua',
    nome: 'Ponto de água',
    rua: 'Rua Arnaldo Pedroso D’Horta',
    descricao: 'Caixa d’água com torneira aberta ao público. Traga garrafas ou baldes limpos.',
    x: 711,
    y: 639,
  },
  {
    id: 'agua-2',
    tipo: 'agua',
    nome: 'Ponto de água',
    rua: 'Rua Engenheiro Sá Freire',
    descricao: 'Distribuição de água potável em galões. Limite de 5 litros por pessoa.',
    x: 2693,
    y: 947,
  },
  {
    id: 'farmacia-1',
    tipo: 'farmacia',
    nome: 'Farmácia',
    rua: 'Avenida do Oratório',
    descricao: 'Funciona com gerador e mantém remédios refrigerados. Aceita só dinheiro.',
    x: 1956,
    y: 894,
  },
  {
    id: 'farmacia-2',
    tipo: 'farmacia',
    nome: 'Farmácia',
    rua: 'Avenida Morais Costa',
    descricao: 'Atende em horário reduzido, das 8h às 14h. Tem insulina e remédios de uso contínuo.',
    x: 515,
    y: 321,
  },
  {
    id: 'abrigo-1',
    tipo: 'abrigo',
    nome: 'Abrigo da escola',
    rua: 'Rua Coronel Antônio de Sá Barreto',
    descricao: 'Quadra coberta com colchonetes, água e luz de emergência. Aberto dia e noite.',
    x: 862,
    y: 1341,
  },
  {
    id: 'abrigo-2',
    tipo: 'abrigo',
    nome: 'Abrigo da escola',
    rua: 'Rua José Ferreira Paz',
    descricao: 'Salas de aula abertas para famílias. Prioridade para idosos e crianças.',
    x: 1054,
    y: 862,
  },
  {
    id: 'posto-diesel',
    tipo: 'energia',
    nome: 'Posto com diesel',
    rua: 'Avenida Professor Luiz Ignácio Anhaia Mello',
    descricao: 'Vende diesel em galão para gerador. Aceita só dinheiro.',
    // TODO calibrar com ?calibrar=1
    x: 2043,
    y: 212,
  },
  {
    id: 'upa-24h',
    tipo: 'hospital',
    nome: 'UPA 24h',
    rua: 'Avenida da Casa Grande',
    descricao: 'Funciona com gerador e mantém o atendimento de emergência dia e noite.',
    // TODO calibrar com ?calibrar=1
    x: 2235,
    y: 745,
  },
  {
    id: 'hospital-1',
    tipo: 'hospital',
    nome: 'Hospital',
    rua: 'Rua São Roque',
    descricao: 'Tem gerador e atendimento de emergência. Procure aqui os casos graves.',
    // TODO calibrar com ?calibrar=1
    x: 1596,
    y: 319,
  },
  {
    id: 'oxigenio-1',
    tipo: 'oxigenio',
    nome: 'Distribuidora de oxigênio',
    rua: 'Rua Fioravante Zampol',
    descricao: 'Recarga de cilindros de oxigênio. Tem fila, com prioridade para casas de idosos.',
    // TODO calibrar com ?calibrar=1
    x: 2022,
    y: 1064,
  },
]
