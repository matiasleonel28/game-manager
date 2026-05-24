import { useState } from 'react'
import { searchGames, addToBacklog, addToWishlist } from '../api/games'
import GameCard from '../components/GameCard'
import { useGameRefresh } from '../context/GameRefreshContext'

export default function SearchView() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [adding, setAdding] = useState([])

  const { refreshBacklog, refreshWishlist } = useGameRefresh()

  const handleSearch = async event => {
    event.preventDefault()
    const trimmedQuery = query.trim()

    if (!trimmedQuery) {
      setError('Escribe algo para buscar.')
      setSuccess(null)
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)
    setResults([])

    try {
      const data = await searchGames(trimmedQuery)
      setResults(data)
      if (data.length === 0) {
        setError(`No se encontraron resultados para “${trimmedQuery}”.`)
      }
    } catch {
      setError('No se pudieron obtener resultados. Revisa tu backend.')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (igdbId, target) => {
    setError(null)
    setSuccess(null)
    setAdding(prev => [...prev, `${target}-${igdbId}`])

    try {
      if (target === 'backlog') {
        await addToBacklog(igdbId)
        refreshBacklog()
        setSuccess('Juego agregado al backlog.')
      } else {
        await addToWishlist(igdbId)
        refreshWishlist()
        setSuccess('Juego agregado a la wishlist.')
      }
    } catch {
      setError('No se pudo agregar el juego. Intenta de nuevo.')
    } finally {
      setAdding(prev => prev.filter(key => key !== `${target}-${igdbId}`))
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0d12] text-white p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black uppercase tracking-wider text-white">Buscar juegos</h1>
          <p className="text-gray-500 text-xs mt-1">Busca en IGDB y agrégalos a tu backlog o wishlist.</p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            value={query}
            onChange={event => {
              setQuery(event.target.value)
              setError(null)
              setSuccess(null)
            }}
            className="flex-1 rounded bg-white px-4 py-3 text-sm text-black font-semibold placeholder-gray-500 shadow-md outline-none focus:ring-2 focus:ring-[#ff4655] tracking-wide"
            placeholder="SEARCH IGDB..."
            aria-label="Buscar juego"
          />
          <button
            type="submit"
            className="rounded bg-[#ff4655] px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-red-600 shadow-md"
          >
            Buscar
          </button>
        </form>

        {loading && <div className="text-center py-10 text-gray-500 font-bold uppercase tracking-wider">Buscando...</div>}
        {error && <div className="mb-6 rounded-lg border border-red-500 bg-red-950/50 px-4 py-3 text-red-200">{error}</div>}
        {success && <div className="mb-6 rounded-lg border border-green-500 bg-green-950/50 px-4 py-3 text-green-200">{success}</div>}

        {!loading && !error && results.length === 0 && query.trim() === '' && (
          <div className="mb-6 rounded-lg border border-gray-800 bg-[#11141b] px-4 py-5 text-gray-400">
            <p className="text-sm">Escribe un término de búsqueda y presiona Buscar para ver resultados.</p>
          </div>
        )}

        {!loading && !error && results.length === 0 && query.trim() !== '' && (
          <div className="mb-6 rounded-lg border border-gray-800 bg-[#11141b] px-4 py-5 text-gray-400">
            <p className="text-sm">No se encontraron resultados para “{query.trim()}”. Intenta otra búsqueda.</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {results.map(game => {
              const isAddingBacklog = adding.includes(`backlog-${game.igdb_id}`)
              const isAddingWishlist = adding.includes(`wishlist-${game.igdb_id}`)

              return (
                <GameCard
                  key={game.igdb_id}
                  game={game}
                  actions={[
                    {
                      label: isAddingBacklog ? 'Agregando...' : 'Agregar al backlog',
                      onClick: () => handleAdd(game.igdb_id, 'backlog'),
                      disabled: isAddingBacklog,
                    },
                    {
                      label: isAddingWishlist ? 'Agregando...' : 'Agregar a wishlist',
                      onClick: () => handleAdd(game.igdb_id, 'wishlist'),
                      disabled: isAddingWishlist,
                      variant: 'secondary',
                    },
                  ]}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
