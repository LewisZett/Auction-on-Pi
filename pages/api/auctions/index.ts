import { CATEGORIES, COUNTRIES } from '../../../lib/categories'
import { db, HttpError, post, requireUser } from '../../../lib/server'

export default post(async (req) => {
  const user = await requireUser(req)
  const title = String(req.body.title ?? '').trim()
  const description = String(req.body.description ?? '').trim()
  const price = Number(req.body.starting_price)
  const hours = Number(req.body.duration_hours)
  const category = String(req.body.category ?? 'Other')

  if (!title || title.length > 100) throw new HttpError(400, 'Title must be 1-100 characters')
  if (!description || description.length > 2000) throw new HttpError(400, 'Description must be 1-2000 characters')
  if (!Number.isFinite(price) || price < 0.01 || price > 1e9) throw new HttpError(400, 'Invalid starting price')
  if (![24, 48, 72, 168].includes(hours)) throw new HttpError(400, 'Invalid duration')

  const location = String(req.body.location ?? '').trim()
  const country = String(req.body.country ?? '')
  if (!location || location.length > 60) throw new HttpError(400, 'City must be 1-60 characters')
  if (!COUNTRIES.includes(country)) throw new HttpError(400, 'Choose a country')
  if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Invalid category')

  const { data, error } = await db
    .from('auctions')
    .insert({
      seller_id: user.id,
      title,
      description,
      category,
      location,
      country,
      starting_price: price,
      current_price: price,
      end_time: new Date(Date.now() + hours * 3600_000).toISOString(),
    })
    .select('id')
    .single()
  if (error) throw error
  return data
})
