import { createContext, useContext, useSyncExternalStore } from 'react'

export type Modo = 'celular' | 'cheia'

export const TelaCheiaContext = createContext(false)

/** true quando o AppShell está no layout de tela cheia. */
export const useTelaCheia = () => useContext(TelaCheiaContext)

const consulta = window.matchMedia('(width < 640px)')

function assinar(avisar: () => void) {
  consulta.addEventListener('change', avisar)
  return () => consulta.removeEventListener('change', avisar)
}

/** true em telas menores que 640px. */
export const useTelaPequena = () => useSyncExternalStore(assinar, () => consulta.matches)
