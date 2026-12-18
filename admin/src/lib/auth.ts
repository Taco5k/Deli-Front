import { reactive } from 'vue'

type User = { id: string; fullName: string; email: string; userType: number; inventoryId: string | null }

const saved = localStorage.getItem('deli_admin')

export const auth = reactive({
  token: saved ? (JSON.parse(saved).token as string) : null,
  user: saved ? (JSON.parse(saved).user as User) : null,

  set(token: string, user: User) {
    this.token = token
    this.user = user
    localStorage.setItem('deli_admin', JSON.stringify({ token, user }))
  },
  logout() {
    this.token = null
    this.user = null
    localStorage.removeItem('deli_admin')
  },
})
