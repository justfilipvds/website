import { useEffect, useMemo, useState } from 'react'

import { apiDelete, apiGet, apiPost, apiPut } from './api.js'
import DvdForm from './components/DvdForm.jsx'
import DvdTable from './components/DvdTable.jsx'

const THEME_STORAGE_KEY = 'dvd-theme'

function App() {
  const [dvds, setDvds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    const systemPrefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
    const initialDark = saved === 'dark' ? true : saved === 'light' ? false : Boolean(systemPrefersDark)
    setIsDark(initialDark)
    applyTheme(initialDark)
  }, [])

  const sortedDvds = useMemo(() => {
    return [...dvds].sort((a, b) => a.title.localeCompare(b.title))
  }, [dvds])

  async function refresh() {
    setError('')
    setLoading(true)
    try {
      const data = await apiGet('/api/dvds')
      setDvds(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  function toggleTheme() {
    setIsDark((prev) => {
      const next = !prev
      window.localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light')
      applyTheme(next)
      return next
    })
  }

  async function createDvd(payload) {
    setBusy(true)
    setError('')
    try {
      const created = await apiPost('/api/dvds', payload)
      setDvds((prev) => [created, ...prev])
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function updateDvd(payload) {
    if (!editing) return
    setBusy(true)
    setError('')
    try {
      const updated = await apiPut(`/api/dvds/${editing.id}`, payload)
      setDvds((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
      setEditing(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function deleteDvd(dvd) {
    const ok = window.confirm(`Delete “${dvd.title}”?`)
    if (!ok) return

    setBusyId(dvd.id)
    setError('')
    try {
      await apiDelete(`/api/dvds/${dvd.id}`)
      setDvds((prev) => prev.filter((d) => d.id !== dvd.id))
    } catch (e) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">DVD Collection</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Add, edit, and manage your DVDs.</p>
          </div>

          <button
            onClick={toggleTheme}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {isDark ? 'Light mode' : 'Dark mode'}
          </button>
        </header>

        {error ? (
          <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {editing ? 'Edit DVD' : 'Add DVD'}
              </h2>
              {editing ? (
                <button
                  onClick={() => setEditing(null)}
                  className="text-sm font-medium text-slate-700 underline dark:text-slate-300"
                >
                  Clear
                </button>
              ) : null}
            </div>
            <DvdForm
              initialValue={editing}
              submitLabel={editing ? 'Save changes' : 'Add DVD'}
              onSubmit={editing ? updateDvd : createDvd}
              onCancel={editing ? () => setEditing(null) : null}
              busy={busy}
            />
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Your DVDs</h2>
              <button
                onClick={refresh}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                Loading…
              </div>
            ) : (
              <DvdTable
                dvds={sortedDvds}
                onEdit={(d) => setEditing(d)}
                onDelete={deleteDvd}
                busyId={busyId}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function applyTheme(isDark) {
  const root = document.documentElement
  root.classList.toggle('dark', isDark)
  root.style.colorScheme = isDark ? 'dark' : 'light'
}

export default App
