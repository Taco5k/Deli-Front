export type CartLine = {
  id: string
  itemId: string
  name: string
  image: string | null
  quantity: number
  maxQuantity: number
  price: number
  originalPrice: number
  isPackage: boolean
}
type Cart = { cartOrderDto: CartLine[]; totalPrice: number }

export function useCart() {
  const cart = useState<Cart | null>('cart', () => null)
  const busy = useState<string | null>('cart-busy', () => null)
  const count = computed(() => cart.value?.cartOrderDto.reduce((n, l) => n + l.quantity, 0) ?? 0)

  async function refresh() {
    const token = useCookie<string | null>('deli_token')
    if (!token.value) return reset()
    try {
      cart.value = await api<Cart>('/api/cart')
    } catch {
      // A new account has no cart until the first item is added.
      cart.value = { cartOrderDto: [], totalPrice: 0 }
    }
  }

  async function add(itemId: string, quantity = 1) {
    const token = useCookie<string | null>('deli_token')
    if (!token.value) {
      await navigateTo({ path: '/login', query: { next: useRoute().fullPath } })
      return
    }
    busy.value = itemId
    try {
      await api('/api/cart', { method: 'POST', body: { orderCarForm: [{ itemId, quantity }] } })
      await refresh()
    } finally {
      busy.value = null
    }
  }

  async function setQuantity(itemId: string, quantity: number) {
    busy.value = itemId
    try {
      await api(`/api/cart/updatecart/${itemId}`, { method: 'PUT', query: { quantity } })
      await refresh()
    } finally {
      busy.value = null
    }
  }

  async function remove(line: CartLine) {
    busy.value = line.itemId
    try {
      await api('/api/cart', { method: 'DELETE', query: { ProductId: line.itemId, Quantity: line.quantity } })
      await refresh()
    } finally {
      busy.value = null
    }
  }

  function reset() {
    cart.value = null
  }

  return { cart, count, busy, refresh, add, setQuantity, remove, reset }
}
