export async function getDashboardData() {
  const response = await fetch('/api/dashboard')
  const payload = await response.json()

  if (!response.ok) {
    throw new Error(payload.error || 'Dashboard API request failed')
  }

  if (payload.source !== 'mongodb') {
    throw new Error('The running API is returning demo data. Restart the MongoDB-backed server.')
  }

  return payload
}
