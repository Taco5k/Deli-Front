// A fresh database gives the "User" and "Delivery" roles no permissions, and the API's
// permission filter then answers 403 to every logged-in shopper or driver. This grants
// each role what its screens need.
import { request } from './api.ts'

type Grants = Record<string, string[]>

const shopper: Grants = {
  'home-page': ['get', 'get-my-who-are-we', 'get-discover-deli'],
  categories: ['get-all', 'get-by-id'],
  items: ['get-all', 'get-by-id', 'search', 'items-you-may-like', 'get-price-range', 'get-all-reviews', 'get-review-by-id', 'create-review', 'update-review', 'get-my-wishlist', 'add-or-remove-item-to-wishlist'],
  packages: ['get-all', 'get-by-id'],
  governorates: ['get-all', 'get-by-id'],
  states: ['get-all'],
  testmonials: ['get-all', 'get-by-id'],
  partners: ['get-all', 'get-by-id'],
  news: ['get-all', 'get-by-id'],
  questions: ['get-all'],
  appsettings: ['get-my-app-setting', 'get-orders-lock-status'],
  'about-us': ['get-quality-tools', 'get-all-mile-stones', 'get-mile-stone', 'get-our-mission', 'get-deli-difference'],
  cart: ['get', 'add-to-cart', 'update-cart', 'delete-from-cart'],
  addresss: ['get-my-addresses', 'get', 'create', 'update', 'delete'],
  orders: ['create', 'get-my-orders', 'get-by-id', 'rating', 'check-coupon', 'get-delivery-price'],
  users: ['get-my-profile'],
  auth: ['update-password', 'subscribe-to-news', 'un-subscribe-to-news'],
  notifications: ['get-all'],
  permissions: ['my-permissions'],
  'feed-backs': ['create'],
}

const driver: Grants = {
  orders: ['get-all', 'get-by-id', 'change-status'],
  users: ['get-my-profile'],
  notifications: ['get-all'],
  permissions: ['my-permissions'],
}

export async function grantRolePermissions(adminToken: string) {
  const perms = await request(adminToken, 'GET', '/api/permissions?PageNumber=1&PageSize=300')
  const roles = await request(adminToken, 'GET', '/api/roles')
  for (const [roleName, grants] of [['User', shopper], ['Delivery', driver]] as const) {
    const ids = perms.data.flatMap((s: any) =>
      s.actions.filter((a: any) => grants[s.subject]?.includes(a.action)).map((a: any) => a.id),
    )
    const role = roles.data.find((r: any) => r.name === roleName)
    await request(adminToken, 'PUT', `/api/roles/${role.id}/permissions`, { permissions: ids })
    console.log(`  ${roleName} role: ${ids.length} permissions`)
  }
}
