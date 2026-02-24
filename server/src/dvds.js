import express from 'express'

export function createDvdsRouter({ pool }) {
  const router = express.Router()

  router.get('/', async (_req, res) => {
    const [rows] = await pool.query(
      'SELECT id, title, year, director, genre, watched, notes, created_at, updated_at FROM dvds ORDER BY title ASC, id ASC',
    )
    res.json(rows)
  })

  router.post('/', async (req, res) => {
    const payload = parseDvdPayload(req.body)
    if (!payload.ok) {
      return res.status(400).json({ error: payload.error })
    }

    const { title, year, director, genre, watched, notes } = payload.data

    const [result] = await pool.execute(
      'INSERT INTO dvds (title, year, director, genre, watched, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [title, year, director, genre, watched ? 1 : 0, notes],
    )

    const id = result.insertId
    const [rows] = await pool.execute(
      'SELECT id, title, year, director, genre, watched, notes, created_at, updated_at FROM dvds WHERE id = ?',
      [id],
    )

    res.status(201).json(rows[0])
  })

  router.put('/:id', async (req, res) => {
    const id = Number.parseInt(req.params.id, 10)
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'Invalid id' })
    }

    const payload = parseDvdPayload(req.body)
    if (!payload.ok) {
      return res.status(400).json({ error: payload.error })
    }

    const { title, year, director, genre, watched, notes } = payload.data

    const [result] = await pool.execute(
      'UPDATE dvds SET title = ?, year = ?, director = ?, genre = ?, watched = ?, notes = ? WHERE id = ?',
      [title, year, director, genre, watched ? 1 : 0, notes, id],
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'DVD not found' })
    }

    const [rows] = await pool.execute(
      'SELECT id, title, year, director, genre, watched, notes, created_at, updated_at FROM dvds WHERE id = ?',
      [id],
    )

    res.json(rows[0])
  })

  router.delete('/:id', async (req, res) => {
    const id = Number.parseInt(req.params.id, 10)
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'Invalid id' })
    }

    const [result] = await pool.execute('DELETE FROM dvds WHERE id = ?', [id])

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'DVD not found' })
    }

    res.status(204).send()
  })

  return router
}

function parseDvdPayload(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : ''
  if (!title) {
    return { ok: false, error: 'Title is required' }
  }
  if (title.length > 255) {
    return { ok: false, error: 'Title is too long (max 255)' }
  }

  const yearRaw = body?.year
  const year = yearRaw === '' || yearRaw === null || typeof yearRaw === 'undefined'
    ? null
    : Number.parseInt(String(yearRaw), 10)

  if (year !== null && (!Number.isFinite(year) || year < 1888 || year > 2100)) {
    return { ok: false, error: 'Year must be between 1888 and 2100' }
  }

  const director = typeof body?.director === 'string' ? body.director.trim() : null
  const genre = typeof body?.genre === 'string' ? body.genre.trim() : null

  const watched = Boolean(body?.watched)

  const notes = typeof body?.notes === 'string' ? body.notes.trim() : null

  return {
    ok: true,
    data: {
      title,
      year,
      director: director || null,
      genre: genre || null,
      watched,
      notes: notes || null,
    },
  }
}
