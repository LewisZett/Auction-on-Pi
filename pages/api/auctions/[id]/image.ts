import { db, HttpError, post, requireUser } from '../../../../lib/server'

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

/** Step 1 ({ type }) returns an upload token. Step 2 ({ path }) records the uploaded file. */
export default post(async (req) => {
  const user = await requireUser(req)
  const id = String(req.query.id)
  const { data: auction } = await db.from('auctions').select('seller_id').eq('id', id).single()
  if (!auction || auction.seller_id !== user.id) throw new HttpError(403, 'Only the seller can add images')

  const bucket = db.storage.from('auction-images')
  const { path, type } = req.body

  if (path) {
    const [folder, name, extra] = String(path).split('/')
    if (folder !== id || !name || extra !== undefined) throw new HttpError(400, 'Invalid path')
    const { data: files } = await bucket.list(id, { search: name })
    if (!files?.length) throw new HttpError(400, 'Upload not found')
    const { error } = await db
      .from('auction_images')
      .upsert({ auction_id: id, image_url: bucket.getPublicUrl(path).data.publicUrl }, { onConflict: 'auction_id' })
    if (error) throw error
    return
  }

  const ext = TYPES[type]
  if (!ext) throw new HttpError(400, 'Use a JPG, PNG or WebP image')
  const { data, error } = await bucket.createSignedUploadUrl(`${id}/${crypto.randomUUID()}.${ext}`)
  if (error) throw error
  return { path: data.path, token: data.token }
})
