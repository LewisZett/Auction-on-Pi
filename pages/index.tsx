import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import { supabase } from '../lib/supabase'
import { CATEGORIES, countryOptions, place, timeLeft } from '../lib/categories'

const TABS = [['live', 'Live'], ['ended', 'Ended'], ['watching', 'Watching']]

function readWatched(): string[] {
  try {
    return JSON.parse(localStorage.getItem('watched') || '[]')
  } catch {
    return []
  }
}

export default function Home() {
  const router = useRouter()
  const tab = String(router.query.tab || 'live')
  const category = String(router.query.category || '')
  const [auctions, setAuctions] = useState<any[]>([])
  const [watched, setWatched] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [, tick] = useState(0)

  useEffect(() => {
    setWatched(readWatched())
    supabase
      .from('auctions')
      .select('*, auction_images (*)')
      .order('end_time', { ascending: false })
      .limit(500)
      .then(({ data, error }) => {
        if (error) setFailed(true)
        setAuctions(data || [])
        setLoading(false)
      })
    const timer = setInterval(() => tick((n) => n + 1), 30_000)
    return () => clearInterval(timer)
  }, [])

  function toggleWatch(id: string) {
    const next = watched.includes(id) ? watched.filter((w) => w !== id) : [...watched, id]
    setWatched(next)
    try {
      localStorage.setItem('watched', JSON.stringify(next))
    } catch {}
  }

  const isLive = (a: any) => new Date(a.end_time).getTime() > Date.now()
  const inTab = auctions.filter((a) =>
    tab === 'watching' ? watched.includes(a.id) : tab === 'ended' ? !isLive(a) : isLive(a)
  )
  const term = search.trim().toLowerCase()
  const shown = inTab.filter(
    (a) =>
      (!category || a.category === category) &&
      (!country || a.country === country) &&
      (!term || `${a.title} ${a.description}`.toLowerCase().includes(term))
  )
  // Live items closing soonest come first
  if (tab === 'live') shown.reverse()

  const go = (next: { tab?: string; category?: string }) => {
    const query = Object.fromEntries(
      Object.entries({ tab, category, ...next }).filter(([k, v]) => v && !(k === 'tab' && v === 'live'))
    )
    router.push({ pathname: '/', query }, undefined, { shallow: true })
  }

  return (
    <Layout>
      <div className="px-4 space-y-5">
        <input
          type="search"
          placeholder="Search items"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-full border border-gray-300 px-5 py-3"
        />

        <select
          aria-label="Country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="w-full rounded-full border border-gray-300 bg-white px-5 py-3"
        >
          <option value="">Worldwide</option>
          {countryOptions().map((c) => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </select>

        <div className="flex border-b">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              onClick={() => go({ tab: key })}
              className={`flex-1 py-3 text-sm font-semibold ${
                tab === key ? 'border-b-2 border-purple-700 text-purple-800' : 'text-gray-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <section>
          <h2 className="text-xs font-bold uppercase text-gray-500 mb-2">Browse categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {CATEGORIES.map((name) => (
              <button
                key={name}
                onClick={() => go({ category: category === name ? '' : name })}
                className={`rounded-lg border px-3 py-2 text-left text-sm ${
                  category === name ? 'border-purple-700 bg-purple-50' : 'bg-white'
                }`}
              >
                {name}{' '}
                <span className="text-gray-400">{inTab.filter((a) => a.category === name).length}</span>
              </button>
            ))}
          </div>
        </section>

        {loading ? (
          <p>Loading auctions...</p>
        ) : failed ? (
          <p className="text-red-700">Could not load auctions. Check your connection and reload.</p>
        ) : shown.length === 0 ? (
          <p className="text-gray-500">No items here yet.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {shown.map((a) => (
              <div key={a.id} className="bg-white rounded-lg border overflow-hidden">
                <Link href={`/auction/${a.id}`}>
                  {a.auction_images?.[0] || a.auction_images?.image_url ? (
                    <img
                      src={a.auction_images?.[0]?.image_url ?? a.auction_images.image_url}
                      alt={a.title}
                      loading="lazy"
                      className="w-full h-32 object-cover"
                    />
                  ) : (
                    <div className="h-32 bg-gray-100 flex items-center justify-center text-3xl text-gray-300">π</div>
                  )}
                  <div className="p-3">
                    <h3 className="font-semibold text-sm line-clamp-2">{a.title}</h3>
                    <p className="text-purple-800 font-bold">π {a.current_price}</p>
                    <p className="text-xs text-gray-500">{[timeLeft(a.end_time), place(a)].filter(Boolean).join(' · ')}</p>
                  </div>
                </Link>
                <button onClick={() => toggleWatch(a.id)} className="w-full border-t py-2 text-sm">
                  {watched.includes(a.id) ? '★ Watching' : '☆ Watch'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
