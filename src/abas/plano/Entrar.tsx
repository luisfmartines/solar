import { useRef, useState, type FormEvent } from 'react'
import { LAR_AURORA, type Casa, type Vinculo } from '../../casa/dados'
import { buscarCasa, criarCasa } from '../../casa/vinculo'
import { BotaoPrincipal, BotaoSecundario } from '../../components/ui'

// mesmos estilos do formulário de 3-3
const campo =
  'box-border h-14 w-full rounded-campo border-[1.5px] border-line-strong bg-surface px-4 text-[17px] text-ink'
const rotulo = 'text-[16px] font-bold'
const erroCls = 'm-0 text-[14px] text-red-ink'
const h2 = 'm-0 font-display text-[20px] leading-[1.2] font-bold'

export const MAX_QUARTOS = 60

type Props = {
  /** nova = a casa acabou de ser criada e ainda não tem as fichas dos quartos. */
  aoEntrar: (casa: Casa, papel: Vinculo['papel'], nova?: boolean) => void
}

/** 2-0: o gestor cadastra a casa e o cuidador entra com o código. */
export default function Entrar({ aoEntrar }: Props) {
  const [nome, setNome] = useState('')
  const [responsavel, setResponsavel] = useState('')
  const [quartos, setQuartos] = useState('')
  const [erroCriar, setErroCriar] = useState<{ campo: string; texto: string } | null>(null)
  const [criando, setCriando] = useState(false)

  const [codigo, setCodigo] = useState('')
  const [erroCodigo, setErroCodigo] = useState<string | null>(null)
  const [buscando, setBuscando] = useState(false)

  const refs = {
    nome: useRef<HTMLInputElement>(null),
    responsavel: useRef<HTMLInputElement>(null),
    quartos: useRef<HTMLInputElement>(null),
  }
  const refCodigo = useRef<HTMLInputElement>(null)

  function falhar(campoId: keyof typeof refs, texto: string) {
    setErroCriar({ campo: campoId, texto })
    refs[campoId].current?.focus()
  }

  async function criar(e: FormEvent) {
    e.preventDefault()
    if (criando) return
    const numQuartos = Number(quartos)
    if (!nome.trim()) return falhar('nome', 'Dê um nome para a casa.')
    if (!responsavel.trim()) return falhar('responsavel', 'Informe o responsável.')
    if (!Number.isInteger(numQuartos) || numQuartos < 1 || numQuartos > MAX_QUARTOS)
      return falhar('quartos', `Informe de 1 a ${MAX_QUARTOS} quartos.`)
    setErroCriar(null)
    setCriando(true)
    try {
      aoEntrar(await criarCasa({ nome: nome.trim(), responsavel: responsavel.trim(), numQuartos }), 'gestor', true)
    } catch (erro) {
      setErroCriar({ campo: 'geral', texto: (erro as Error).message })
      setCriando(false)
    }
  }

  async function entrarComCodigo(e: FormEvent) {
    e.preventDefault()
    if (buscando) return
    if (!codigo.trim()) {
      setErroCodigo('Informe o código que o gestor passou.')
      refCodigo.current?.focus()
      return
    }
    setErroCodigo(null)
    setBuscando(true)
    try {
      const casa = await buscarCasa(codigo)
      if (casa) aoEntrar(casa, 'cuidador')
      else {
        setErroCodigo('Não achamos uma casa com esse código.')
        refCodigo.current?.focus()
      }
    } catch (erro) {
      setErroCodigo((erro as Error).message)
    } finally {
      setBuscando(false)
    }
  }

  const erroDe = (campoId: string) => (erroCriar?.campo === campoId ? erroCriar.texto : null)

  const campoTexto = (
    id: keyof typeof refs,
    label: string,
    valor: string,
    mudar: (v: string) => void,
    placeholder: string,
    numero = false,
  ) => {
    const erro = erroDe(id)
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={`casa-${id}`} className={rotulo}>
          {label}
        </label>
        <input
          ref={refs[id]}
          id={`casa-${id}`}
          type="text"
          inputMode={numero ? 'numeric' : undefined}
          placeholder={placeholder}
          value={valor}
          onChange={(e) => {
            mudar(e.target.value)
            if (erro) setErroCriar(null)
          }}
          aria-invalid={!!erro}
          aria-describedby={erro ? `erro-${id}` : undefined}
          className={campo}
        />
        {erro && (
          <p id={`erro-${id}`} className={erroCls}>
            {erro}
          </p>
        )}
      </div>
    )
  }

  return (
    <>
      <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em]">Sua casa</h1>

      <form noValidate onSubmit={criar} className="flex flex-col gap-5">
        <h2 className={h2}>Sou gestor: cadastrar a casa</h2>
        {campoTexto('nome', 'Nome da casa', nome, setNome, 'Ex.: Lar Bem Viver')}
        {campoTexto('responsavel', 'Responsável', responsavel, setResponsavel, 'Ex.: Ana, gestora')}
        {campoTexto('quartos', 'Número de quartos', quartos, setQuartos, 'Ex.: 12', true)}
        {erroDe('geral') && (
          <p role="alert" className={erroCls}>
            {erroDe('geral')}
          </p>
        )}
        <BotaoPrincipal type="submit" disabled={criando}>
          {criando ? 'Criando…' : 'Criar casa'}
        </BotaoPrincipal>
      </form>

      <div className="h-px bg-line" />

      <form noValidate onSubmit={entrarComCodigo} className="flex flex-col gap-2">
        <h2 className={`${h2} mb-2.5`}>Sou cuidador: entrar com o código</h2>
        <label htmlFor="casa-codigo" className={rotulo}>
          Código da casa
        </label>
        <input
          ref={refCodigo}
          id="casa-codigo"
          type="text"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="Ex.: lar-bem-viver-k3f9"
          value={codigo}
          onChange={(e) => {
            setCodigo(e.target.value)
            if (erroCodigo) setErroCodigo(null)
          }}
          aria-invalid={!!erroCodigo}
          aria-describedby={erroCodigo ? 'erro-codigo' : undefined}
          className={campo}
        />
        {erroCodigo && (
          <p id="erro-codigo" role="alert" className={erroCls}>
            {erroCodigo}
          </p>
        )}
        <BotaoSecundario type="submit" disabled={buscando} className="mt-2.5">
          {buscando ? 'Procurando…' : 'Entrar'}
        </BotaoSecundario>
      </form>

      <div className="h-px bg-line" />

      {/* funciona sem internet; com internet, o useCasa troca esta cópia pela versão do Supabase */}
      <BotaoSecundario onClick={() => aoEntrar(LAR_AURORA, 'gestor')}>
        <span>
          Usar a casa de demonstração <span className="whitespace-nowrap">({LAR_AURORA.nome})</span>
        </span>
      </BotaoSecundario>
    </>
  )
}
