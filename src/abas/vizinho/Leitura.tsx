import { useState } from 'react'
import { BotaoPrincipal, BotaoTexto, Card, Chip } from '../../components/ui'
import { apartamentosDe, type Condominio, type Missao } from './dados'
import { IconePessoa, IconeQr, IconeSetaEsquerda } from './icones'
import { QR_PATH } from './qr'

type Props = {
  condominio: Condominio
  missao: Missao
  /** Apartamento destacado (como o 302 do design); null = nenhum. */
  destacado: string | null
  aoVoltar: () => void
  aoEscolher: (apartamento: string, cartaoLido: boolean) => void
}

const CANTOS = [
  'top-0 left-0 border-t-4 border-l-4 rounded-tl-[10px]',
  'top-0 right-0 border-t-4 border-r-4 rounded-tr-[10px]',
  'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-[10px]',
  'bottom-0 right-0 border-b-4 border-r-4 rounded-br-[10px]',
]

export default function Leitura({ condominio, missao, destacado, aoVoltar, aoEscolher }: Props) {
  const [erro, setErro] = useState(false)
  // 3 colunas no design (Aurora); prédios maiores usam até 4
  const colunas = Math.min(condominio.aptos_por_andar, 4)

  function simularLeitura() {
    if (destacado) aoEscolher(destacado, true)
    else setErro(true)
  }

  return (
    <>
      <BotaoTexto onClick={aoVoltar} className="self-start">
        <IconeSetaEsquerda tamanho={16} />
        Voltar
      </BotaoTexto>

      <div className="flex flex-col gap-2.5">
        <Chip>{missao.titulo}</Chip>
        <h1 className="m-0 font-display text-[24px] leading-[1.15] font-extrabold tracking-[-0.01em]">
          Vá até o apartamento e leia o Cartão do Vizinho
        </h1>
      </div>

      <Card as="section" raio={22} className="flex flex-col items-center gap-3 p-[22px]">
        <div role="img" aria-label="Ilustração de um QR Code" className="relative p-4">
          <svg
            aria-hidden="true"
            width="160"
            height="160"
            viewBox="-1 -1 23 23"
            className="block shrink-0"
            shapeRendering="crispEdges"
          >
            <rect x="-1" y="-1" width="23" height="23" fill="#FFFFFF" />
            <path d={QR_PATH} fill="#2B2724" />
          </svg>
          {CANTOS.map((canto) => (
            <span key={canto} aria-hidden="true" className={`absolute size-8 border-sun ${canto}`} />
          ))}
        </div>
        <BotaoPrincipal onClick={simularLeitura} aria-describedby={erro ? 'erro-leitura' : undefined}>
          <IconeQr tamanho={22} />
          Simular leitura do cartão
        </BotaoPrincipal>
        {erro && (
          <p id="erro-leitura" role="alert" className="m-0 text-[14px] text-red-ink">
            Escolha o apartamento abaixo.
          </p>
        )}
      </Card>

      <section className="flex flex-col gap-2.5">
        <h2 className="m-0 font-display text-[18px] leading-[1.2] font-bold">Ou escolha o apartamento</h2>
        <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))` }}>
          {apartamentosDe(condominio).map(({ numero, moraSozinho }) => (
            <button
              key={numero}
              type="button"
              onClick={() => aoEscolher(numero, false)}
              aria-label={`Apartamento ${numero}${moraSozinho ? ', mora sozinho' : ''}`}
              aria-current={numero === destacado ? 'true' : undefined}
              className={`relative flex min-h-14 items-center justify-center gap-1.5 rounded-campo text-[20px] font-extrabold text-ink tabular-nums ${
                numero === destacado
                  ? 'border-2 border-sun bg-sun-soft'
                  : 'border-[1.5px] border-line-strong bg-surface'
              }`}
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
        <span className="inline-flex items-center gap-1.5 text-[14px] text-muted">
          <IconePessoa tamanho={16} />
          Mora sozinho
        </span>
      </section>
    </>
  )
}
