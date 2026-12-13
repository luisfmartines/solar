import type { ComponentType } from 'react'
import { IconeAgua, IconeHistorias, IconeMaoLevantada, IconeMural, IconePortaVisita, IconePowerBank } from './icones'

/** Apartamento usado pela missão do mural, que não passa pela leitura do cartão. */
export const PORTARIA = 'Portaria'

/** "Apto 302" ou "Portaria". */
export const rotuloApto = (apartamento: string) => (apartamento === PORTARIA ? PORTARIA : `Apto ${apartamento}`)

/** Linha da tabela "condominios" do Supabase. */
export type Condominio = {
  id: string
  nome: string
  sindico: string
  andares: number
  aptos_por_andar: number
  mora_sozinho: string[]
}

/** Condomínio de demonstração: também existe no banco (banco.sql), mas funciona sem ele. */
export const AURORA: Condominio = {
  id: 'aurora',
  nome: 'Edifício Aurora',
  sindico: 'Síndico do Aurora',
  andares: 4,
  aptos_por_andar: 3,
  mora_sozinho: ['102', '302', '401'],
}

export type Apartamento = { numero: string; moraSozinho: boolean }

/** 101, 102… do 1º andar até o último (andar 12, apto 1 = "1201"). */
export function apartamentosDe(condominio: Condominio): Apartamento[] {
  const lista: Apartamento[] = []
  for (let andar = 1; andar <= condominio.andares; andar++)
    for (let n = 1; n <= condominio.aptos_por_andar; n++) {
      const numero = String(andar * 100 + n)
      lista.push({ numero, moraSozinho: condominio.mora_sozinho.includes(numero) })
    }
  return lista
}

export type MissaoId = 'visitar' | 'agua' | 'powerbank' | 'mural' | 'historias' | 'atender_pedido'

export type Missao = {
  id: MissaoId
  /** Como o voluntário vê (textos do design). */
  titulo: string
  /** Como o morador pede, em "Pedir ajuda"; sem isso a missão não pode ser pedida. */
  pedido?: string
  Icone: ComponentType<{ tamanho?: number }>
}

export const MISSOES: Record<MissaoId, Missao> = {
  visitar: {
    id: 'visitar',
    titulo: 'Visitar quem mora sozinho',
    pedido: 'Receber uma visita',
    Icone: IconePortaVisita,
  },
  agua: { id: 'agua', titulo: 'Levar água', pedido: 'Receber água', Icone: IconeAgua },
  powerbank: {
    id: 'powerbank',
    titulo: 'Emprestar power bank por 1 hora',
    pedido: 'Um power bank por 1 hora',
    Icone: IconePowerBank,
  },
  historias: {
    id: 'historias',
    titulo: 'Roda de histórias com as crianças',
    pedido: 'Roda de histórias para as crianças',
    Icone: IconeHistorias,
  },
  // tarefa do prédio: sempre disponível, ninguém precisa pedir
  mural: { id: 'mural', titulo: 'Atualizar o mural da portaria', Icone: IconeMural },
  // volta a um apartamento que ficou "Precisa de algo"
  atender_pedido: { id: 'atender_pedido', titulo: 'Atender pedido', Icone: IconeMaoLevantada },
}

/** O que o morador pode pedir, na ordem do design. */
export const MISSOES_PEDIVEIS: Missao[] = [MISSOES.visitar, MISSOES.agua, MISSOES.powerbank, MISSOES.historias]

export const missaoPorId = (id: string): Missao => MISSOES[id as MissaoId] ?? MISSOES.atender_pedido

/** Conteúdo do QR Code do Cartão do Vizinho. */
export const textoQr = (condominioId: string, apartamento: string) => `solar:${condominioId}:${apartamento}`
