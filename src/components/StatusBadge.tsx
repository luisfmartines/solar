import { useOnline } from '../lib/useOnline'
import { IconeOffline, IconeOnline } from './icones'

type Props = {
  /** Complemento mostrado só quando offline: "mapa salvo no aparelho" → "Offline — mapa salvo no aparelho". */
  textoOffline?: string
}

export default function StatusBadge({ textoOffline }: Props) {
  const online = useOnline()
  return (
    <span
      role="status"
      className={`inline-flex h-8 items-center gap-1.5 rounded-pilula px-3 text-[14px] font-bold whitespace-nowrap ${
        online ? 'bg-green-soft text-green-ink' : 'bg-red-soft text-red-ink'
      }`}
    >
      {online ? <IconeOnline tamanho={18} /> : <IconeOffline tamanho={18} />}
      {online ? 'Online' : textoOffline ? `Offline — ${textoOffline}` : 'Offline'}
    </span>
  )
}
