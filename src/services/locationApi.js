async function request(path, options) {
  const response = await fetch(path, options)
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.error || 'Location API request failed')
  return payload
}

export function getLiveLocation(trackerId) {
  return request(`/api/location/live?trackerId=${encodeURIComponent(trackerId)}`)
}

export function sendLocationPoint(payload) {
  return request('/api/location/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function reverseGeocode(lat, lng) {
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`)
  if (!response.ok) throw new Error('Reverse geocoding failed')

  const payload = await response.json()
  const address = payload.address || {}
  const locality = address.village || address.town || address.city || address.municipality || address.suburb || address.county
  const parts = [locality, address.state].filter(Boolean)

  return {
    label: parts.length ? parts.join(', ') : payload.display_name || 'Current location',
    detail: [address.postcode, address.country].filter(Boolean).join(' · '),
  }
}
