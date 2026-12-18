// Customers, drivers and about five months of orders, so the admin dashboard has real history.
// Orders go through the real API flow (cart -> order -> accept -> pick up -> deliver), so
// stock, totals, sold counts and driver wallets stay consistent. Afterwards db.ts moves the
// timestamps into the past. A fixed random seed keeps every run identical.
import { login, loginDriver, request } from './api.ts'
import { backdate, verifyEmails, type OrderTimeline, type UserDate } from './db.ts'
import { customers, drivers, reviewComments } from './people.ts'

const DAYS = 150
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// mulberry32: tiny deterministic PRNG.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = rng(2026)
const between = (min: number, max: number) => min + rand() * (max - min)
const int = (min: number, max: number) => Math.floor(between(min, max + 1))
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)]

// Poisson sample for "how many orders today".
function poisson(mean: number) {
  const limit = Math.exp(-mean)
  let k = 0
  let p = 1
  do {
    k++
    p *= rand()
  } while (p > limit)
  return k - 1
}

type Ctx = { adminToken: string; stockToken: string; password: string }
type Stock = { id: string; name: string; available: number }
type Line = { id: string; quantity: number; itemIds: string[] }

export async function seedPeopleAndOrders({ adminToken, stockToken, password }: Ctx) {
  const now = Date.now()
  const start = now - DAYS * DAY

  // --- delivery drivers ---------------------------------------------------------------
  const govs = await request(adminToken, 'GET', '/api/governorates?PageNumber=1&PageSize=50')
  const govByName = new Map<string, string>(govs.data.map((g: any) => [g.enName, g.id]))
  const driverTokens: { id: string; token: string }[] = []
  const userDates: UserDate[] = []
  for (const d of drivers) {
    const vehicle = await request(adminToken, 'POST', '/api/vehicles', {
      governorateId: govByName.get('Baghdad'), number: d.vehicle.number, model: d.vehicle.model,
      chassicNumber: d.vehicle.chassis, color: d.vehicle.color,
    })
    await request(adminToken, 'POST', '/api/createdelivery', {
      vehicleId: vehicle.id, phoneNumber: d.phone, fullName: d.name, password,
    })
    const user = await loginDriver(d.phone, password)
    driverTokens.push({ id: user.id, token: user.token })
    userDates.push({ id: user.id, created: new Date(start - int(10, 40) * DAY) })
  }
  console.log(`  ${drivers.length} delivery drivers`)

  // --- customers ----------------------------------------------------------------------
  // Registration emails an OTP; demo accounts are activated directly in the database instead.
  for (const c of customers) {
    await request('', 'POST', '/api/register', { email: c.email, password, fullName: c.name })
  }
  await verifyEmails(customers.map((c) => c.email))

  const shoppers: { id: string; token: string; addressId: string; outside: boolean; weight: number; firstOrder?: number }[] = []
  for (const [i, c] of customers.entries()) {
    const user = await login(c.email, password)
    const govId = govByName.get(c.governorate)!
    const states = await request(user.token, 'GET', `/api/states?PageNumber=1&PageSize=50&GovernorateId=${govId}`)
    const state = states.data.find((s: any) => s.name === c.state) ?? states.data[0]
    const address = await request(user.token, 'POST', '/api/addresss', {
      name: c.governorate === 'Baghdad' ? 'Home' : 'Work', fullAddress: c.address,
      latitude: c.lat, longitude: c.lng, governorateId: govId, stateId: state.id, phoneNumber: c.phone,
    })
    // A few loyal workshop customers order often; most order once or twice.
    const weight = i === 0 ? 6 : i % 7 === 3 ? 5 : i % 3 === 0 ? 2 : 1
    shoppers.push({ id: user.id, token: user.token, addressId: address.id, outside: c.governorate !== 'Baghdad', weight })
  }
  console.log(`  ${customers.length} customers`)

  // --- what can be ordered ------------------------------------------------------------
  const itemsRes = await request(adminToken, 'GET', '/api/items?PageNumber=1&PageSize=100')
  const stock = new Map<string, Stock>(
    itemsRes.data.map((i: any) => [i.id, { id: i.id, name: i.name, available: i.availableQuantity }]),
  )
  const packagesRes = await request(adminToken, 'GET', '/api/packages?PageNumber=1&PageSize=20')
  const kits = packagesRes.data.map((p: any) => ({ id: p.id, itemIds: p.items.map((i: any) => i.id) as string[] }))
  const items = [...stock.values()]

  function chooseLines(): Line[] {
    const lines: Line[] = []
    if (kits.length && rand() < 0.1) {
      const kit = pick(kits)
      if (kit.itemIds.every((id: string) => stock.get(id)!.available > 10)) lines.push({ id: kit.id, quantity: 1, itemIds: kit.itemIds })
    }
    const count = lines.length ? int(0, 1) : pick([1, 1, 1, 2, 2, 3])
    for (let n = 0; n < count; n++) {
      const item = pick(items)
      const quantity = pick([1, 1, 1, 2, 2, 3])
      if (item.available - quantity < 10 || lines.some((l) => l.id === item.id)) continue
      lines.push({ id: item.id, quantity, itemIds: [item.id] })
    }
    return lines
  }
  const reserve = (lines: Line[]) => {
    for (const l of lines) for (const id of l.itemIds) stock.get(id)!.available -= l.quantity
  }

  // --- plan the order days ------------------------------------------------------------
  // Demand grows over the period, dips on Fridays and peaks on Thursdays.
  const plan: { placed: Date; shopper: (typeof shoppers)[number] }[] = []
  const weighted = shoppers.flatMap((s) => Array(s.weight).fill(s))
  for (let day = 0; day <= DAYS; day++) {
    const date = new Date(start + day * DAY)
    const growth = 0.9 + (day / DAYS) * 1.6
    const weekday = date.getUTCDay() === 5 ? 0.35 : date.getUTCDay() === 4 ? 1.3 : 1
    const count = poisson(growth * weekday)
    for (let n = 0; n < count; n++) {
      // Baghdad hours 9:00 to 22:00 are 6:00 to 19:00 UTC.
      const placed = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), int(6, 18), int(0, 59)))
      if (placed.getTime() > now - 20 * MINUTE) continue
      plan.push({ placed, shopper: pick(weighted) })
    }
  }
  plan.sort((a, b) => a.placed.getTime() - b.placed.getTime())

  // --- place and progress every order -------------------------------------------------
  const timelines: OrderTimeline[] = []
  const reviews: { token: string; itemId: string; userId: string; after: Date }[] = []
  for (const [index, { placed, shopper }] of plan.entries()) {
    const lines = chooseLines()
    if (!lines.length) continue
    shopper.firstOrder ??= placed.getTime()

    await request(shopper.token, 'POST', '/api/cart', { orderCarForm: lines.map((l) => ({ itemId: l.id, quantity: l.quantity })) })
    const order = await request(shopper.token, 'POST', '/api/orders', {
      addressId: shopper.addressId, orderDate: placed.toISOString().replace('Z', ''),
    })
    const t: OrderTimeline = { id: order.id, number: order.orderNumber, placed }
    timelines.push(t)

    // Decide the outcome, then walk the real status flow as far as "now" allows.
    const roll = index >= plan.length - 3 ? 1 : rand()
    if (roll < 0.05) {
      t.rejected = new Date(placed.getTime() + between(1, 5) * HOUR)
      if (t.rejected.getTime() < now) await status(stockToken, t.id, 7)
      else delete t.rejected
      continue
    }
    if (roll < 0.12) {
      t.canceled = new Date(placed.getTime() + between(0.5, 4) * HOUR)
      if (t.canceled.getTime() < now) await status(stockToken, t.id, 6)
      else delete t.canceled
      continue
    }

    // Orders from the last two days are still being worked on, so the dashboard
    // always has something pending, out for delivery and so on.
    // The newest three always wait for approval.
    const stopAt = index >= plan.length - 3 ? 1 : now - placed.getTime() < 48 * HOUR ? pick([1, 2, 3, 4, 5]) : 5

    const driver = pick(driverTokens)
    const accepted = new Date(placed.getTime() + between(15, 120) * MINUTE)
    const pickedUp = new Date(accepted.getTime() + between(1, 4) * HOUR)
    const delivering = new Date(pickedUp.getTime() + between(10, 40) * MINUTE)
    const delivered = new Date(delivering.getTime() + (shopper.outside ? between(20, 40) : between(1, 3)) * HOUR)
    if (stopAt < 2 || accepted.getTime() > now) continue
    await status(stockToken, t.id, 2, driver.id)
    reserve(lines)
    t.accepted = accepted
    if (stopAt < 3 || pickedUp.getTime() > now) continue
    await status(stockToken, t.id, 3)
    t.pickedUp = pickedUp
    if (stopAt < 4 || delivering.getTime() > now) continue
    await status(driver.token, t.id, 4)
    t.delivering = delivering
    if (stopAt < 5 || delivered.getTime() > now) continue
    await status(driver.token, t.id, 5)
    t.delivered = delivered

    if (rand() < 0.7) {
      const rating = pick([5, 5, 5, 4, 4, 3])
      await request(shopper.token, 'PUT', `/api/orders/rating/${t.id}`, { rating })
    }
    for (const l of lines) if (l.itemIds.length === 1 && rand() < 0.25) reviews.push({ token: shopper.token, itemId: l.id, userId: shopper.id, after: delivered })
  }

  // One review per customer and item.
  const seen = new Set<string>()
  const reviewDates: UserDate[] = []
  for (const r of reviews) {
    const key = r.userId + r.itemId
    if (seen.has(key)) continue
    seen.add(key)
    const [rating, comment] = pick(reviewComments)
    const review = await request(r.token, 'POST', '/api/items/createreview', { itemId: r.itemId, rating, comment })
    reviewDates.push({ id: review.id, created: new Date(Math.min(now, r.after.getTime() + between(4, 72) * HOUR)) })
  }

  for (const s of shoppers) {
    const first = s.firstOrder ?? now - int(5, DAYS) * DAY
    userDates.push({ id: s.id, created: new Date(Math.max(start - 30 * DAY, first - between(1, 20) * DAY)) })
  }
  await backdate(timelines, userDates, reviewDates)

  const byStatus = (key: keyof OrderTimeline) => timelines.filter((t) => t[key]).length
  console.log(
    `  ${timelines.length} orders over ${DAYS} days: ${byStatus('delivered')} delivered, ` +
      `${byStatus('canceled')} canceled, ${byStatus('rejected')} rejected, ${reviewDates.length} reviews`,
  )
}

function status(token: string, id: string, orderStatus: number, deliveryId?: string) {
  return request(token, 'PUT', `/api/orders/changestatus/${id}`, { orderStatus, deliveryId })
}
