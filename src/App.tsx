import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import AtlasPage from './pages/AtlasPage'
import ComparePage from './pages/ComparePage'
import DexPage from './pages/DexPage'
import FavoritesPage from './pages/FavoritesPage'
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
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
