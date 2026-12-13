import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Icone, IconeAlerta } from '../../components/icones'
import { Aviso, BotaoPrincipal, BotaoSecundario } from '../../components/ui'
import type { Ajuda, ModoAjuda, TipoAjuda } from './ajudas'
import { IconeFechar, IconeMao } from './icones'
import { RUAS } from './ruas'


// Ícones copiados de 3-2/3-4/3-3.
const TIPOS: Record<TipoAjuda, { rotulo: string; icone: ReactNode }> = {
  agua: { rotulo: 'Água', icone: <path d="M12 3c3.5 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.8 6-11z" /> },
  celular: {
    rotulo: 'Carregar celular',
    icone: (
      <>
        <rect x="3" y="7" width="16" height="10" rx="2" />
        <path d="M22 11v2M7 10v4M11 10v4" />
      </>
    ),
  },
  'energia-medica': { rotulo: 'Energia para aparelho médico', icone: <path d="M13 2L4 14h7l-1 8 9-12h-7z" /> },
  alimento: { rotulo: 'Alimento', icone: <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2 1-3 3.5-3 7h3" /> },
  remedio: {
    rotulo: 'Remédio',
    icone: (
      <>
        <path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l6-6a4.95 4.95 0 0 1 7 7z" />
        <path d="M8.5 8.5l7 7" />
      </>
    ),
  },
  visita: {
    rotulo: 'Visita/companhia',
    icone: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" />
      </>
    ),
  },
  // Tipos da casa de idosos: mesmo traço (24px, stroke 2) dos ícones acima.
  voluntario: {
    rotulo: 'Voluntário para a casa',
    icone: (
      <>
        <circle cx="12" cy="7" r="3.5" />
        <path d="M5 21a7 7 0 0 1 14 0" />
      </>
    ),
  },
  diesel: {
    rotulo: 'Diesel para gerador',
    icone: <path d="M6 3h8l4 4v14H6zM9 3v3h4M12 11c1.5 2 2.5 3.2 2.5 4.5a2.5 2.5 0 0 1-5 0c0-1.3 1-2.5 2.5-4.5z" />,
  },
  oxigenio: { rotulo: 'Cilindro de oxigênio', icone: <path d="M9 7h6v13H9zM10 7V4h4v3" /> },
  gelo: {
    rotulo: 'Gelo para remédios',
    icone: <path d="M12 2v20M4 7l16 10M20 7L4 17M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5" />,
  },
}
const ORDEM_TIPOS = Object.keys(TIPOS) as TipoAjuda[]


/** Relógio que avança a cada 30 s, para "há X min". */
function useAgora() {
  const [agora, setAgora] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 30_000)
    return () => clearInterval(id)
  }, [])
  return agora
}

function tempoDesde(criadoEm: number, agora: number) {
  const min = Math.floor((agora - criadoEm) / 60_000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.floor(h / 24)
  return d === 1 ? 'há 1 dia' : `há ${d} dias`
}

const IconeRelogio = () => (
  <Icone tamanho={14}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icone>
)

const IconeMais = () => (
  <Icone tamanho={22}>
    <path d="M12 5v14M5 12h14" />
  </Icone>
)

function CardAjuda({ ajuda, agora, aoRemover }: { ajuda: Ajuda; agora: number; aoRemover: () => void }) {
  const tipo = TIPOS[ajuda.tipo]
  return (
    <article className="flex items-center gap-3.5 rounded-card-sm border border-line bg-surface px-4 py-3.5">
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-full ${
          ajuda.modo === 'posso' ? 'bg-green-soft text-green-ink' : 'bg-orange-soft text-orange-ink'
        }`}
      >
        <Icone tamanho={22}>{tipo.icone}</Icone>
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="m-0 text-[18px] leading-[1.25] font-bold">{tipo.rotulo}</h3>
        <p className="m-0 text-[14px] text-muted">{ajuda.rua}</p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-muted">
        <IconeRelogio />
        {tempoDesde(ajuda.criadoEm, agora)}
      </span>
      {ajuda.doUsuario && (
        <button
          type="button"
          aria-label={`Remover card ${tipo.rotulo}`}
          onClick={aoRemover}
          className="-my-2 -mr-2 flex size-11 shrink-0 items-center justify-center border-0 text-muted"
        >
          <IconeFechar tamanho={20} />
        </button>
      )}
    </article>
  )
}

const SECOES = [
  { modo: 'posso', titulo: 'Posso ajudar', cor: 'text-green-ink', icone: <IconeMao tamanho={22} /> },
  { modo: 'preciso', titulo: 'Preciso de ajuda', cor: 'text-orange-ink', icone: <IconeAlerta tamanho={22} /> },
] as const

type RedeProps = {
  ajudas: Ajuda[]
  aoRemover: (id: string) => void
  aoNovoCard: () => void
  telaCheia: boolean
}

/** Lista da rede: 3-2 no celular, coluna da direita de 3-4 em tela cheia. */
export function RedeAjuda({ ajudas, aoRemover, aoNovoCard, telaCheia }: RedeProps) {
  const agora = useAgora()
  const ordenadas = [...ajudas].sort((a, b) => b.criadoEm - a.criadoEm)

  const secoes = SECOES.map((s) => {
    const cards = ordenadas.filter((a) => a.modo === s.modo)
    if (cards.length === 0) return null
    return (
      <section key={s.modo} className="flex flex-col gap-2.5">
        <h2 className={`m-0 flex items-center gap-2 text-[18px] font-extrabold ${s.cor}`}>
          {s.icone}
          {s.titulo}
        </h2>
        {cards.map((a) => (
          <CardAjuda key={a.id} ajuda={a} agora={agora} aoRemover={() => aoRemover(a.id)} />
        ))}
      </section>
    )
  })

  if (telaCheia) {
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 font-display text-[24px] leading-[1.2] font-bold">Rede de ajuda do bairro</h2>
          <BotaoPrincipal largura="auto" onClick={aoNovoCard}>
            <IconeMais />
            Novo card
          </BotaoPrincipal>
        </div>
        {secoes}
      </>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-5 pb-5">
      <h1 className="m-0 font-display text-[24px] leading-[1.15] font-extrabold tracking-[-0.01em]">
        Rede de ajuda do bairro
      </h1>
      {secoes}
      <BotaoPrincipal onClick={aoNovoCard} className="mt-auto">
        <IconeMais />
        Novo card
      </BotaoPrincipal>
    </div>
  )
}

type NovoCardProps = {
  aoPublicar: (a: Omit<Ajuda, 'id' | 'criadoEm' | 'doUsuario'>) => void
  aoCancelar: () => void
}

/** Formulário de 3-3. */
export function NovoCard({ aoPublicar, aoCancelar }: NovoCardProps) {
  const [modo, setModo] = useState<ModoAjuda>('posso')
  const [tipo, setTipo] = useState<TipoAjuda>('agua')
  const [rua, setRua] = useState('')
  const [erro, setErro] = useState(false)
  const campoRua = useRef<HTMLInputElement>(null)

  function enviar(e: FormEvent) {
    e.preventDefault()
    const limpa = rua.trim()
    if (!limpa) {
      setErro(true)
      campoRua.current?.focus()
      return
    }
    aoPublicar({ modo, tipo, rua: limpa })
  }

  const opcoesModo = [
    { valor: 'posso', rotulo: 'Posso ajudar', icone: <IconeMao tamanho={20} /> },
    { valor: 'preciso', rotulo: 'Preciso de ajuda', icone: <IconeAlerta tamanho={20} /> },
  ] as const

  const campo =
    'box-border h-14 w-full rounded-campo border-[1.5px] border-line-strong bg-surface px-4 text-[17px] text-ink'

  return (
    <div className="flex flex-1 flex-col gap-4">
      <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em]">Novo card</h1>
      <form noValidate onSubmit={enviar} className="flex flex-1 flex-col gap-5">
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2.5 p-0 text-[16px] font-bold">Você quer</legend>
          <div className="flex gap-2.5">
            {opcoesModo.map((o) => {
              const ativo = modo === o.valor
              return (
                <label
                  key={o.valor}
                  className={`flex min-h-[52px] flex-[1_1_0] cursor-pointer items-center justify-center gap-2 rounded-campo px-3 text-[16px] font-bold ${
                    ativo ? 'border-2 border-sun bg-sun-soft' : 'border-[1.5px] border-line-strong bg-surface'
                  }`}
                >
                  <input
                    type="radio"
                    name="modo"
                    checked={ativo}
                    onChange={() => setModo(o.valor)}
                    className="m-0 size-5 accent-ink"
                  />
                  {o.icone}
                  {o.rotulo}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="tipo" className="text-[16px] font-bold">
            Tipo de ajuda
          </label>
          <div className="relative">
            <select
              id="tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoAjuda)}
              className={`${campo} appearance-none pr-12`}
            >
              {ORDEM_TIPOS.map((t) => (
                <option key={t} value={t}>
                  {TIPOS[t].rotulo}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute top-4 right-4 flex">
              <Icone tamanho={24}>
                <path d="M6 9l6 6 6-6" />
              </Icone>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="rua" className="text-[16px] font-bold">
            Rua
          </label>
          <input
            ref={campoRua}
            id="rua"
            type="text"
            placeholder={`Ex.: ${RUAS[0]}`}
            value={rua}
            onChange={(e) => {
              setRua(e.target.value)
              if (erro && e.target.value.trim()) setErro(false)
            }}
            aria-invalid={erro}
            aria-describedby={erro ? 'erro-rua' : undefined}
            className={campo}
          />
          {erro && (
            <p id="erro-rua" className="m-0 text-[14px] text-red-ink">
              Informe a rua.
            </p>
          )}
        </div>

        <div role="note">
          <Aviso
            icone={
              <Icone tamanho={24}>
                <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
              </Icone>
            }
          >
            Por segurança, não informe nomes, telefones ou condições de saúde.
          </Aviso>
        </div>

        <div className="mt-auto flex flex-col gap-2.5">
          <BotaoPrincipal type="submit">Publicar</BotaoPrincipal>
          <BotaoSecundario onClick={aoCancelar}>Cancelar</BotaoSecundario>
        </div>
      </form>
    </div>
  )
}
