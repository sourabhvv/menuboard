import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const DEMO_ITEMS = [
  {
    id: 'margherita',
    name: 'Wood-Fired Margherita',
    tag: 'Popular',
    price: 18,
    image: '/images/margherita.jpg',
  },
  {
    id: 'truffle',
    name: 'Truffle Shoestring Fries',
    tag: 'Shareable',
    price: 11,
    image: '/images/truffle-fries.jpg',
  },
  {
    id: 'yuzu',
    name: 'Yuzu Espresso Tonic',
    tag: 'Cold Drink',
    price: 7,
    image: '/images/yuzu-tonic.jpg',
  },
]

const TICKER_EVENTS = [
  'TABLE 04 • ORDERED WOOD-FIRED MARGHERITA',
  'TABLE 11 • DRINKS ON THE WAY',
  'TABLE 02 • PAID IN 10 SECONDS',
  'TABLE 09 • BROWSING DINNER MENU',
  'TABLE 15 • SCANNED TABLE QR',
]

const GUEST_STEPS = [
  {
    step: '01',
    title: 'Point your camera & scan',
    description:
      'Every table has a simple QR card. Guests point their phone camera—no app download, no sign-up, no waiting for a paper menu.',
  },
  {
    step: '02',
    title: 'Browse photos & tap to add',
    description:
      'Your full menu opens in their browser with crisp dish photos, clear prices, and instant "+ Add" buttons.',
  },
  {
    step: '03',
    title: 'Place order & relax',
    description:
      'One tap sends the order straight from their table. Guests see live status updates while they wait.',
  },
]

function QrCodeSvg({ className = 'h-24 w-24' }) {
  return (
    <svg viewBox="0 0 33 33" className={className} aria-label="Table QR Code">
      <rect width="33" height="33" fill="#ffffff" />
      <rect x="2" y="2" width="7" height="7" fill="#111827" />
      <rect x="3" y="3" width="5" height="5" fill="#ffffff" />
      <rect x="4" y="4" width="3" height="3" fill="#111827" />
      <rect x="24" y="2" width="7" height="7" fill="#111827" />
      <rect x="25" y="3" width="5" height="5" fill="#ffffff" />
      <rect x="26" y="4" width="3" height="3" fill="#111827" />
      <rect x="2" y="24" width="7" height="7" fill="#111827" />
      <rect x="3" y="25" width="5" height="5" fill="#ffffff" />
      <rect x="4" y="26" width="3" height="3" fill="#111827" />
      <path
        fill="#111827"
        d="M11 2h2v2h-2zM15 2h2v2h-2zM19 2h2v2h-2zM11 5h3v2h-3zM16 5h2v3h-2zM20 5h2v2h-2zM12 9h2v2h-2zM16 9h3v2h-3zM21 9h1v2h-1zM2 11h2v2H2zM6 11h3v2H6zM11 12h2v3h-2zM15 12h2v2h-2zM19 11h3v2h-3zM24 11h2v2h-2zM28 11h3v2h-3zM3 15h2v2H3zM7 15h2v2H7zM13 15h3v2h-3zM18 15h2v3h-2zM22 14h3v2h-3zM27 15h2v2h-2zM2 19h3v2H2zM7 19h2v2H7zM11 19h2v2h-2zM15 18h2v3h-2zM20 19h2v2h-2zM24 18h3v2h-3zM29 19h2v2h-2zM11 23h2v2h-2zM15 23h3v2h-3zM20 22h2v3h-2zM24 23h2v2h-2zM28 23h3v2h-3zM12 27h2v2h-2zM16 26h2v3h-2zM21 27h3v2h-3zM26 26h2v3h-2zM29 28h2v3h-2zM11 30h3v1h-3zM18 30h2v1h-2zM24 30h3v1h-3z"
      />
    </svg>
  )
}

export function LandingPage() {
  const [cart, setCart] = useState([
    { ...DEMO_ITEMS[0], qty: 1, key: 'init-1' },
    { ...DEMO_ITEMS[2], qty: 1, key: 'init-2' },
  ])
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % GUEST_STEPS.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [])

  const addItem = (item) => {
    setOrderPlaced(false)
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...prev, { ...item, qty: 1, key: `${item.id}-${Date.now()}` }]
    })
  }

  const resetDemo = () => {
    setCart([
      { ...DEMO_ITEMS[0], qty: 1, key: 'init-1' },
      { ...DEMO_ITEMS[2], qty: 1, key: 'init-2' },
    ])
    setOrderPlaced(false)
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  return (
    <div className="font-landing min-h-screen bg-white text-neutral-950 selection:bg-[#ff5a1f] selection:text-white overflow-x-hidden">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img
              src="/images/logo.png"
              alt="Menu Board logo"
              className="h-9 w-9 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-lg font-extrabold tracking-tight text-neutral-950">
              Menu Board
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-neutral-600">
            <a href="#guest-journey" className="hover:text-[#ff5a1f] transition-colors">How guests order</a>
            <a href="#dishes" className="hover:text-[#ff5a1f] transition-colors">Menu preview</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-[#ff5a1f] px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#e84d15] active:scale-[0.98] transition-all"
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-6xl px-6 pt-14 pb-20 md:pt-20 md:pb-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div
              className="inline-flex items-center gap-2.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#ff5a1f] animate-mb-float"
              style={{ animationDelay: '40ms' }}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#ff5a1f] animate-mb-pulse-ring" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff5a1f]" />
              </span>
              Made for modern dining rooms
            </div>

            <h1
              className="font-landing-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] text-neutral-950 animate-mb-float"
              style={{ animationDelay: '120ms' }}
            >
              Digital Menu for{' '}
              <span className="text-[#ff5a1f]">Restaurants in India</span>
            </h1>

            <p
              className="max-w-xl text-base sm:text-lg leading-relaxed text-neutral-600 animate-mb-float"
              style={{ animationDelay: '200ms' }}
            >
              Give every guest a fast, photo-rich menu right on their phone. No app downloads, no waiting to flag down a server—just scan, tap, and enjoy.
            </p>

            <div
              className="flex flex-wrap items-center gap-4 pt-1 animate-mb-float"
              style={{ animationDelay: '280ms' }}
            >
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#ff5a1f] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#ff5a1f]/20 hover:bg-[#e84d15] active:scale-[0.98] transition-all"
              >
                Set up your restaurant
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-6 py-3.5 text-sm font-bold text-neutral-900 hover:bg-neutral-50 transition-colors"
              >
                Sign in
              </Link>
            </div>

            <div
              className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-neutral-500 animate-mb-float"
              style={{ animationDelay: '340ms' }}
            >
              <span>• No app download required</span>
              <span>• Instant menu updates</span>
              <span>• Easy table QR cards</span>
            </div>
          </div>

          {/* Right Hero Photo + Interactive Guest Phone Preview */}
          <div
            className="lg:col-span-6 space-y-4 animate-mb-float"
            style={{ animationDelay: '220ms' }}
          >
            <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-100 shadow-lg">
              <img
                src="/images/guest-dining.jpg"
                alt="Guest scanning table QR menu at a sunlit restaurant"
                className="h-52 sm:h-60 w-full object-cover object-center"
              />
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-5 shadow-xl shadow-neutral-200/70">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5a1f]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                    Try it — Tap any dish to add to your table order
                  </span>
                </div>
                <button
                  type="button"
                  onClick={resetDemo}
                  className="text-xs font-semibold text-neutral-500 hover:text-[#ff5a1f] transition-colors cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Guest Menu */}
                <div className="rounded-2xl border border-neutral-200 bg-white p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                      Table 07 • Menu
                    </span>
                    <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold text-[#ff5a1f]">
                      QR
                    </span>
                  </div>

                  <div className="space-y-2">
                    {DEMO_ITEMS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => addItem(item)}
                        className="w-full flex items-center justify-between gap-2.5 rounded-xl border border-neutral-200 bg-white p-2 text-left hover:border-[#ff5a1f] hover:bg-orange-50/40 active:scale-[0.98] transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-11 w-11 rounded-lg object-cover shrink-0 border border-neutral-200"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-neutral-900 truncate group-hover:text-[#ff5a1f] transition-colors">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-neutral-500">
                              {item.tag}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs font-bold tabular-nums text-neutral-900">
                            ${item.price}
                          </span>
                          <span className="flex h-5 w-5 items-center justify-center rounded bg-orange-100 text-xs font-black text-[#ff5a1f] group-hover:bg-[#ff5a1f] group-hover:text-white transition-colors">
                            +
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Guest Cart / Order Summary */}
                <div className="rounded-2xl border border-orange-200 bg-white p-3.5 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5 mb-3">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#ff5a1f]">
                          Your Table Order
                        </div>
                        <div className="text-xs font-extrabold text-neutral-950">
                          Table 07
                        </div>
                      </div>
                      <span className="rounded-full bg-[#ff5a1f] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
                        {orderPlaced ? 'ORDERED' : 'READY'}
                      </span>
                    </div>

                    <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <li
                          key={item.key}
                          className="flex items-center justify-between text-xs animate-mb-ticket-pop"
                        >
                          <div className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded bg-orange-50 font-bold tabular-nums text-[#ff5a1f]">
                              {item.qty}
                            </span>
                            <span className="font-semibold text-neutral-900">
                              {item.name}
                            </span>
                          </div>
                          <span className="text-xs font-bold tabular-nums text-neutral-600">
                            ${item.price * item.qty}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-neutral-200 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500 font-semibold">Total</span>
                      <span className="text-sm font-black tabular-nums text-neutral-950">
                        ${total.toFixed(2)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOrderPlaced(true)}
                      className="w-full rounded-lg bg-[#ff5a1f] py-2 text-xs font-extrabold text-white hover:bg-[#e84d15] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      {orderPlaced ? 'Order sent to table!' : 'Place Order'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Orange Ticker */}
      <div className="border-y border-orange-600 bg-[#ff5a1f] py-3 overflow-hidden text-white">
        <div className="flex w-max animate-mb-ticker">
          {[...TICKER_EVENTS, ...TICKER_EVENTS].map((event, idx) => (
            <div
              key={`${event}-${idx}`}
              className="flex items-center gap-6 px-6 text-xs font-bold tracking-wider whitespace-nowrap"
            >
              <span>{event}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
            </div>
          ))}
        </div>
      </div>

      {/* Homepage Introduction */}
      <section className="border-t border-neutral-200 bg-white py-14 px-6">
        <div className="mx-auto max-w-4xl space-y-4 text-neutral-700 leading-relaxed">
          <h2 className="font-landing-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
            Digital Menu and QR Code Ordering Software for Restaurants
          </h2>
          <p className="text-base sm:text-lg">
            MenuBoard is a digital menu platform designed to help restaurants, cafes, hotels and food businesses simplify menu management and improve customer ordering experiences. Create your restaurant&apos;s digital menu, generate QR codes, update food items and prices, and allow customers to explore your menu directly from their smartphones.
          </p>
          <p className="text-base sm:text-lg">
            Whether you operate a cafe, restaurant, cloud kitchen or food outlet, MenuBoard helps you move from traditional printed menus to a convenient digital restaurant menu solution.
          </p>
        </div>
      </section>

      {/* Guest Perspective: Scan -> Browse -> Order Screenshots */}
      <section id="guest-journey" className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff5a1f] mb-2">
            Guest Experience
          </p>
          <h2 className="font-landing-display text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-950 mb-3">
            How your guests find &amp; order from a scan.
          </h2>
          <p className="text-sm sm:text-base text-neutral-600">
            Three effortless steps from sitting down to enjoying their meal—designed to feel natural on any phone.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Step 1 Phone Screen: Scan QR */}
          <div
            onClick={() => setActiveStep(0)}
            className={`rounded-3xl border p-5 transition-all duration-300 cursor-pointer ${
              activeStep === 0
                ? 'border-[#ff5a1f] bg-orange-50/40 shadow-lg shadow-[#ff5a1f]/10 -translate-y-1'
                : 'border-neutral-200 bg-white hover:border-neutral-300'
            }`}
          >
            {/* Phone Mockup */}
            <div className="mx-auto mb-5 w-full max-w-[230px] rounded-[2rem] border-4 border-neutral-900 bg-neutral-900 p-2 shadow-md">
              <div className="rounded-[1.4rem] bg-white p-4 text-center space-y-3">
                <div className="mx-auto h-1.5 w-10 rounded-full bg-neutral-200" />
                <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Camera Scan
                </div>
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-dashed border-[#ff5a1f] bg-orange-50/60 p-3">
                  <div className="grid grid-cols-3 gap-1.5 w-full h-full">
                    <div className="rounded-sm bg-neutral-900" />
                    <div className="rounded-sm bg-[#ff5a1f]" />
                    <div className="rounded-sm bg-neutral-900" />
                    <div className="rounded-sm bg-[#ff5a1f]" />
                    <div className="rounded-sm bg-neutral-900" />
                    <div className="rounded-sm bg-neutral-200" />
                    <div className="rounded-sm bg-neutral-900" />
                    <div className="rounded-sm bg-neutral-200" />
                    <div className="rounded-sm bg-[#ff5a1f]" />
                  </div>
                </div>
                <div className="inline-block rounded-full bg-[#ff5a1f] px-3 py-1 text-[10px] font-bold text-white">
                  Open Table 07 Menu ↗
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-black text-[#ff5a1f]">{GUEST_STEPS[0].step}</span>
              <h3 className="text-base font-extrabold text-neutral-950">{GUEST_STEPS[0].title}</h3>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">{GUEST_STEPS[0].description}</p>
          </div>

          {/* Step 2 Phone Screen: Browse & Tap */}
          <div
            onClick={() => setActiveStep(1)}
            className={`rounded-3xl border p-5 transition-all duration-300 cursor-pointer ${
              activeStep === 1
                ? 'border-[#ff5a1f] bg-orange-50/40 shadow-lg shadow-[#ff5a1f]/10 -translate-y-1'
                : 'border-neutral-200 bg-white hover:border-neutral-300'
            }`}
          >
            <div className="mx-auto mb-5 w-full max-w-[230px] rounded-[2rem] border-4 border-neutral-900 bg-neutral-900 p-2 shadow-md">
              <div className="rounded-[1.4rem] bg-white p-3 space-y-2.5">
                <div className="mx-auto h-1.5 w-10 rounded-full bg-neutral-200" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-neutral-900">Dinner Menu</span>
                  <span className="text-[10px] font-bold text-[#ff5a1f]">Table 07</span>
                </div>
                {DEMO_ITEMS.slice(0, 2).map((item) => (
                  <div key={item.id} className="flex items-center gap-2 rounded-xl border border-neutral-100 bg-neutral-50 p-1.5">
                    <img src={item.image} alt={item.name} className="h-9 w-9 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold text-neutral-900 truncate">{item.name}</div>
                      <div className="text-[10px] font-bold text-[#ff5a1f]">${item.price}</div>
                    </div>
                    <span className="rounded-md bg-[#ff5a1f] px-1.5 py-0.5 text-[10px] font-bold text-white">+</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-black text-[#ff5a1f]">{GUEST_STEPS[1].step}</span>
              <h3 className="text-base font-extrabold text-neutral-950">{GUEST_STEPS[1].title}</h3>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">{GUEST_STEPS[1].description}</p>
          </div>

          {/* Step 3 Phone Screen: Order Confirmed */}
          <div
            onClick={() => setActiveStep(2)}
            className={`rounded-3xl border p-5 transition-all duration-300 cursor-pointer ${
              activeStep === 2
                ? 'border-[#ff5a1f] bg-orange-50/40 shadow-lg shadow-[#ff5a1f]/10 -translate-y-1'
                : 'border-neutral-200 bg-white hover:border-neutral-300'
            }`}
          >
            <div className="mx-auto mb-5 w-full max-w-[230px] rounded-[2rem] border-4 border-neutral-900 bg-neutral-900 p-2 shadow-md">
              <div className="rounded-[1.4rem] bg-white p-4 text-center space-y-3">
                <div className="mx-auto h-1.5 w-10 rounded-full bg-neutral-200" />
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-[#ff5a1f] font-black text-base">
                  ✓
                </div>
                <div>
                  <div className="text-xs font-extrabold text-neutral-950">Order Confirmed!</div>
                  <div className="text-[10px] text-neutral-500">Preparing for Table 07</div>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
                  <div className="h-full w-2/3 rounded-full bg-[#ff5a1f]" />
                </div>
                <div className="text-[10px] font-semibold text-[#ff5a1f]">
                  Estimated time: 8–10 mins
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-black text-[#ff5a1f]">{GUEST_STEPS[2].step}</span>
              <h3 className="text-base font-extrabold text-neutral-950">{GUEST_STEPS[2].title}</h3>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">{GUEST_STEPS[2].description}</p>
          </div>
        </div>
      </section>

      {/* Photo Showcase Strip */}
      <section id="dishes" className="border-t border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-5 sm:grid-cols-3">
            {DEMO_ITEMS.map((item) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between px-4 py-3.5">
                  <div>
                    <div className="text-sm font-extrabold text-neutral-950">{item.name}</div>
                    <div className="text-xs text-neutral-500">{item.tag}</div>
                  </div>
                  <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-black text-[#ff5a1f] tabular-nums">
                    ${item.price}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real People, Real Service Section */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff5a1f] mb-2">
            Built for the Whole Team
          </p>
          <h2 className="font-landing-display text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-950 mb-3">
            From the host stand to the pass.
          </h2>
          <p className="text-sm sm:text-base text-neutral-600">
            See how servers, guests, and chefs move together without missing a beat.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm hover:shadow-md transition-all">
            <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
              <img
                src="/images/staff-server.jpg"
                alt="Restaurant server placing QR stand on table"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#ff5a1f] mb-1">
                Front of House
              </div>
              <h3 className="text-base font-extrabold text-neutral-950 mb-1.5">
                Set tables in seconds
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Drop a table QR stand once—no reprinting menus when prices or specials change.
              </p>
            </div>
          </div>

          <div className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm hover:shadow-md transition-all">
            <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
              <img
                src="/images/guest-dining.jpg"
                alt="Guest scanning table QR code with smartphone"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#ff5a1f] mb-1">
                At the Table
              </div>
              <h3 className="text-base font-extrabold text-neutral-950 mb-1.5">
                Scan, browse &amp; order
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Guests order at their own pace right from their phone, with zero app downloads.
              </p>
            </div>
          </div>

          <div className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm hover:shadow-md transition-all">
            <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
              <img
                src="/images/staff-chef.jpg"
                alt="Chef plating wood-fired Margherita pizza"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#ff5a1f] mb-1">
                In the Kitchen
              </div>
              <h3 className="text-base font-extrabold text-neutral-950 mb-1.5">
                Cook &amp; plate clearly
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Every table order arrives clean and organized so the kitchen stays focused on the food.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <div className="rounded-3xl border border-orange-200 bg-[#ff5a1f] px-6 py-14 text-white shadow-xl shadow-[#ff5a1f]/15">
          <h2 className="font-landing-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Ready for tonight’s service?
          </h2>
          <p className="mx-auto max-w-lg text-sm sm:text-base text-orange-100 mb-8">
            Create your restaurant workspace, print your table QR codes, and start taking orders in minutes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="rounded-xl bg-white px-7 py-3.5 text-sm font-extrabold text-[#ff5a1f] shadow-lg hover:bg-neutral-100 active:scale-[0.98] transition-all"
            >
              Create restaurant account
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-white/30 bg-black/10 px-7 py-3.5 text-sm font-bold text-white hover:bg-black/20 transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* SEO Content Sections */}
      <section className="border-t border-neutral-200 bg-neutral-50 py-16 px-6">
        <div className="mx-auto max-w-6xl grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3">
            <h2 className="font-landing-display text-xl font-extrabold text-neutral-950">
              QR Code Menu for Restaurants
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600">
              A QR code menu lets diners view your complete food and beverage selection on their own smartphones without waiting for a physical menu card. With MenuBoard, you can generate unique table QR codes for every seat in your dining room. When a guest scans the code, your mobile-friendly menu opens instantly in their browser—no app download required. You can highlight chef specials, display high-resolution dish photos, and let guests place orders or call a waiter with a single tap, reducing table wait times and improving turnover.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3">
            <h2 className="font-landing-display text-xl font-extrabold text-neutral-950">
              Digital Restaurant Menu Software
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600">
              Modern dining rooms need flexible digital restaurant menu software that adapts as quickly as your kitchen. MenuBoard replaces static PDFs and costly reprints with an interactive, photo-rich menu that looks great on every screen. Organize dishes by categories, mark vegetarian or spicy options, showcase combos, and keep descriptions clear. Whenever an ingredient runs out or a seasonal dish launches, you can toggle availability in real time so guests always see an accurate, up-to-date menu.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3">
            <h2 className="font-landing-display text-xl font-extrabold text-neutral-950">
              Online Food Ordering System
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600">
              Streamline table service with an integrated online food ordering system built for dine-in and takeaway. Guests can browse dishes, customize items, add notes for the kitchen, and submit their order directly from their table. Orders appear immediately on your staff dashboard, minimizing manual order-taking errors and freeing up servers to focus on hospitality. Combined with instant GST-compliant billing and UPI QR payment support, MenuBoard speeds up the entire dining cycle from first scan to final checkout.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3">
            <h2 className="font-landing-display text-xl font-extrabold text-neutral-950">
              Restaurant Menu Management Software
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600">
              Managing multiple categories, daily specials, and price revisions is effortless with MenuBoard&apos;s restaurant menu management software. From a single dashboard, owners and managers can add new dishes, upload appetizing photos, adjust prices, and organize menu sections in minutes. Changes sync instantly across all table QR codes, eliminating the delay and expense of reprinting paper menus. Whether you run a single-location bistro or a multi-floor dining hall, your menu stays consistent and easy to maintain.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3">
            <h2 className="font-landing-display text-xl font-extrabold text-neutral-950">
              Contactless Menu for Restaurants
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600">
              A contactless menu for restaurants gives guests a clean, hygienic, and convenient way to dine. Instead of passing shared laminated menus from table to table, customers simply scan the table QR stand with their phone camera. They can browse at their own pace, call a waiter when needed, and settle their bill using UPI QR codes. Contactless ordering not only enhances guest comfort but also reduces clutter on the table and streamlines front-of-house operations.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3">
            <h2 className="font-landing-display text-xl font-extrabold text-neutral-950">
              Digital Menu for Cafes
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600">
              Cafes and coffee shops thrive on fast service and visually appealing offerings. With a digital menu for cafes, you can showcase specialty coffees, fresh bakes, smoothies, and all-day breakfast items with enticing photos and clear pricing. Customers seated indoors or on the patio can scan, order, and pay without standing in long counter queues. Updating morning specials or sold-out pastries takes seconds, helping your cafe deliver a smooth, modern experience during peak hours.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3 md:col-span-2">
            <h2 className="font-landing-display text-xl font-extrabold text-neutral-950">
              Restaurant Technology Solutions
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600">
              MenuBoard brings together essential restaurant technology solutions in one lightweight, easy-to-use platform. From QR code table ordering and live waiter call alerts to GST/VAT billing and UPI payment integration, every feature is designed for real-world hospitality workflows in India. You don&apos;t need expensive hardware or complex IT setup—just sign up, build your digital menu, print your table QR codes, and start serving guests faster.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits & How MenuBoard Works */}
      <section className="border-t border-neutral-200 bg-white py-16 px-6">
        <div className="mx-auto max-w-6xl grid gap-10 md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="font-landing-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
              Benefits of Digital Menus
            </h2>
            <ul className="space-y-2.5 text-sm sm:text-base text-neutral-600 list-disc pl-5">
              <li>Eliminate recurring printing costs with instant price and item updates.</li>
              <li>Increase average order value using appetizing dish photography and clear descriptions.</li>
              <li>Serve guests faster with direct table-to-kitchen ordering and waiter call alerts.</li>
              <li>Provide a hygienic, contactless dining experience on any smartphone browser.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-landing-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
              How MenuBoard Works
            </h2>
            <ol className="space-y-2.5 text-sm sm:text-base text-neutral-600 list-decimal pl-5">
              <li>Create your restaurant account and add your menu categories, dishes, and prices.</li>
              <li>Generate and print unique QR codes for each table or counter.</li>
              <li>Guests scan the QR code, browse your digital menu, and place orders from their phone.</li>
              <li>Receive live orders on your dashboard and generate GST bills with UPI QR in seconds.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* Industries We Serve */}
      <section id="industries" className="border-t border-neutral-200 bg-neutral-50 py-16 px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-landing-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 mb-4">
            Industries We Serve
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 max-w-2xl mb-8">
            MenuBoard is built for hospitality and food businesses of all sizes across India.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm font-semibold text-neutral-800">
            {[
              'Restaurants',
              'Cafes and coffee shops',
              'Cloud kitchens',
              'Hotels and resorts',
              'Fast food outlets',
              'Bakeries',
              'Food courts',
              'Bars and lounges',
            ].map((industry) => (
              <div
                key={industry}
                className="rounded-xl border border-neutral-200 bg-white px-4 py-3.5 text-center shadow-xs"
              >
                {industry}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="border-t border-neutral-200 bg-white py-16 px-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <h2 className="font-landing-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <div className="rounded-2xl border border-neutral-200 p-5">
              <h3 className="font-bold text-neutral-950 mb-1.5">
                Do guests need to download an app to view the digital menu?
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                No. Guests simply scan the table QR code with their smartphone camera, and your MenuBoard digital menu opens instantly in their mobile web browser.
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-200 p-5">
              <h3 className="font-bold text-neutral-950 mb-1.5">
                Can I update food items and prices anytime?
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Yes. You can add dishes, change prices, or mark items out of stock from your dashboard, and every table QR code updates immediately.
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-200 p-5">
              <h3 className="font-bold text-neutral-950 mb-1.5">
                Does MenuBoard support Indian GST billing and UPI payments?
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Yes. MenuBoard includes built-in GST/VAT invoice generation and UPI QR code support so you can close tables quickly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 py-10 text-xs text-neutral-500">
        <div className="mx-auto max-w-6xl px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-1.5">
            <div className="flex items-center gap-2">
              <img src="/images/logo.png" alt="MenuBoard logo" className="h-6 w-6 object-contain" />
              <span className="font-bold text-neutral-900">MenuBoard</span>
            </div>
            <span>Digital Menu &amp; QR Code Ordering Software for Restaurants in India · menuboard.in</span>
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-5 font-semibold text-neutral-600">
            <a href="#guest-journey" className="hover:text-neutral-950 transition-colors">Features</a>
            <a href="#industries" className="hover:text-neutral-950 transition-colors">Industries</a>
            <a href="#faq" className="hover:text-neutral-950 transition-colors">FAQ</a>
            <Link to="/login" className="hover:text-neutral-950 transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-[#ff5a1f] transition-colors">Get Started</Link>
          </nav>
        </div>
      </footer>

      {/* Pure HTML/CSS Animated Scan-to-Order Demo Below Footer */}
      <section className="border-t border-neutral-200 bg-neutral-50 py-16 px-6">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff5a1f] mb-2">
            Live Walkthrough
          </p>
          <h2 className="font-landing-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 mb-3">
            Watch how a guest orders in 7 seconds
          </h2>
          <p className="text-sm text-neutral-600 mb-10 max-w-lg mx-auto">
            Point the camera at the table card, tap your dishes, and your order is on its way.
          </p>

          <div className="relative mx-auto flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
            {/* Table QR Stand */}
            <div className="relative flex flex-col items-center">
              <div className="rounded-2xl border-2 border-neutral-900 bg-white p-4 shadow-md w-40">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#ff5a1f] mb-2">
                  Table 07
                </div>
                <div className="relative mx-auto h-28 w-28 rounded-xl border border-neutral-200 bg-white p-1.5 overflow-hidden">
                  <QrCodeSvg className="h-full w-full" />
                  {/* Animated Orange Scan Beam */}
                  <div className="animate-mb-scan-beam absolute left-1 right-1 h-0.5 bg-[#ff5a1f] shadow-[0_0_8px_2px_rgba(255,90,31,0.75)]" />
                </div>
                <div className="mt-2 text-[10px] font-bold text-neutral-700">
                  Scan to Order
                </div>
              </div>
              <div className="h-2.5 w-28 rounded-b-lg bg-neutral-900" />
            </div>

            {/* Animated Arrow */}
            <div className="hidden sm:flex items-center text-[#ff5a1f] font-black text-xl">
              →
            </div>

            {/* Animated iPhone */}
            <div className="animate-mb-phone-bob relative w-[240px] rounded-[2.75rem] border-[6px] border-neutral-900 bg-neutral-900 p-1.5 shadow-2xl">
              <div className="relative h-[430px] w-full overflow-hidden rounded-[2.2rem] bg-white flex flex-col">
                {/* iPhone Status Bar + Dynamic Island */}
                <div className="relative flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[10px] font-bold text-neutral-900">
                  <span>9:41</span>
                  <div className="absolute left-1/2 top-2 -translate-x-1/2 h-4 w-16 rounded-full bg-neutral-900" />
                  <div className="flex items-center gap-1">
                    <span className="inline-block h-2 w-3 rounded-[2px] border border-neutral-900 bg-neutral-900" />
                  </div>
                </div>

                {/* Screen Content Area */}
                <div className="relative flex-1">
                  {/* Phase 1: Scanning */}
                  <div className="animate-mb-screen-scan absolute inset-0 flex flex-col items-center justify-center p-5 text-center">
                    <div className="mb-4 rounded-2xl border-2 border-dashed border-[#ff5a1f] bg-orange-50/50 p-3">
                      <QrCodeSvg className="h-24 w-24" />
                    </div>
                    <div className="text-xs font-extrabold text-neutral-900">Scanning Table 07…</div>
                    <div className="mt-1 text-[11px] text-neutral-500">Opening menu in Safari</div>
                  </div>

                  {/* Phase 2: Browsing & Adding */}
                  <div className="animate-mb-screen-menu absolute inset-0 flex flex-col justify-between p-4 text-left">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-extrabold text-neutral-900">Dinner Menu</span>
                        <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#ff5a1f]">Table 07</span>
                      </div>
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5 rounded-xl border border-orange-200 bg-orange-50/40 p-2">
                          <img src="/images/margherita.jpg" alt="Margherita" className="h-10 w-10 rounded-lg object-cover" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-neutral-900 truncate">Margherita</div>
                            <div className="text-[10px] font-bold text-[#ff5a1f]">$18.00</div>
                          </div>
                          <span className="rounded-md bg-[#ff5a1f] px-2 py-0.5 text-[10px] font-bold text-white">✓</span>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-xl border border-neutral-100 bg-neutral-50 p-2">
                          <img src="/images/yuzu-tonic.jpg" alt="Yuzu Tonic" className="h-10 w-10 rounded-lg object-cover" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-neutral-900 truncate">Yuzu Tonic</div>
                            <div className="text-[10px] font-bold text-[#ff5a1f]">$7.00</div>
                          </div>
                          <span className="rounded-md bg-neutral-200 px-2 py-0.5 text-[10px] font-bold text-neutral-700">+</span>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#ff5a1f] py-2.5 text-center text-xs font-extrabold text-white shadow-sm">
                      Place Order • $18.00
                    </div>
                  </div>

                  {/* Phase 3: Order Confirmed */}
                  <div className="animate-mb-screen-done absolute inset-0 flex flex-col items-center justify-center p-5 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-xl font-black text-[#ff5a1f]">
                      ✓
                    </div>
                    <div className="text-sm font-extrabold text-neutral-950">Order Placed!</div>
                    <div className="mt-1 text-[11px] text-neutral-500">Coming to Table 07</div>
                    <div className="mt-4 h-1.5 w-32 rounded-full bg-neutral-100 overflow-hidden">
                      <div className="h-full w-3/4 rounded-full bg-[#ff5a1f]" />
                    </div>
                  </div>
                </div>

                {/* iPhone Home Indicator */}
                <div className="pb-2 pt-1 flex justify-center">
                  <div className="h-1 w-24 rounded-full bg-neutral-900/80" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
