export async function assessRouteRisk(payload) {
  const response = await fetch('/api/ai/risk-assessment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error('AI risk assessment request failed')
  }

  return response.json()
}
