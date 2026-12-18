export type SessionUser = { id: string; fullName: string; email: string; userType: number }

export function useAuth() {
  const token = useCookie<string | null>('deli_token', { default: () => null, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 })
  const user = useCookie<SessionUser | null>('deli_user', { default: () => null, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 })
  const isLoggedIn = computed(() => !!token.value)

  async function login(email: string, password: string) {
    const res = await api<SessionUser & { token: string }>('/api/login', { method: 'POST', body: { email, password } })
    token.value = res.token
    user.value = { id: res.id, fullName: res.fullName, email: res.email, userType: res.userType }
  }

  function logout() {
    token.value = null
    user.value = null
    useCart().reset()
  }

  return { token, user, isLoggedIn, login, logout }
}
