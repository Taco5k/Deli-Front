// Fills a fresh API database with demo content through the public API.
// Usage: API_URL=http://localhost:5152 ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run seed
import { bundles, categories } from './catalog.ts'
import { content } from './content.ts'

const API = process.env.API_URL ?? 'http://localhost:5152'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@example.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? '12345678'
const STOCK_EMAIL = 'stock@example.com'
const STOCK_PASSWORD = process.env.DEMO_PASSWORD ?? 'demo1234'

let token = ''

async function call<T = any>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(API + path, {
    method,
    headers: {
      'content-type': 'application/json',
      'accept-language': 'en',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : (undefined as T)
}

async function login(email: string, password: string) {
  token = ''
  const user = await call('POST', '/api/login', { email, password })
  token = user.token
  return user
}

async function main() {
  const admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD)

  const existing = await call('GET', '/api/items?PageNumber=1&PageSize=1')
  if (existing.totalCount > 0) {
    console.log('Database already has items, skipping. Reset the database to seed again.')
    return
  }

  // Items are created against the creator's warehouse, so make one and a stock manager for it.
  const govs = await call('GET', '/api/governorates?PageNumber=1&PageSize=50')
  const baghdad = govs.data.find((g: any) => g.enName === 'Baghdad') ?? govs.data[0]
  const warehouse = await call('POST', '/api/inventorys', {
    name: 'Baghdad Warehouse, Al-Sinak', arName: 'مخزن بغداد، السنك',
    governorateId: baghdad.id, latitude: 33.3337, longitude: 44.4041,
  })
  await call('POST', '/api/createadmin', {
    email: STOCK_EMAIL, password: STOCK_PASSWORD, fullName: 'Mustafa Kareem',
    roleId: admin.roleId, inventoryId: warehouse.id,
  })
  await login(STOCK_EMAIL, STOCK_PASSWORD)

  const itemIds = new Map<string, string>()
  for (const cat of categories) {
    const created = await call('POST', '/api/categories', {
      name: cat.name, arName: cat.arName, description: cat.description,
      arDescription: cat.arDescription, image: cat.image,
    })
    for (const item of cat.items) {
      const it = await call('POST', '/api/items', {
        name: item.name, arName: item.arName,
        mainDetails: item.details, arMainDetails: item.arDetails,
        description: item.description, arDescription: item.arDescription,
        additionalInfo: item.specs, mainImage: item.image, imaages: [item.image],
        refNumber: item.ref, price: item.price, quantity: item.quantity, categoryId: created.id,
      })
      itemIds.set(item.ref, it.id)
      if (item.sale) {
        const now = Date.now()
        await call('POST', '/api/items/addsaletoitem', {
          itemId: it.id, salePrice: item.sale,
          startDate: new Date(now - 86400000).toISOString(),
          endDate: new Date(now + 30 * 86400000).toISOString(),
        })
      }
    }
    console.log(`  ${cat.name}: ${cat.items.length} items`)
  }

  for (const b of bundles) {
    await call('POST', '/api/packages', {
      name: b.name, arName: b.arName, description: b.description, arDescription: b.arDescription,
      image: b.image, price: b.price, itemIds: b.refs.map((r) => itemIds.get(r)),
      startDate: new Date(Date.now() - 86400000).toISOString(),
      endDate: new Date(Date.now() + 60 * 86400000).toISOString(),
    })
  }

  await login(ADMIN_EMAIL, ADMIN_PASSWORD)
  // The singleton home page rows are created on first read.
  for (const path of ['discoverdeli', 'whoarewe', 'statistics']) await call('GET', `/api/homepage/${path}`)
  await call('PUT', '/api/homepage/discoverdeli', content.hero)
  await call('PUT', '/api/homepage/whoarewe', content.about)
  await call('PUT', '/api/homepage/statistics', content.stats)
  const settings = await call('GET', '/api/appsettings/getmyappsetting')
  if (settings.id) await call('PUT', `/api/appsettings/${settings.id}`, content.settings)
  else console.warn('  App settings DTO has no id, contact details were not seeded.')
  for (const t of content.testimonials) await call('POST', '/api/testmonials', t)
  for (const p of content.partners) await call('POST', '/api/partners', p)
  for (const n of content.news) await call('POST', '/api/news', n)
  for (const q of content.questions) await call('POST', '/api/questions', q)

  console.log('Seed finished.')
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
