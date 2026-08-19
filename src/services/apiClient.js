export const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://promptwars-qfa8.onrender.com' : '')

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`
}

export async function requestJson(path, options, errorMessage) {
  const response = await fetch(apiUrl(path), options)
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.error || errorMessage)
  return payload
}
