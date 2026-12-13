import { useLayoutEffect, useRef, useState } from 'react'
import { adicionarItemChecklist } from '../../lib/checklist'
import { useTelaCheia } from '../../lib/modo'
import { DILEMAS } from './dilemas'
import PainelAlerta from './PainelAlerta'
import {
  avancar,
  escolher,
  lerPartida,
  novaPartida,
  opcoesDaRodada,
  salvarPartida,
  type Partida,
} from './partida'
import Resultado from './Resultado'
import Simulador from './Simulador'

export default function Missao() {
  const telaCheia = useTelaCheia()
  const [partida, setPartida] = useState(lerPartida)
  const raiz = useRef<HTMLDivElement>(null)
  const secao = useRef<HTMLElement>(null)
  const mudou = useRef(false)

  const terminou = partida.rodada === DILEMAS.length

  // A cada etapa, leva a rolagem e o foco para a seção nova (o botão tocado some da tela).
  useLayoutEffect(() => {
    if (!mudou.current) return
    mudou.current = false
    secao.current?.focus({ preventScroll: true })
    // a rodada 1 começa no topo, com o painel de alerta
    const alvo = partida.rodada === 0 ? raiz : secao
    alvo.current?.scrollIntoView({ block: 'start' })
  }, [partida])

  function mudar(nova: Partida) {
    mudou.current = true
    setPartida(nova)
    salvarPartida(nova)
  }

  function aoEscolher(indice: number) {
    const { erro } = opcoesDaRodada(partida)[indice]
    if (erro) adicionarItemChecklist(erro.item, 'simulador')
    mudar(escolher(partida, indice))
  }

  return (
    <div ref={raiz} className={`flex flex-col gap-4 px-5 pb-5 ${telaCheia ? 'mx-auto max-w-[640px] pt-6' : 'pt-2'}`}>
      {terminou ? (
        <Resultado ref={secao} partida={partida} aoReiniciar={() => mudar(novaPartida())} />
      ) : (
        <>
          {!partida.escolha && <PainelAlerta />}
          <Simulador
            ref={secao}
            partida={partida}
            aoEscolher={aoEscolher}
            aoAvancar={() => mudar(avancar(partida))}
          />
        </>
      )}
    </div>
  )
}
