const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

function url(path) {
  if (!API_BASE) return path
  if (typeof path !== 'string') return path
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${API_BASE}${path}`
}

export async function apiGet(path) {
  const res = await fetch(url(path))
  return parseJsonResponse(res)
}

export async function apiPost(path, body) {
  const res = await fetch(url(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseJsonResponse(res)
}

export async function apiPut(path, body) {
  const res = await fetch(url(path), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseJsonResponse(res)
}

export async function apiDelete(path) {
  const res = await fetch(url(path), { method: 'DELETE' })
  if (res.status === 204) return null
  return parseJsonResponse(res)
}

async function parseJsonResponse(res) {
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) {
    const message = data?.error || `Request failed (${res.status})`
    const err = new Error(message)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}
