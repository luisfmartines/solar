import { useLayoutEffect, useRef, type ReactNode } from 'react'

/** Largura do mockup (390px) também em tela cheia; padding do <main> do mockup. */
export default function Coluna({ tela, children }: { tela: string; children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null)
  // o AppShell só zera a rolagem ao trocar de aba; aqui zera ao trocar de tela
  useLayoutEffect(() => {
    raiz.current?.closest('main')?.scrollTo(0, 0)
  }, [tela])
  return (
    <div ref={raiz} className="mx-auto flex min-h-full max-w-[390px] flex-col gap-4 px-5 pt-2 pb-5">
      {children}
    </div>
  )
}
