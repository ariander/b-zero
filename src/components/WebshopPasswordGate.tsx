'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock } from '@phosphor-icons/react'

export function WebshopPasswordGate() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/webshop/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || 'Feil passord')
        return
      }

      router.refresh()
    } catch {
      setError('Kunne ikke verifisere passordet. Prøv igjen.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[70vh] bg-neutral-50 text-neutral-900 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-neutral-200 p-8 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-neutral-950 text-white flex items-center justify-center mb-5">
          <Lock size={22} weight="bold" className="text-brand-red" />
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-brand-red mb-1">
          Lukket forhåndsvisning
        </p>
        <h1 className="font-conthrax text-xl uppercase tracking-wider text-neutral-950">
          B-Zero Webshop
        </h1>
        <p className="text-sm text-neutral-500 mt-2">
          Nettbutikken er under testing. Skriv inn tilgangspassordet for å fortsette.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="webshop-password" className="sr-only">
              Passord
            </label>
            <input
              id="webshop-password"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Skriv inn passord..."
              className="w-full px-4 py-3 text-base sm:text-sm bg-neutral-50 text-neutral-950 placeholder:text-neutral-400 border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-400 focus:bg-white"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-brand-red">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-5 rounded-xl bg-neutral-950 hover:bg-brand-red disabled:opacity-60 text-white font-semibold text-sm transition-colors"
          >
            {loading ? 'Sjekker...' : 'Lås opp webshop'}
          </button>
        </form>
      </div>
    </div>
  )
}
