// Small fetch wrapper for the Deli API. Each call can run as a different user.
export const API = process.env.API_URL ?? 'http://localhost:5152'

export async function request<T = any>(token: string, method: string, path: string, body?: unknown): Promise<T> {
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
  // A few endpoints answer with plain text such as "done".
  try {
    return text ? JSON.parse(text) : (undefined as T)
  } catch {
    return text as T
  }
}

export const login = (email: string, password: string) =>
  request('', 'POST', '/api/login', { email, password })

export const loginDriver = (phoneNumber: string, password: string) =>
  request('', 'POST', '/api/loginfordelivery', { phoneNumber, password })
