import type { ComponentType } from 'react'
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom'
import Bairro from './abas/bairro/Bairro'
import Missao from './abas/missao/Missao'
import Painel from './abas/plano/Painel'
import Plano from './abas/plano/Plano'
import Vizinho from './abas/vizinho/Vizinho'
import AppShell from './components/AppShell'
import { lerAba, type Aba } from './lib/abas'

const PAGINAS: Record<Aba, ComponentType> = {
  missao: Missao,
  plano: Plano,
  bairro: Bairro,
  vizinho: Vizinho,
}

function Inicio() {
  const [params] = useSearchParams()
  const aba = lerAba(params.get('aba'))
  const Pagina = PAGINAS[aba]
  return (
    <AppShell aba={aba}>
      <Pagina />
    </AppShell>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route
        path="/painel"
        element={
          <AppShell aba="plano" sempreTelaCheia>
            <Painel />
          </AppShell>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
