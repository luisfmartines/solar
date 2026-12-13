import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Aba } from '../lib/abas'
import { TelaCheiaContext, useTelaPequena, type Modo } from '../lib/modo'
import { lerJSON, salvarJSON } from '../lib/storage'
import StatusBadge from './StatusBadge'
import TabBar from './TabBar'
import ViewToggle from './ViewToggle'

type Props = {
  aba: Aba
  /** Ignora a escolha salva (rota /painel). Escolher "Modo celular" volta para a aba. */
  sempreTelaCheia?: boolean
  children: ReactNode
}

export default function AppShell({ aba, sempreTelaCheia = false, children }: Props) {
  const [modoSalvo, setModoSalvo] = useState<Modo>(() =>
    lerJSON<Modo>('modo', 'celular') === 'cheia' ? 'cheia' : 'celular',
  )
  const telaPequena = useTelaPequena()
  const navigate = useNavigate()

  const modo: Modo = sempreTelaCheia ? 'cheia' : modoSalvo
  const telaCheia = !telaPequena && modo === 'cheia'

  function mudarModo(novo: Modo) {
    setModoSalvo(novo)
    salvarJSON('modo', novo)
    if (sempreTelaCheia && novo === 'celular') navigate(`/?aba=${aba}`)
  }

  // a key zera a rolagem ao trocar de aba
  const conteudo = (
    <main key={aba} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
      {children}
    </main>
  )

  if (telaCheia) {
    return (
      <TelaCheiaContext value={true}>
        <div className="flex h-dvh flex-col overflow-hidden bg-bg">
          <header className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-3 border-b border-line bg-surface px-8 py-3.5">
            <div className="font-display text-[34px] leading-none font-extrabold tracking-[-0.035em]">Solar</div>
            <TabBar aba={aba} variante="cheia" />
            <div className="ml-auto flex items-center gap-3">
              <StatusBadge textoOffline={aba === 'bairro' ? 'mapa salvo no aparelho' : undefined} />
              <ViewToggle modo={modo} aoMudar={mudarModo} />
            </div>
          </header>
          {conteudo}
        </div>
      </TelaCheiaContext>
    )
  }

  return (
    <TelaCheiaContext value={false}>
      <div className="flex h-dvh items-center justify-center bg-bg">
        <div className="relative flex h-full w-full flex-col overflow-hidden bg-bg sm:h-[844px] sm:max-h-full sm:w-[390px] sm:rounded-secao sm:ring-1 sm:ring-line">
          <header className="flex shrink-0 items-center justify-between gap-3 px-5 pt-3.5 pb-2.5">
            <div className="font-display text-[30px] leading-none font-extrabold tracking-[-0.035em]">Solar</div>
            {!telaPequena && <ViewToggle modo={modo} aoMudar={mudarModo} />}
          </header>
          {conteudo}
          <TabBar aba={aba} variante="celular" />
        </div>
      </div>
    </TelaCheiaContext>
  )
}
