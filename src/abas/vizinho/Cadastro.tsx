import { useRef, useState, type FormEvent } from 'react'
import { BotaoPrincipal, BotaoSecundario, BotaoTexto } from '../../components/ui'
import { AURORA, apartamentosDe, type Condominio } from './dados'
import { IconePessoa, IconeSetaEsquerda } from './icones'
import { buscarCondominio, criarCondominio } from './vinculo'

// mesmos estilos do formulário de 3-3
const campo =
  'box-border h-14 w-full rounded-campo border-[1.5px] border-line-strong bg-surface px-4 text-[17px] text-ink'
const rotulo = 'text-[16px] font-bold'
const erroCls = 'm-0 text-[14px] text-red-ink'
const h1 = 'm-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.01em]'
const h2 = 'm-0 font-display text-[20px] leading-[1.2] font-bold'

type CadastroProps = {
  aoEntrar: (condominio: Condominio, sindico: boolean) => void
}

/** Quem ainda não tem condomínio: síndico cria, morador entra com o código. */
export function Cadastro({ aoEntrar }: CadastroProps) {
  const [nome, setNome] = useState('')
  const [sindico, setSindico] = useState('')
  const [andares, setAndares] = useState('')
  const [aptos, setAptos] = useState('')
  const [erroCriar, setErroCriar] = useState<{ campo: string; texto: string } | null>(null)
  const [criando, setCriando] = useState(false)

  const [codigo, setCodigo] = useState('')
  const [erroCodigo, setErroCodigo] = useState<string | null>(null)
  const [buscando, setBuscando] = useState(false)

  const refs = {
    nome: useRef<HTMLInputElement>(null),
    sindico: useRef<HTMLInputElement>(null),
    andares: useRef<HTMLInputElement>(null),
    aptos: useRef<HTMLInputElement>(null),
    codigo: useRef<HTMLInputElement>(null),
  }

  function falhar(campoId: keyof typeof refs, texto: string) {
    setErroCriar({ campo: campoId, texto })
    refs[campoId].current?.focus()
  }

  async function criar(e: FormEvent) {
    e.preventDefault()
    if (criando) return
    const nAndares = Number(andares)
    const nAptos = Number(aptos)
    if (!nome.trim()) return falhar('nome', 'Informe o nome do condomínio.')
    if (!sindico.trim()) return falhar('sindico', 'Informe o seu nome.')
    if (!Number.isInteger(nAndares) || nAndares < 1 || nAndares > 40)
      return falhar('andares', 'Use um número de 1 a 40.')
    if (!Number.isInteger(nAptos) || nAptos < 1 || nAptos > 8) return falhar('aptos', 'Use um número de 1 a 8.')
    setErroCriar(null)
    setCriando(true)
    try {
      const condominio = await criarCondominio({
        nome: nome.trim(),
        sindico: sindico.trim(),
        andares: nAndares,
        aptos_por_andar: nAptos,
      })
      aoEntrar(condominio, true)
    } catch (erro) {
      setErroCriar({ campo: 'geral', texto: (erro as Error).message })
      setCriando(false)
    }
  }

  async function entrarComCodigo(e: FormEvent) {
    e.preventDefault()
    if (buscando) return
    if (!codigo.trim()) {
      setErroCodigo('Informe o código que o síndico passou.')
      refs.codigo.current?.focus()
      return
    }
    setErroCodigo(null)
    setBuscando(true)
    try {
      const condominio = await buscarCondominio(codigo)
      if (condominio) aoEntrar(condominio, false)
      else {
        setErroCodigo('Nenhum condomínio com esse código.')
        refs.codigo.current?.focus()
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
    extra: { placeholder?: string; numero?: boolean } = {},
  ) => {
    const erro = erroDe(id)
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={`cad-${id}`} className={rotulo}>
          {label}
        </label>
        <input
          ref={refs[id]}
          id={`cad-${id}`}
          type="text"
          inputMode={extra.numero ? 'numeric' : undefined}
          placeholder={extra.placeholder}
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
      <div className="flex flex-col gap-2.5">
        <h1 className={h1}>Seu condomínio</h1>
        <p className="m-0 text-[16px] leading-[1.4] text-muted">
          Os moradores pedem ajuda enquanto há internet. No apagão, os vizinhos voluntários atendem os pedidos.
        </p>
      </div>

      <form noValidate onSubmit={criar} className="flex flex-col gap-5">
        <h2 className={h2}>Sou síndico: criar condomínio</h2>
        {campoTexto('nome', 'Nome do condomínio', nome, setNome, { placeholder: 'Ex.: Residencial Bela Vista' })}
        {campoTexto('sindico', 'Seu nome', sindico, setSindico)}
        <div className="flex gap-2.5">
          <div className="flex-[1_1_0]">
            {campoTexto('andares', 'Andares', andares, setAndares, { placeholder: 'Ex.: 4', numero: true })}
          </div>
          <div className="flex-[1_1_0]">
            {campoTexto('aptos', 'Aptos por andar', aptos, setAptos, { placeholder: 'Ex.: 3', numero: true })}
          </div>
        </div>
        {erroDe('geral') && (
          <p role="alert" className={erroCls}>
            {erroDe('geral')}
          </p>
        )}
        <BotaoPrincipal type="submit" disabled={criando}>
          {criando ? 'Criando…' : 'Criar condomínio'}
        </BotaoPrincipal>
      </form>

      <div className="h-px bg-line" />

      <form noValidate onSubmit={entrarComCodigo} className="flex flex-col gap-2">
        <h2 className={`${h2} mb-2.5`}>Já tem um código?</h2>
        <label htmlFor="cad-codigo" className={rotulo}>
          Código do condomínio
        </label>
        <input
          ref={refs.codigo}
          id="cad-codigo"
          type="text"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="Ex.: residencial-bela-vista-k3f9"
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
          <p id="erro-codigo" className={erroCls}>
            {erroCodigo}
          </p>
        )}
        <BotaoSecundario type="submit" disabled={buscando} className="mt-2.5">
          {buscando ? 'Procurando…' : 'Entrar com código'}
        </BotaoSecundario>
      </form>

      <div className="h-px bg-line" />

      <div className="flex flex-col gap-2.5">
        <p className="m-0 text-[14px] text-muted">Para testar a demonstração:</p>
        <BotaoSecundario onClick={() => aoEntrar(AURORA, false)}>Entrar no {AURORA.nome}</BotaoSecundario>
      </div>
    </>
  )
}

type EscolherAptoProps = {
  condominio: Condominio
  aoEscolher: (apartamento: string) => void
  aoVoltar: () => void
}

/** Depois de entrar no condomínio: de qual apartamento é quem usa o app. */
export function EscolherApto({ condominio, aoEscolher, aoVoltar }: EscolherAptoProps) {
  const apartamentos = apartamentosDe(condominio)
  const colunas = Math.min(condominio.aptos_por_andar, 4)
  return (
    <>
      <BotaoTexto onClick={aoVoltar} className="self-start">
        <IconeSetaEsquerda tamanho={16} />
        Voltar
      </BotaoTexto>
      <div className="flex flex-col gap-2.5">
        <h1 className={h1}>Qual é o seu apartamento?</h1>
        <p className="m-0 text-[16px] leading-[1.4] text-muted">{condominio.nome}</p>
      </div>
      {/* mesma grade de 4-2 */}
      <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))` }}>
        {apartamentos.map(({ numero, moraSozinho }) => (
          <button
            key={numero}
            type="button"
            onClick={() => aoEscolher(numero)}
            aria-label={`Apartamento ${numero}${moraSozinho ? ', mora sozinho' : ''}`}
            className="relative flex min-h-14 items-center justify-center gap-1.5 rounded-campo border-[1.5px] border-line-strong bg-surface text-[20px] font-extrabold text-ink tabular-nums"
          >
            {numero}
            {moraSozinho && (
              <span className="flex text-muted">
                <IconePessoa tamanho={16} />
              </span>
            )}
          </button>
        ))}
      </div>
    </>
  )
}
