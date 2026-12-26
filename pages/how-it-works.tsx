import Layout from '../components/Layout'

const STEPS = [
  ['Sign in', 'Open the app in the Pi Browser and tap Sign in. There is no separate password.'],
  ['Find an item', 'Search by keyword, category or country. Tap Watch to keep an item handy on this phone.'],
  ['Bid', 'Your first bid must be at least the starting price. Later bids must beat the current price.'],
  ['Win and pay', 'When the timer ends, the highest bidder opens the item and pays in Pi.'],
  ['Sell', 'Choose Sell an item, add a photo, category, country, city, starting price and duration.'],
]

const FAQS = [
  ['Where can I buy from?', 'Listings can come from any country. Check where an item is, and how you would get it, before you bid.'],
  ['Can I bid on my own item?', 'No.'],
  ['How long does an auction run?', '24, 48 or 72 hours, or 7 days. The seller chooses.'],
  ['Are sellers paid automatically?', 'Not yet. Payments currently go to the Auction on Pi app wallet.'],
]

export default function HowItWorks() {
  return (
    <Layout title="How it works | Auction on Pi">
      <div className="px-4 space-y-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold">How it works</h1>
        <ol className="space-y-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="bg-white border rounded-lg p-4">
              <h2 className="font-semibold">{i + 1}. {title}</h2>
              <p className="text-gray-600">{text}</p>
            </li>
          ))}
        </ol>
        <h2 className="text-xl font-bold">Questions</h2>
        {FAQS.map(([q, a]) => (
          <details key={q} className="bg-white border rounded-lg p-4">
            <summary className="font-semibold">{q}</summary>
            <p className="mt-2 text-gray-600">{a}</p>
          </details>
        ))}
      </div>
    </Layout>
  )
}
