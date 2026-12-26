import { db, HttpError, post, requireUser } from '../../../../lib/server'

export default post(async (req) => {
  const user = await requireUser(req)
  const amount = Number(req.body.amount)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e9) throw new HttpError(400, 'Invalid amount')

  const { error } = await db.rpc('place_bid', {
    p_auction: req.query.id,
    p_bidder: user.id,
    p_amount: amount,
  })
  // P0001 is a rule rejection raised by place_bid, safe to show to the user
  if (error) throw error.code === 'P0001' ? new HttpError(400, error.message) : error
})
