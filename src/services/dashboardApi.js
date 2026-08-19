import { requestJson } from './apiClient'

export async function getDashboardData() {
  const payload = await requestJson('/api/dashboard', undefined, 'Dashboard API request failed')

  if (payload.source !== 'mongodb') {
    throw new Error('The running API is returning demo data. Restart the MongoDB-backed server.')
  }

  return payload
}
