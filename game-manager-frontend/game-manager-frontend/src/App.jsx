import { BrowserRouter, NavLink, Routes, Route } from 'react-router-dom'
import './App.css'
import Dashboard from './pages/Dashboard'
import SearchView from './pages/SearchView'
import WishlistView from './pages/WishlistView'
import NotFound from './pages/NotFound'
import { GameRefreshProvider } from './context/GameRefreshContext'

const NAV_ITEMS = [
  { path: '/', label: 'Backlog' },
  { path: '/search', label: 'Buscar' },
  { path: '/wishlist', label: 'Wishlist' },
]

export default function App() {
  return (
    <GameRefreshProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-zinc-950 text-white">
          <header className="border-b border-zinc-800 bg-zinc-950/90 sticky top-0 z-10">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Game Manager</p>
                <h1 className="text-xl font-bold">Mi colección</h1>
              </div>

              <nav className="flex flex-wrap gap-2">
                {NAV_ITEMS.map(item => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `rounded-full px-4 py-2 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : 'border border-zinc-700 text-zinc-300 hover:border-indigo-500 hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </header>

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/search" element={<SearchView />} />
            <Route path="/wishlist" element={<WishlistView />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </BrowserRouter>
    </GameRefreshProvider>
  )
}
