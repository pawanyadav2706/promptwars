async function request(path, options) {
  const response = await fetch(path, options)
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.error || 'Workspace API request failed')
  return payload
}

export function loginUser(email) {
  return request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
}

export function getPolicies() {
  return request('/api/policies')
}

export function runSimulation(payload) {
  return request('/api/simulations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function getSimulationHistory() {
  return request('/api/simulations')
}
