import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import AtlasPage from './pages/AtlasPage'
import DexPage from './pages/DexPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="atlas" element={<AtlasPage />} />
        <Route path="dex" element={<DexPage />} />
        <Route path="dex/:id" element={<DexPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
