import { lazy, Suspense } from 'react'
import { Outlet, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import ErrorBoundary from './components/ui/ErrorBoundary'
import Skeleton from './components/ui/Skeleton'

const HomePage = lazy(() => import('./pages/HomePage'))
const AtlasPage = lazy(() => import('./pages/AtlasPage'))
const DexPage = lazy(() => import('./pages/DexPage'))
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'))
const ComparePage = lazy(() => import('./pages/ComparePage'))
const QuizPage = lazy(() => import('./pages/QuizPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function RouteFallback() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto w-full max-w-[1180px] px-4 py-10"
    >
      <span className="sr-only">Carregando página…</span>
      <Skeleton className="mb-4 h-8 w-56" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

function RouteContent() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
        <Outlet />
      </Suspense>
    </ErrorBoundary>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route element={<RouteContent />}>
          <Route index element={<HomePage />} />
          <Route path="atlas" element={<AtlasPage />} />
          <Route path="dex" element={<DexPage />} />
          <Route path="dex/:id" element={<DexPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="quiz" element={<QuizPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
