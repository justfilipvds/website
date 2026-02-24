import { useEffect, useMemo, useState } from 'react'

const empty = {
  title: '',
  year: '',
  director: '',
  genre: '',
  watched: false,
  notes: '',
}

export default function DvdForm({ initialValue, submitLabel, onSubmit, onCancel, busy }) {
  const initial = useMemo(() => {
    if (!initialValue) return empty
    return {
      title: initialValue.title ?? '',
      year: initialValue.year ?? '',
      director: initialValue.director ?? '',
      genre: initialValue.genre ?? '',
      watched: Boolean(initialValue.watched),
      notes: initialValue.notes ?? '',
    }
  }, [initialValue])

  const [value, setValue] = useState(initial)

  useEffect(() => {
    setValue(initial)
  }, [initial])

  function update(patch) {
    setValue((v) => ({ ...v, ...patch }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit?.({
      title: value.title,
      year: value.year === '' ? null : Number.parseInt(String(value.year), 10),
      director: value.director || null,
      genre: value.genre || null,
      watched: Boolean(value.watched),
      notes: value.notes || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Title" required>
          <input
            value={value.title}
            onChange={(e) => update({ title: e.target.value })}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            placeholder="e.g. The Matrix"
            required
          />
        </Field>

        <Field label="Year">
          <input
            value={value.year}
            onChange={(e) => update({ year: e.target.value })}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            placeholder="e.g. 1999"
            inputMode="numeric"
          />
        </Field>

        <Field label="Director">
          <input
            value={value.director}
            onChange={(e) => update({ director: e.target.value })}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            placeholder="e.g. Wachowski"
          />
        </Field>

        <Field label="Genre">
          <input
            value={value.genre}
            onChange={(e) => update({ genre: e.target.value })}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            placeholder="e.g. Sci-Fi"
          />
        </Field>
      </div>

      <Field label="Notes">
        <textarea
          value={value.notes}
          onChange={(e) => update({ notes: e.target.value })}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          rows={3}
          placeholder="Optional notes"
        />
      </Field>

      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
        <input
          type="checkbox"
          checked={value.watched}
          onChange={(e) => update({ watched: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 dark:border-slate-700"
        />
        Watched
      </label>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900"
        >
          {submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  )
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}{required ? ' *' : ''}
      </div>
      {children}
    </label>
  )
}
