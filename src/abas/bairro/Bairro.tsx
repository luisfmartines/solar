import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { IconeMapa } from '../../components/icones'
import StatusBadge from '../../components/StatusBadge'
import { useTelaCheia } from '../../lib/modo'
import { IconeMao, IconeTipo } from './icones'
import { useAjudas } from './ajudas'
import Mapa from './Mapa'
import { PONTOS, ROTULOS, type TipoPonto } from './pontos'
import { NovoCard, RedeAjuda } from './Rede'

type Filtro = 'todos' | TipoPonto
type Vista = 'mapa' | 'rede'

const FILTROS: Filtro[] = ['todos', 'energia', 'agua', 'farmacia', 'hospital', 'oxigenio', 'abrigo']

const COR_ICONE_FILTRO: Record<TipoPonto, string> = {
  energia: 'text-pin-energia-ink',
  agua: 'text-pin-agua-ink',
  farmacia: 'text-pin-farmacia-ink',
  hospital: 'text-red-ink',
  oxigenio: 'text-ink',
  abrigo: 'text-pin-abrigo-ink',
}

function Filtros({ filtro, aoMudar, telaCheia }: { filtro: Filtro; aoMudar: (f: Filtro) => void; telaCheia: boolean }) {
  return (
    <div
      role="group"
      aria-label="Filtros do mapa"
      className={
        telaCheia
          ? 'absolute top-4 right-4 left-4 z-[1000] flex gap-2 overflow-x-auto'
          : 'flex shrink-0 gap-2 overflow-x-auto px-5'
      }
    >
      {FILTROS.map((f) => {
        const ativo = f === filtro
        return (
          <button
            key={f}
            type="button"
            aria-pressed={ativo}
            onClick={() => aoMudar(f)}
            className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilula px-3.5 text-[15px] font-bold whitespace-nowrap ${
              ativo ? 'border-0 bg-ink text-surface' : 'border-[1.5px] border-line-strong bg-surface text-ink'
            }`}
          >
            {f !== 'todos' && (
              <span className={`flex ${ativo ? '' : COR_ICONE_FILTRO[f]}`}>
                <IconeTipo tipo={f} tamanho={18} />
              </span>
            )}
            {f === 'todos' ? 'Todos' : ROTULOS[f]}
          </button>
        )
      })}
    </div>
  )
}

/** Seletor "Mapa | Rede de ajuda", no estilo do grupo "Modo celular / Tela cheia". */
function SeletorVista({ vista, aoMudar }: { vista: Vista; aoMudar: (v: Vista) => void }) {
  const opcoes = [
    { vista: 'mapa', rotulo: 'Mapa', icone: <IconeMapa tamanho={16} /> },
    { vista: 'rede', rotulo: 'Rede de ajuda', icone: <IconeMao tamanho={16} /> },
  ] as const
  return (
    <div className="shrink-0 px-5">
      <div role="group" aria-label="O que mostrar" className="inline-flex rounded-pilula bg-sand p-[3px]">
        {opcoes.map((o) => (
          <button
            key={o.vista}
            type="button"
            aria-pressed={vista === o.vista}
            onClick={() => aoMudar(o.vista)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-pilula px-3 text-[13px] font-bold whitespace-nowrap ${
              vista === o.vista ? 'bg-surface text-ink shadow-[0_1px_3px_rgba(43,39,36,0.18)]' : 'bg-transparent text-muted'
            }`}
          >
            {o.icone}
            {o.rotulo}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Bairro() {
  const telaCheia = useTelaCheia()
  const [params] = useSearchParams()
  const calibrar = params.get('calibrar') === '1'
  const [vista, setVista] = useState<Vista>('mapa')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null)
  const [novoCard, setNovoCard] = useState(false)
  const { ajudas, publicar, remover } = useAjudas()

  const pontos = filtro === 'todos' ? PONTOS : PONTOS.filter((p) => p.tipo === filtro)
  const selecionado = pontos.find((p) => p.id === selecionadoId)

  function mudarFiltro(f: Filtro) {
    setFiltro(f)
    setSelecionadoId(null)
  }

  const mapa = (
    <Mapa
      pontos={pontos}
      selecionado={selecionado}
      aoSelecionar={setSelecionadoId}
      larguraPopup={telaCheia ? 300 : 280}
      calibrar={calibrar}
    />
  )

  const formulario = (
    <NovoCard
      aoPublicar={(a) => {
        publicar(a)
        setNovoCard(false)
      }}
      aoCancelar={() => setNovoCard(false)}
    />
  )
  const rede = (
    <RedeAjuda ajudas={ajudas} aoRemover={remover} aoNovoCard={() => setNovoCard(true)} telaCheia={telaCheia} />
  )

  if (telaCheia) {
    return (
      <div className="flex h-full flex-wrap gap-6 px-8 py-6">
        <section
          aria-label="Mapa do bairro"
          className="relative min-h-[420px] min-w-0 flex-[999_1_560px] overflow-hidden rounded-secao border border-line"
        >
          {mapa}
          <Filtros filtro={filtro} aoMudar={mudarFiltro} telaCheia />
        </section>
        <aside className="flex min-w-0 flex-[1_1_380px] flex-col gap-[18px] overflow-auto">
          {novoCard ? formulario : rede}
        </aside>
      </div>
    )
  }

  // No celular, o formulário de 3-3 ocupa a tela toda (a barra de abas continua).
  if (novoCard) {
    return <div className="flex min-h-full flex-col px-5 pt-2 pb-5">{formulario}</div>
  }

  return (
    <div className={`flex flex-col gap-3 pt-1 ${vista === 'mapa' ? 'h-full' : 'min-h-full'}`}>
      <div className="shrink-0 px-5">
        <StatusBadge textoOffline="mapa salvo no aparelho" />
      </div>
      <SeletorVista vista={vista} aoMudar={setVista} />
      {vista === 'mapa' ? (
        <>
          <Filtros filtro={filtro} aoMudar={mudarFiltro} telaCheia={false} />
          <section aria-label="Mapa do bairro" className="relative min-h-[280px] flex-1 overflow-hidden">
            {mapa}
          </section>
        </>
      ) : (
        rede
      )}
    </div>
  )
}
