import type { ItemChecklist } from '../../lib/checklist'
import { lerJSON, salvarJSON } from '../../lib/storage'
import { calcular, type DadosPlano } from './calculo'
import { DIAS } from './constantes'

const PREFIXO = 'padrao-'

// Itens que saíram da lista já marcados (ex.: remédio desligado); voltam marcados se reaparecerem.
const CHAVE_MARCADOS = 'plano-marcados'

function itensPadrao(plano: DadosPlano) {
  const { dinheiro, powerBanks } = calcular(plano)
  const itens: [id: string, texto: string, mostrar?: boolean][] = [
    ['celulares', 'Carregar celulares'],
    ['lanternas', 'Separar lanternas e pilhas'],
    ['dinheiro', `Sacar ${dinheiro} em dinheiro`],
    ['power-banks', powerBanks === 1 ? 'Carregar o power bank' : `Carregar os ${powerBanks} power banks`],
    [
      'alimentos',
      plano.fogao === 'gas' ? 'Comprar alimentos não perecíveis' : 'Comprar alimentos que não precisam cozinhar',
    ],
    ['caixa-termica', 'Separar caixa térmica e gelo reutilizável', plano.remedio],
    ['racao', `Separar ração para ${DIAS} dias`, plano.pets > 0],
    ['contatos', 'Anotar contatos da família no papel'],
  ]
  return itens.filter(([, , mostrar = true]) => mostrar).map(([id, texto]) => ({ id: PREFIXO + id, texto }))
}

// Item do simulador que diz o mesmo que o item padrão "Sacar R$ … em dinheiro".
const DINHEIRO_SIMULADOR = 'Sacar dinheiro em espécie'

const normalizar = (texto: string) => texto.trim().toLocaleLowerCase('pt-BR')

/** Inclui, atualiza e retira os itens padrão conforme a calculadora, sem mexer nos demais nem nas marcações. */
export function sincronizarChecklist(lista: ItemChecklist[], plano: DadosPlano): ItemChecklist[] {
  const padrao = itensPadrao(plano)
  const textos = new Map(padrao.map(({ id, texto }) => [id, texto]))
  const marcados = new Set(lerJSON<string[]>(CHAVE_MARCADOS, []))

  const nova: ItemChecklist[] = []
  for (const item of lista) {
    const texto = textos.get(item.id)
    if (!item.id.startsWith(PREFIXO)) nova.push(item)
    else if (texto !== undefined) nova.push({ ...item, texto })
    else if (item.feito) marcados.add(item.id)
  }

  let posicao = 0
  for (const { id, texto } of padrao) {
    const atual = nova.findIndex((item) => item.id === id)
    if (atual >= 0) {
      posicao = atual + 1
    } else if (!nova.some((item) => normalizar(item.texto) === normalizar(texto))) {
      // (o simulador ou o usuário pode já ter adicionado um item com o mesmo texto)
      nova.splice(posicao++, 0, { id, texto, feito: marcados.delete(id), origem: 'padrao' })
    }
  }

  salvarJSON(CHAVE_MARCADOS, [...marcados])
  return juntarDinheiro(nova)
}

/** Fica só o item padrão, que tem o valor calculado; ele herda a marcação e o selo "Do simulador". */
function juntarDinheiro(lista: ItemChecklist[]): ItemChecklist[] {
  const repetido = lista.find((item) => item.origem === 'simulador' && item.texto === DINHEIRO_SIMULADOR)
  if (!repetido) return lista
  return lista
    .filter((item) => item !== repetido)
    .map((item) =>
      item.id === `${PREFIXO}dinheiro`
        ? { ...item, feito: item.feito || repetido.feito, origem: 'simulador' }
        : item,
    )
}
