import type { Ref } from 'react'
import { BotaoPrincipal, BotaoSecundario, Card } from '../../components/ui'
import { IconeCheck, IconeRecarregar, IconeSeta } from './icones'
import Medidores from './Medidores'
import { perfil, type Partida } from './partida'

type Props = { ref: Ref<HTMLElement>; partida: Partida; aoReiniciar: () => void }

export default function Resultado({ ref, partida, aoReiniciar }: Props) {
  const { titulo, texto } = perfil(partida.barras)
  return (
    <>
      <section
        ref={ref}
        tabIndex={-1}
        aria-label="Resultado"
        className="flex scroll-mt-2 flex-col gap-1.5 rounded-secao-sm bg-sun-soft p-[18px] outline-none"
      >
        <span className="text-[14px] font-bold text-muted">Seu perfil</span>
        <h1 className="font-display text-[36px] leading-[1.15] font-extrabold tracking-[-0.01em]">{titulo}</h1>
        <p className="mb-2.5 text-[16px] leading-[1.5]">{texto}</p>
        <Medidores barras={partida.barras} />
      </section>

      <Card as="section" className="flex flex-col gap-2.5 p-[18px]">
        <h2 className="font-display text-[20px] leading-[1.2] font-bold">Adicionados ao seu plano</h2>
        {partida.itens.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {partida.itens.map((item) => (
              <li key={item} className="flex min-h-11 items-center gap-3 text-[16px] font-semibold">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-soft text-green-ink">
                  <IconeCheck tamanho={18} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[16px] leading-[1.5] text-muted">Nenhum item novo. Você mandou bem.</p>
        )}
      </Card>

      <div className="flex flex-col gap-2.5">
        <BotaoPrincipal to="/?aba=plano">
          Ver meu plano
          <IconeSeta />
        </BotaoPrincipal>
        <BotaoSecundario onClick={aoReiniciar}>
          <IconeRecarregar />
          Jogar de novo
        </BotaoSecundario>
      </div>
    </>
  )
}
