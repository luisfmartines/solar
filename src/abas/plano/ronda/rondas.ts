import type { ComponentType } from 'react'
import { RONDAS, type RondaId, type TipoRonda } from '../../../casa/dados'
import { IconeAgua, IconeRonda } from '../icones'
import { IconeFrasco, IconeMaoLevantada, IconeOxigenio, IconePosicao, IconeQuadro } from './icones'

export const ICONES_RONDA: Record<RondaId, ComponentType<{ tamanho?: number }>> = {
  rotina: IconeRonda,
  posicao: IconePosicao,
  agua: IconeAgua,
  oxigenio: IconeOxigenio,
  remedio: IconeFrasco,
  quadro: IconeQuadro,
  atender: IconeMaoLevantada,
}

export const rondaPorId = (id: RondaId): TipoRonda => RONDAS.find((ronda) => ronda.id === id) ?? RONDAS[0]
