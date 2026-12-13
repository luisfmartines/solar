import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ImageOverlay, MapContainer, Marker, useMap, useMapEvents } from 'react-leaflet'
import { IconeCheck, IconeFechar, IconeLocal, IconeLoja, IconeTipo } from './icones'
import { ALTURA_MAPA, LARGURA_MAPA, ROTULOS, TRACOS_TIPO, type Ponto, type TipoPonto } from './pontos'

/** Cores dos pinos (LEIA-ME): borda e ícone. */
const CORES: Record<TipoPonto, { borda: string; icone: string }> = {
  energia: { borda: '#E0A000', icone: '#7A5500' },
  agua: { borda: '#3B82B5', icone: '#245F87' },
  farmacia: { borda: '#3F8F55', icone: '#2C6B3D' },
  hospital: { borda: '#A3261C', icone: '#A3261C' },
  oxigenio: { borda: '#685F57', icone: '#2B2724' },
  abrigo: { borda: '#EE8A3C', icone: '#9A4A10' },
}

// Imagem em pixels: no CRS.Simple, lat cresce para cima, então y da imagem vira ALTURA - lat.
const LIMITES = L.latLngBounds([0, 0], [ALTURA_MAPA, LARGURA_MAPA])
const paraLatLng = (p: Ponto) => L.latLng(ALTURA_MAPA - p.y, p.x)

function svg(tipo: TipoPonto, tamanho: number) {
  const tracos = TRACOS_TIPO[tipo].map((d) => `<path d="${d}"/>`).join('')
  return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0">${tracos}</svg>`
}

// HTML dos pinos copiado de 3-1 (normal: 40px; selecionado: 52px amarelo).
function criarIcone(tipo: TipoPonto, selecionado: boolean) {
  const { borda, icone } = CORES[tipo]
  const tamanho = selecionado ? 52 : 40
  const estilo = selecionado
    ? 'width: 52px; height: 52px; box-sizing: border-box; border-radius: 50%; background: #F5B82E; border: 4px solid #FFFFFF; color: #2B2724; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 3px #2B2724, 0 4px 10px rgba(43,39,36,0.3); cursor: pointer'
    : `width: 40px; height: 40px; box-sizing: border-box; border-radius: 50%; background: #FFFFFF; border: 3px solid ${borda}; color: ${icone}; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(43,39,36,0.25); cursor: pointer`
  return L.divIcon({
    className: '',
    html: `<div style="${estilo}">${svg(tipo, selecionado ? 24 : 20)}</div>`,
    iconSize: [tamanho, tamanho],
    iconAnchor: [tamanho / 2, tamanho / 2],
  })
}

const TIPOS = Object.keys(CORES) as TipoPonto[]
const ICONES = Object.fromEntries(
  TIPOS.map((t) => [t, { normal: criarIcone(t, false), selecionado: criarIcone(t, true) }]),
) as Record<TipoPonto, { normal: L.DivIcon; selecionado: L.DivIcon }>

/** Zoom em que a imagem cobre o mapa inteiro, sem sobrar fundo. */
function zoomCobrir(mapa: L.Map) {
  const { x, y } = mapa.getSize()
  return Math.log2(Math.max(x / LARGURA_MAPA, y / ALTURA_MAPA))
}

/** Ajusta zoom mínimo ao tamanho do mapa e acompanha mudanças de tamanho. */
function AjusteImagem() {
  const mapa = useMap()
  useEffect(() => {
    const ajustar = (inicio: boolean) => {
      mapa.invalidateSize({ pan: false })
      const minimo = zoomCobrir(mapa)
      if (inicio) mapa.setView(LIMITES.getCenter(), minimo, { animate: false })
      else if (mapa.getZoom() < minimo) mapa.setZoom(minimo, { animate: false })
      else mapa.panInsideBounds(LIMITES, { animate: false })
      // por último: com o zoom abaixo do mínimo, setMinZoom faria um zoom animado, que quebra se o mapa sair da tela
      mapa.setMinZoom(minimo)
    }
    ajustar(true)
    const observador = new ResizeObserver(() => ajustar(false))
    observador.observe(mapa.getContainer())
    return () => observador.disconnect()
  }, [mapa])
  return null
}

type Posicao = { x: number; y: number; largura: number; altura: number }

function posicaoNaTela(mapa: L.Map, ponto: Ponto | undefined): Posicao | null {
  if (!ponto) return null
  const { x, y } = mapa.latLngToContainerPoint(paraLatLng(ponto))
  const tamanho = mapa.getSize()
  return { x, y, largura: tamanho.x, altura: tamanho.y }
}

/** Acompanha onde o pino selecionado está na tela e trata os toques no mapa. */
function Eventos({
  selecionado,
  aoMover,
  aoTocar,
}: {
  selecionado: Ponto | undefined
  aoMover: (p: Posicao | null) => void
  aoTocar: (e: L.LeafletMouseEvent) => void
}) {
  const mapa = useMapEvents({
    click: aoTocar,
    move: () => atualizar(),
    zoom: () => atualizar(),
    resize: () => atualizar(),
  })

  function atualizar() {
    aoMover(posicaoNaTela(mapa, selecionado))
  }

  useEffect(() => {
    aoMover(posicaoNaTela(mapa, selecionado))
  }, [selecionado, mapa, aoMover])

  return null
}

type Props = {
  pontos: Ponto[]
  selecionado: Ponto | undefined
  aoSelecionar: (id: string | null) => void
  /** 280 no celular (3-1), 300 em tela cheia (3-4). */
  larguraPopup: number
  calibrar: boolean
}

export default function Mapa({ pontos, selecionado, aoSelecionar, larguraPopup, calibrar }: Props) {
  const [posicao, setPosicao] = useState<Posicao | null>(null)
  const [coordenadas, setCoordenadas] = useState<{ x: number; y: number } | null>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const [alturaPopup, setAlturaPopup] = useState(0)

  // Mede o popup depois que ele aparece, para saber se cabe acima do pino.
  useLayoutEffect(() => {
    const altura = popupRef.current?.offsetHeight ?? 0
    if (altura !== alturaPopup) setAlturaPopup(altura)
  }, [selecionado, posicao, alturaPopup])

  function aoTocar(e: L.LeafletMouseEvent) {
    aoSelecionar(null)
    if (calibrar) {
      const coord = { x: Math.round(e.latlng.lng), y: Math.round(ALTURA_MAPA - e.latlng.lat) }
      setCoordenadas(coord)
      console.log(`x: ${coord.x}, y: ${coord.y}`)
    }
  }

  // O popup fica centrado no pino, mas sem sair do mapa; a seta continua apontando para o pino.
  const margem = 8
  const esquerda = posicao
    ? Math.min(Math.max(posicao.x - larguraPopup / 2, margem), posicao.largura - larguraPopup - margem)
    : 0
  // Acima do pino, como no design; se não couber, vai para baixo (o lado com mais espaço).
  const distancia = 38
  const espacoAcima = posicao ? posicao.y - distancia - margem : 0
  const espacoAbaixo = posicao ? posicao.altura - posicao.y - distancia - margem : 0
  const abaixo = alturaPopup > espacoAcima && espacoAbaixo > espacoAcima
  const vertical = !posicao
    ? {}
    : abaixo
      ? { top: posicao.y + distancia }
      : { bottom: posicao.altura - posicao.y + distancia }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <MapContainer
        crs={L.CRS.Simple}
        bounds={LIMITES}
        maxBounds={LIMITES}
        maxBoundsViscosity={1}
        minZoom={-5}
        maxZoom={1}
        zoomSnap={0}
        zoomDelta={0.5}
        zoomControl={false}
        attributionControl={false}
        className="absolute inset-0"
        style={{ background: '#EFE4D1' }}
      >
        <ImageOverlay url="/mapa-bairro.png" bounds={LIMITES} />
        <AjusteImagem />
        <Eventos selecionado={selecionado} aoMover={setPosicao} aoTocar={aoTocar} />
        {pontos.map((p) => {
          const ativo = p.id === selecionado?.id
          return (
            <Marker
              key={p.id}
              position={paraLatLng(p)}
              icon={ativo ? ICONES[p.tipo].selecionado : ICONES[p.tipo].normal}
              zIndexOffset={ativo ? 1000 : 0}
              title={`${ROTULOS[p.tipo]}: ${p.nome}${ativo ? ', selecionado' : ''}`}
              eventHandlers={{ click: () => aoSelecionar(p.id) }}
            />
          )
        })}
      </MapContainer>

      {selecionado && posicao && (
        <div
          ref={popupRef}
          role="dialog"
          aria-label={selecionado.nome}
          className="absolute z-[1000] flex flex-col gap-1.5 rounded-card-sm bg-surface py-3.5 pr-2 pl-4 shadow-[0_8px_24px_rgba(43,39,36,0.2)]"
          style={{ left: esquerda, width: larguraPopup, ...vertical }}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-sun-soft text-ink">
              {selecionado.id === 'comercio-gerador' ? (
                <IconeLoja tamanho={18} />
              ) : (
                <IconeTipo tipo={selecionado.tipo} tamanho={18} />
              )}
            </span>
            <strong className="flex-1 text-[17px] leading-[1.2]">{selecionado.nome}</strong>
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => aoSelecionar(null)}
              className="-my-2 flex size-11 items-center justify-center border-0 text-muted"
            >
              <IconeFechar tamanho={20} />
            </button>
          </div>
          <div className="flex items-center gap-1.5 pr-2 text-[14px] text-muted">
            <IconeLocal tamanho={16} />
            {selecionado.rua}
          </div>
          <p className="m-0 pr-2 text-[15px] leading-[1.4]">{selecionado.descricao}</p>
          <span className="inline-flex h-[30px] items-center gap-1.5 self-start rounded-pilula bg-green-soft px-2.5 text-[14px] font-bold text-green-ink">
            <IconeCheck tamanho={16} />
            Funciona durante o apagão
          </span>
          <span
            aria-hidden="true"
            className={`absolute size-4 rotate-45 bg-surface ${abaixo ? '-top-2' : '-bottom-2'}`}
            style={{ left: posicao.x - esquerda - 8 }}
          />
        </div>
      )}

      {calibrar && (
        <div
          role="status"
          className="absolute bottom-2 left-2 z-[1000] inline-flex h-11 items-center rounded-pilula bg-ink px-3.5 text-[15px] font-bold whitespace-nowrap text-surface"
        >
          {coordenadas ? `x: ${coordenadas.x} · y: ${coordenadas.y}` : 'Calibração: toque no mapa'}
        </div>
      )}

      <div className="absolute right-2 bottom-2 z-[1000] rounded-lg bg-[rgba(255,255,255,0.9)] px-2 py-[3px] text-[12px] text-[#4A433D]">
        © colaboradores do OpenStreetMap
      </div>
    </div>
  )
}
