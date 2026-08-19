import { useEffect, useRef, useState } from 'react'
import { getLiveLocation, reverseGeocode, sendLocationPoint } from '../services/locationApi'

const trackerId = 'operator-01'

function formatTime(value) {
  return value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--'
}

function riskClass(level = 'LOW') {
  return level.toLowerCase()
}

export default function LocationPage({ onAction }) {
  const [snapshot, setSnapshot] = useState(null)
  const [tracking, setTracking] = useState(false)
  const [error, setError] = useState('')
  const [place, setPlace] = useState(null)
  const [placeLoading, setPlaceLoading] = useState(false)
  const watchId = useRef(null)
  const lastGeocodedPoint = useRef('')

  useEffect(() => {
    getLiveLocation(trackerId).then(setSnapshot).catch(() => setError('Start the backend to load location intelligence.'))
    return () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current)
    }
  }, [])

  useEffect(() => {
    const current = snapshot?.current
    if (!current) return

    const pointKey = `${current.lat.toFixed(4)},${current.lng.toFixed(4)}`
    if (lastGeocodedPoint.current === pointKey) return
    lastGeocodedPoint.current = pointKey
    setPlaceLoading(true)
    reverseGeocode(current.lat, current.lng)
      .then(setPlace)
      .catch(() => setPlace({ label: 'Current location', detail: 'Address unavailable' }))
      .finally(() => setPlaceLoading(false))
  }, [snapshot])

  const publishPosition = async (position) => {
    const localPoint = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
      speed: position.coords.speed || 0,
      heading: position.coords.heading || 0,
      timestamp: new Date(position.timestamp).toISOString(),
    }
    try {
      const next = await sendLocationPoint({
        trackerId,
        ...localPoint,
      })
      setSnapshot(next)
      setError('')
    } catch (requestError) {
      setSnapshot((previous) => ({
        trackerId,
        status: 'local_only',
        current: localPoint,
        trail: [...(previous?.trail || []), localPoint].slice(-24),
        intelligence: previous?.intelligence || null,
        alerts: previous?.alerts || [],
      }))
      setError(`Location captured, but the safety API is unavailable: ${requestError.message}`)
    }
  }

  const handleLocationError = (locationError) => {
    const messages = {
      1: 'Location permission was denied. Allow location access in the browser address-bar settings and try again.',
      2: 'Your device could not determine the current location. Turn on device location and try again.',
      3: 'Location request timed out. Check your connection and try again.',
    }
    setTracking(false)
    setError(messages[locationError.code] || 'Location permission or device location is unavailable.')
  }

  const startTracking = () => {
    if (!navigator.geolocation) {
      setError('This browser does not support location tracking.')
      return
    }
    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      setError('Location access requires HTTPS or localhost. Open the app through the Vite localhost URL.')
      return
    }
    setError('')
    setTracking(true)
    const options = { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    navigator.geolocation.getCurrentPosition(publishPosition, handleLocationError, options)
    watchId.current = navigator.geolocation.watchPosition(publishPosition, handleLocationError, options)
    onAction('Live location tracking started')
  }

  const stopTracking = () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current)
    watchId.current = null
    setTracking(false)
    onAction('Live location tracking paused')
  }

  const current = snapshot?.current
  const intelligence = snapshot?.intelligence
  const level = intelligence?.level || 'LOW'
  const navigationUrl = current
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${current.lat},${current.lng}`)}`
    : ''

  const openNavigation = () => {
    if (!current) {
      setError('Getting your current location before opening navigation...')
      startTracking()
      return
    }

    const navigationWindow = window.open(navigationUrl, '_blank', 'noopener,noreferrer')
    if (!navigationWindow) {
      setError('Navigation popup was blocked. Allow popups for this site and try again.')
      return
    }
    onAction('Google Maps navigation opened')
  }

  return (
    <div className="location-grid">
      <section className="panel location-map-panel">
        <div className="panel-head"><div><span className="panel-kicker">LIVE LOCATION INTELLIGENCE</span><h2>Track a protected operator</h2></div><span className={`location-status ${tracking ? 'is-live' : ''}`}><i />{tracking ? 'TRACKING' : 'PAUSED'}</span></div>
        <div className="location-map" aria-label="Live location map">
          <div className="map-grid" />
          <div className="map-road road-one" /><div className="map-road road-two" />
          <div className="map-zone zone-one"><span>RISK ZONE</span></div>
          <div className="map-point" style={{ left: current ? '58%' : '54%', top: current ? '42%' : '50%' }}><span className="point-pulse" /><b>01</b></div>
          <span className="map-label map-label-one">MONITORED ROUTE</span><span className="map-label map-label-two">CHECK-IN CORRIDOR</span>
          {!current && <div className="map-empty">Waiting for a location signal</div>}
        </div>
        <div className="location-controls"><div><strong className="location-place">{placeLoading ? 'Finding current location...' : place?.label || (current ? 'Current location' : 'No location yet')}</strong><small>{place?.detail || (current ? `${current.lat.toFixed(5)}, ${current.lng.toFixed(5)}` : 'Allow location access to begin')} · Last signal {formatTime(current?.timestamp)} · Accuracy {current ? `${Math.round(current.accuracy)}m` : '--'}</small></div><div className="location-actions"><button className="button light map-link" onClick={openNavigation}>⌖ {current ? 'Open navigation map' : 'Get location & navigate'}</button><button className="button dark" onClick={tracking ? stopTracking : startTracking}>{tracking ? 'Pause tracking' : 'Start live tracking'}</button></div></div>
        {error && <p className="assessment-error">{error}</p>}
      </section>

      <section className={`panel location-risk-panel ${riskClass(level)}`}>
        <div className="panel-head"><div><span className="panel-kicker">AI ROUTE JUDGMENT</span><h2>Should this route continue?</h2></div><strong className="location-score">{intelligence ? intelligence.score : '--'}</strong></div>
        <div className="location-risk-level">{level} RISK</div>
        <p className="location-recommendation">{intelligence?.recommendation || 'Start tracking to receive a context-aware route recommendation.'}</p>
        <div className="location-signals">{(intelligence?.signals || [{ label: 'Route deviation', value: 'Waiting', status: 'PENDING' }, { label: 'Location confidence', value: 'Waiting', status: 'PENDING' }, { label: 'Environment signal', value: 'Waiting', status: 'PENDING' }]).map((signal) => <div className="location-signal" key={signal.label}><span>{signal.label}</span><strong>{signal.value}</strong><small className={signal.status === 'WATCH' ? 'signal-watch' : ''}>{signal.status}</small></div>)}</div>
        <div className="location-zone"><span>Nearest context</span><strong>{intelligence?.zone || 'Awaiting location context'}</strong></div>
      </section>

      <section className="panel location-trail-panel">
        <div className="panel-head"><div><span className="panel-kicker">MOVEMENT HISTORY</span><h2>Recent location signals</h2></div><span className="tag">{snapshot?.trail?.length || 0} POINTS</span></div>
        <div className="trail-list">{snapshot?.trail?.length ? [...snapshot.trail].reverse().slice(0, 6).map((point) => <div className="trail-row" key={`${point.timestamp}-${point.lat}`}><span className="trail-dot" /><span><strong>{point.lat.toFixed(5)}, {point.lng.toFixed(5)}</strong><small>{formatTime(point.timestamp)} · ±{Math.round(point.accuracy)}m</small></span><em>{point.speed ? `${Math.round(point.speed * 3.6)} km/h` : 'Stationary'}</em></div>) : <p className="muted">Your movement trail will appear here after the first location signal.</p>}</div>
      </section>

      <section className="panel location-alert-panel">
        <div className="panel-head"><div><span className="panel-kicker">PRIORITIZED ALERTS</span><h2>Safety check-ins</h2></div><span className="tag red-tag">{snapshot?.alerts?.length || 0} OPEN</span></div>
        {snapshot?.alerts?.length ? snapshot.alerts.map((alert) => <div className="location-alert" key={alert.timestamp}><span>!</span><div><strong>{alert.level} route concern</strong><small>{alert.message}</small></div><em>{formatTime(alert.timestamp)}</em></div>) : <div className="clear-alert"><span>✓</span><div><strong>No active alerts</strong><small>AI is monitoring movement, accuracy, and nearby risk context.</small></div></div>}
      </section>
    </div>
  )
}
