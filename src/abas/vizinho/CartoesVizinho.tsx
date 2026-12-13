import { useMemo } from 'react'
import { createPortal } from 'react-dom'
import QRCode from 'qrcode'
import { Icone } from '../../components/icones'
import { apartamentosDe, textoQr, type Condominio } from './dados'
import './impressao.css'

/** Quadradinhos do QR no mesmo formato do mockup ("Mx yh1v1h-1z"), com 1 módulo de margem. */
function desenharQr(texto: string) {
  // nível L: "solar:aurora:101" cabe na versão 1 (21×21), o tamanho do mockup
  const { size, data } = QRCode.create(texto, { errorCorrectionLevel: 'L' }).modules
  let d = ''
  for (let linha = 0; linha < size; linha++)
    for (let coluna = 0; coluna < size; coluna++) if (data[linha * size + coluna]) d += `M${coluna} ${linha}h1v1h-1z`
  return { tamanho: size, d }
}

const POR_FOLHA = 12

/** Folhas A4 com 12 cartões cada (4-5). Ficam escondidas na tela e só aparecem ao imprimir. */
export default function CartoesVizinho({ condominio }: { condominio: Condominio }) {
  const folhas = useMemo(() => {
    const cartoes = apartamentosDe(condominio).map(({ numero }) => ({
      numero,
      qr: desenharQr(textoQr(condominio.id, numero)),
    }))
    const lista = []
    for (let i = 0; i < cartoes.length; i += POR_FOLHA) lista.push(cartoes.slice(i, i + POR_FOLHA))
    return lista
  }, [condominio])

  // direto no <body>, para a impressão poder esconder o #root inteiro
  return createPortal(
    <div className="cartoes-vizinho hidden print:block">
      {folhas.map((cartoes, i) => (
        <div
          key={i}
          className={`flex h-[297mm] w-[210mm] flex-col gap-3.5 overflow-hidden bg-white p-10 font-sans text-[#111111] ${i < folhas.length - 1 ? 'break-after-page' : ''}`}
        >
          <header className="flex items-center justify-between gap-4">
            <h1 className="m-0 font-display text-[20px] font-extrabold">Solar — Cartões do Vizinho</h1>
            <span className="inline-flex items-center gap-1.5 text-[14px]">
              <Icone tamanho={18}>
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <path d="M8.1 8.1L20 20M8.1 15.9L20 4" />
              </Icone>
              Recorte na linha pontilhada
            </span>
          </header>
          <div className="grid flex-1 grid-cols-3 grid-rows-4 border-t-[1.5px] border-l-[1.5px] border-dashed border-[#111111]">
            {cartoes.map(({ numero, qr }) => (
              <div
                key={numero}
                className="flex flex-col items-center justify-center gap-1.5 border-r-[1.5px] border-b-[1.5px] border-dashed border-[#111111] px-4 py-3.5 text-center"
              >
                <span className="text-[14px] font-bold">
                  {condominio.nome} — Apto {numero}
                </span>
                <span className="font-display text-[30px] leading-none font-extrabold">{numero}</span>
                <svg
                  aria-hidden="true"
                  width="104"
                  height="104"
                  viewBox={`-1 -1 ${qr.tamanho + 2} ${qr.tamanho + 2}`}
                  className="block shrink-0"
                  shapeRendering="crispEdges"
                >
                  <rect x="-1" y="-1" width={qr.tamanho + 2} height={qr.tamanho + 2} fill="#FFFFFF" />
                  <path d={qr.d} fill="#111111" />
                </svg>
                <span className="text-[12px] leading-[1.35]">
                  Guarde este cartão por dentro da porta ou na geladeira.
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>,
    document.body,
  )
}
