import { lerJSON, salvarJSON } from '../../lib/storage'
import * as C from './constantes'

export type DadosPlano = {
  adultos: number
  criancas: number
  pets: number
  remedio: boolean
  fogao: 'eletrico' | 'gas'
}

const CHAVE = 'plano'

// as respostas iniciais são as de design/2-1-calculadora.dc.html
const INICIAL: DadosPlano = { adultos: 2, criancas: 1, pets: 1, remedio: true, fogao: 'eletrico' }

export const lerPlano = (): DadosPlano => ({ ...INICIAL, ...lerJSON<Partial<DadosPlano>>(CHAVE, {}) })

export const salvarPlano = (plano: DadosPlano) => salvarJSON(CHAVE, plano)

export function calcular({ adultos, criancas, pets }: DadosPlano) {
  const pessoas = adultos + criancas
  const lanternas = Math.max(C.LANTERNAS_MINIMO, adultos * C.LANTERNAS_POR_ADULTO)
  const reais = adultos * C.DINHEIRO_POR_ADULTO + criancas * C.DINHEIRO_POR_CRIANCA
  return {
    agua: (pessoas * C.AGUA_POR_PESSOA_DIA + pets * C.AGUA_POR_PET_DIA) * C.DIAS,
    refeicoes: pessoas * C.REFEICOES_POR_PESSOA_DIA * C.DIAS,
    lanternas,
    pilhas: lanternas * C.PILHAS_POR_LANTERNA,
    velas: C.VELAS,
    powerBanks: adultos * C.POWER_BANKS_POR_ADULTO,
    dinheiro: `R$ ${reais.toLocaleString('pt-BR')}`,
    /** Complemento das refeições; vazio quando não há pet. */
    racao: pets > 0 ? ` + ração para ${C.DIAS} dias` : '',
  }
}

export const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios)
