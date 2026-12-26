import { ReactNode, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { signIn } from '../lib/pi'

interface LayoutProps {
  children: ReactNode
  title?: string
}

const LINKS = [
  ['/', 'Home'],
  ['/?tab=ended', 'Ended auctions'],
  ['/?tab=watching', 'Watched items'],
  ['/create', 'Sell an item'],
  ['/how-it-works', 'How it works'],
]

export default function Layout({ children, title = 'Auction on Pi' }: LayoutProps) {
  const [open, setOpen] = useState(false)
  const [username, setUsername] = useState('')

  async function handleSignIn() {
    try {
      setUsername((await signIn()).username)
    } catch (error) {
      alert((error as Error).message)
    }
  }

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content="Auction platform on Pi Network" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="min-h-screen bg-gray-50">
        <nav className="bg-purple-900 text-white">
          <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
            <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="text-2xl">
              ☰
            </button>
            <Link href="/" className="text-lg font-bold">
              Auction on <span className="text-amber-400">Pi</span>
            </Link>
            <button onClick={handleSignIn} className="text-sm max-w-[7rem] truncate">
              {username || 'Sign in'}
            </button>
          </div>
          {open && (
            <div className="max-w-7xl mx-auto px-4 pb-3 flex flex-col">
              {LINKS.map(([href, label]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className="py-3 border-t border-purple-700">
                  {label}
                </Link>
              ))}
            </div>
          )}
        </nav>

        <div className="max-w-7xl mx-auto py-4 sm:px-6 lg:px-8">
          {children}
          <footer className="mt-6 text-center text-sm text-gray-500">
            <a href="/privacy-policy.html">Privacy</a> · <a href="/termsofservice.html">Terms</a>
          </footer>
        </div>
      </main>
    </>
  )
}
