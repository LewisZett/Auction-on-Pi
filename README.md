# Auction on Pi

Next.js + Supabase auctions, paid in Pi. Sign-in and payments only work inside the Pi Browser.

## Setup
1. **Rotate the old Pi API key** in the Pi developer portal. It was committed to this public repo.
2. Create a Supabase project and run `supabase/schema.sql` in its SQL editor.
3. Set the variables in `.env.example` in your host (for example Vercel), or in `.env.local` locally.
4. Deploy, then set the app URL in the Pi developer portal. Domain verification reads `/validation-key.txt`
   (replace `public/validation-key.txt` if the portal gives you a new key).
5. Test with `NEXT_PUBLIC_PI_SANDBOX=true`, then set it to `false`.

## Not built yet
- Paying sellers: winners pay the app's Pi wallet. Passing money on needs app-to-user payments.
- Delivery, disputes, and handling winners who never pay.
- Clearing a payment abandoned before it reached the blockchain.
