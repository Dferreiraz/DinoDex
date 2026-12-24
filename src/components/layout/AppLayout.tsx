import { Outlet } from 'react-router-dom'
import Footer from './Footer'
import Header from './Header'

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ink text-paper">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-atlas-sm focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
      >
        Pular para o conteúdo principal
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
