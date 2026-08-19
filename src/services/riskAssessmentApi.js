import { requestJson } from './apiClient'

export async function assessRouteRisk(payload) {
  return requestJson('/api/ai/risk-assessment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 'AI risk assessment request failed')
}
