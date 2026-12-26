import { db, HttpError, pi, post, requireUser, serverKey } from '../../../lib/server'

export default post(async (req) => {
  const user = await requireUser(req)
  const paymentId = encodeURIComponent(String(req.body.paymentId ?? ''))
  const payment = await pi(`/payments/${paymentId}`, serverKey())

  const { data: auction } = await db
    .from('auctions')
    .select('*')
    .eq('id', String(payment.metadata?.auctionId))
    .single()

  if (!auction) throw new HttpError(404, 'Auction not found')
  if (payment.user_uid !== user.pi_uid || auction.highest_bidder_id !== user.id)
    throw new HttpError(403, 'Only the winning bidder can pay')
  if (new Date(auction.end_time).getTime() > Date.now()) throw new HttpError(400, 'Auction is still running')
  if (auction.paid_at) throw new HttpError(400, 'Already paid')
  if (Number(payment.amount) !== Number(auction.current_price)) throw new HttpError(400, 'Wrong amount')

  // Only one live payment per auction, so the winner cannot be charged twice
  if (auction.payment_id && auction.payment_id !== payment.identifier) {
    const previous = await pi(`/payments/${encodeURIComponent(auction.payment_id)}`, serverKey())
    if (!previous.status.cancelled && !previous.status.user_cancelled)
      throw new HttpError(409, 'Another payment is already in progress')
  }

  let claim = db.from('auctions').update({ payment_id: payment.identifier }).eq('id', auction.id)
  claim = auction.payment_id ? claim.eq('payment_id', auction.payment_id) : claim.is('payment_id', null)
  const { data: claimed, error } = await claim.select('id')
  if (error) throw error
  if (!claimed?.length) throw new HttpError(409, 'Another payment is already in progress')

  await pi(`/payments/${paymentId}/approve`, serverKey(), undefined, 'POST')
})
