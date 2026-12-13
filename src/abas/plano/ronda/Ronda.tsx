import { useState, type ReactNode } from 'react'
import { POSTO, type Casa, type RondaId } from '../../../casa/dados'
import { naoEnviados, type StatusRonda } from '../../../casa/fila'
import type { useCasa } from '../../../casa/useCasa'
import Coluna from '../Coluna'
import ComoFoi from './ComoFoi'
import EscolherQuarto from './EscolherQuarto'
import RondaInicio from './RondaInicio'
import { rondaPorId } from './rondas'
import Salvo from './Salvo'

type Tela =
  | { nome: 'inicio' }
  | { nome: '2-6'; ronda: RondaId; destacado: string | null }
  | { nome: '2-7'; ronda: RondaId; quarto: string; voltarPara: Tela }
  | { nome: '2-8'; clientId: string }

const INICIO: Tela = { nome: 'inicio' }

type Props = {
  casa: Casa
  /** O useCasa do Plano: chamar de novo aqui abriria outra sincronização. */
  dados: ReturnType<typeof useCasa>
  /** Seletor "Plano | Ronda", só no início. */
  seletor: ReactNode
  aoImprimir: () => void
}

/** Telas 2-5 a 2-8. */
export default function Ronda({ casa, dados, seletor, aoImprimir }: Props) {
  const [tela, setTela] = useState<Tela>(INICIO)
  const voltarAoInicio = () => setTela(INICIO)

  // o posto não está na grade de 2-6: vai direto para 2-7
  const abrir = (ronda: RondaId, quarto: string | null) =>
    setTela(
      quarto === POSTO
        ? { nome: '2-7', ronda, quarto, voltarPara: INICIO }
        : { nome: '2-6', ronda, destacado: quarto },
    )

  async function salvar(t: Extract<Tela, { nome: '2-7' }>, status: StatusRonda, observacao: string) {
    const ronda = await dados.registrarRonda({ quarto: t.quarto, ronda_id: t.ronda, status, observacao })
    setTela(ronda ? { nome: '2-8', clientId: ronda.client_id } : INICIO)
  }

  let conteudo
  switch (tela.nome) {
    case 'inicio':
      conteudo = (
        <>
          {seletor}
          <RondaInicio
            casa={casa}
            turno={dados.turno}
            qtdHoje={dados.qtdRondasHoje}
            qtdNaFila={naoEnviados(dados.filaRondas).length}
            pendentes={dados.pendentes}
            statusDoQuarto={dados.statusDoQuarto}
            aoEscolherRonda={(ronda) => abrir(ronda, ronda === 'quadro' ? POSTO : null)}
            aoEscolherPendente={(quarto) => abrir('atender', quarto)}
            aoImprimir={aoImprimir}
          />
        </>
      )
      break
    case '2-6':
      conteudo = (
        <EscolherQuarto
          casa={casa}
          ronda={rondaPorId(tela.ronda)}
          destacado={tela.destacado}
          aoVoltar={voltarAoInicio}
          aoEscolher={(quarto) => setTela({ nome: '2-7', ronda: tela.ronda, quarto, voltarPara: tela })}
        />
      )
      break
    case '2-7':
      conteudo = (
        <ComoFoi
          ronda={rondaPorId(tela.ronda)}
          quarto={tela.quarto}
          aoVoltar={() => setTela(tela.voltarPara)}
          aoSalvar={(status, observacao) => salvar(tela, status, observacao)}
        />
      )
      break
    case '2-8': {
      const item = dados.filaRondas.find((r) => r.client_id === tela.clientId)
      conteudo = item && <Salvo item={item} aoVoltar={voltarAoInicio} />
      break
    }
  }

  return <Coluna tela={tela.nome}>{conteudo}</Coluna>
}
