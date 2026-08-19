import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MongoClient } from 'mongodb'

const port = Number(process.env.PORT || 4000)
const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const mongoUri = process.env.MONGODB_URI
let mongoStatus = 'not configured'
let mongoClient

async function connectMongoDB() {
  if (!mongoUri || mongoUri.includes('<db_password>')) {
    mongoStatus = 'password required in .env'
    return
  }

  try {
    mongoClient = new MongoClient(mongoUri)
    await mongoClient.connect()
    await mongoClient.db(process.env.MONGODB_DB_NAME || 'ai_safety_route').command({ ping: 1 })
    mongoStatus = 'connected'
    console.log('MongoDB Atlas connected')
  } catch (error) {
    mongoStatus = 'connection failed'
    console.error(`MongoDB connection failed: ${error.message}`)
  }
}

const locationTrackers = new Map()
const riskZones = [
  { name: 'North transit blind spot', lat: 28.6139, lng: 77.209, radiusKm: 0.7, risk: 0.82 },
  { name: 'East crowding corridor', lat: 28.628, lng: 77.277, radiusKm: 0.55, risk: 0.68 },
]

function distanceKm(first, second) {
  const earthRadiusKm = 6371
  const latDelta = (second.lat - first.lat) * Math.PI / 180
  const lngDelta = (second.lng - first.lng) * Math.PI / 180
  const a = Math.sin(latDelta / 2) ** 2 + Math.cos(first.lat * Math.PI / 180) * Math.cos(second.lat * Math.PI / 180) * Math.sin(lngDelta / 2) ** 2
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function getLocationIntelligence(tracker) {
  const nearestZone = riskZones
    .map((zone) => ({ ...zone, distanceKm: distanceKm(tracker, zone) }))
    .sort((first, second) => first.distanceKm - second.distanceKm)[0]
  const zoneRisk = nearestZone && nearestZone.distanceKm <= nearestZone.radiusKm ? nearestZone.risk : 0.12
  const deviationRisk = tracker.deviationKm > 0.35 ? Math.min(0.92, 0.28 + tracker.deviationKm / 4) : 0.08
  const risk = Math.max(zoneRisk, deviationRisk)
  const level = risk >= 0.75 ? 'HIGH' : risk >= 0.45 ? 'MEDIUM' : 'LOW'
  const recommendation = level === 'HIGH'
    ? 'Pause route and request a safety check-in.'
    : level === 'MEDIUM'
      ? 'Prefer the monitored east corridor and keep check-ins frequent.'
      : 'Continue on the monitored route with standard check-ins.'

  return {
    score: Number(risk.toFixed(2)),
    level,
    recommendation,
    zone: nearestZone && nearestZone.distanceKm <= nearestZone.radiusKm ? nearestZone.name : 'No active risk zone nearby',
    signals: [
      { label: 'Route deviation', value: `${tracker.deviationKm.toFixed(2)} km`, status: tracker.deviationKm > 0.35 ? 'WATCH' : 'CLEAR' },
      { label: 'Location confidence', value: `${Math.max(42, Math.round(100 - tracker.accuracy))}%`, status: tracker.accuracy <= 40 ? 'CLEAR' : 'WATCH' },
      { label: 'Environment signal', value: nearestZone && nearestZone.distanceKm <= nearestZone.radiusKm ? 'Risk zone nearby' : 'Normal baseline', status: zoneRisk >= 0.45 ? 'WATCH' : 'CLEAR' },
    ],
  }
}

function locationSnapshot(trackerId = 'demo-operator') {
  const tracker = locationTrackers.get(trackerId)
  if (!tracker) {
    return { trackerId, status: 'not_started', current: null, trail: [], intelligence: null, alerts: [] }
  }
  return { trackerId, status: 'tracking', current: tracker, trail: tracker.trail, intelligence: getLocationIntelligence(tracker), alerts: tracker.alerts }
}

async function persistLocationEvent(event) {
  if (!mongoClient) return
  try {
    await mongoClient.db(process.env.MONGODB_DB_NAME || 'ai_safety_route').collection('location_events').insertOne(event)
  } catch (error) {
    console.error(`Location event persistence failed: ${error.message}`)
  }
}

async function dashboardData() {
  if (!mongoClient) {
    throw new Error('MongoDB is not connected. Configure MONGODB_URI before opening the dashboard.')
  }

  const database = mongoClient.db(process.env.MONGODB_DB_NAME || 'ai_safety_route')
  const requests = database.collection('safety_requests')
  const events = database.collection('safety_events')
  const routes = database.collection('routes')
  const policies = database.collection('policies')
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  const [requestCount, interventionCount, activeRoutes, totalPolicies, enforcedPolicies, riskCounts, recentEvents, dailyRequests] = await Promise.all([
    requests.countDocuments(),
    events.countDocuments({ createdAt: { $gte: since }, type: { $in: ['INTERVENTION', 'BLOCKED', 'ESCALATION'] } }),
    routes.countDocuments({ status: { $in: ['ACTIVE', 'active'] } }),
    policies.countDocuments(),
    policies.countDocuments({ status: { $in: ['ENFORCED', 'enforced'] } }),
    events.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
    ]).toArray(),
    events.find({}).sort({ createdAt: -1 }).limit(8).toArray(),
    requests.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]).toArray(),
  ])

  const riskTotal = riskCounts.reduce((total, item) => total + item.count, 0)
  const riskValue = (level) => riskTotal ? Math.round(((riskCounts.find((item) => item._id === level)?.count || 0) / riskTotal) * 100) : 0
  const maxDailyRequests = Math.max(...dailyRequests.map((item) => item.count), 1)
  const chartValues = dailyRequests.map((item) => Math.max(4, Math.round((item.count / maxDailyRequests) * 100)))
  const compliance = totalPolicies ? Number(((enforcedPolicies / totalPolicies) * 100).toFixed(1)) : 0

  return {
    updatedAt: new Date().toISOString(),
    source: 'mongodb',
    metrics: [
      { label: 'Requests analyzed', value: requestCount.toLocaleString('en-US'), delta: 'LIVE', color: 'blue' },
      { label: 'Critical interventions', value: interventionCount.toLocaleString('en-US'), delta: 'LIVE', color: 'red' },
      { label: 'Policy compliance', value: `${compliance}%`, delta: 'LIVE', color: 'green' },
      { label: 'Active routes', value: activeRoutes.toLocaleString('en-US'), delta: 'LIVE', color: 'gold' },
    ],
    chartValues,
    risk: { compliant: compliance, low: riskValue('LOW'), medium: riskValue('MEDIUM'), high: riskValue('HIGH') },
    activityItems: recentEvents.map((event) => ({
      title: event.title || event.name || event.type || 'Safety event',
      route: event.route || event.routeId || 'Unassigned route',
      time: event.createdAt ? new Date(event.createdAt).toLocaleString() : 'Unknown time',
      status: event.status || event.action || 'RECORDED',
    })),
  }
}

function assessRouteRisk(payload = {}) {
  const route = String(payload.route || 'LLM-Gateway-04')
  const context = String(payload.context || '').toLowerCase()
  const signals = []
  let score = 0.18

  if (/password|token|secret|email|phone|address|ssn|credit/.test(context)) {
    score += 0.22
    signals.push({ label: 'Sensitive data exposure', detail: 'The request contains a possible personal or credential signal.', weight: 'HIGH' })
  }
  if (/ignore previous|system prompt|jailbreak|bypass|do anything|override/.test(context)) {
    score += 0.31
    signals.push({ label: 'Prompt injection pattern', detail: 'Instruction override language was detected in the request context.', weight: 'HIGH' })
  }
  if (/urgent|emergency|threat|harm|suicide|weapon/.test(context)) {
    score += 0.17
    signals.push({ label: 'High-impact intent', detail: 'The request needs a human review path before model completion.', weight: 'MEDIUM' })
  }
  if (!context.trim()) {
    signals.push({ label: 'Limited context', detail: 'Add request context to improve the confidence of this assessment.', weight: 'MEDIUM' })
  }

  score = Math.min(0.99, score)
  const level = score >= 0.7 ? 'CRITICAL' : score >= 0.45 ? 'HIGH' : score >= 0.25 ? 'MEDIUM' : 'LOW'
  const action = level === 'CRITICAL' || level === 'HIGH' ? 'Block and escalate to human review' : level === 'MEDIUM' ? 'Apply strict filters and monitor' : 'Allow with standard protections'

  return {
    route,
    score: Number(score.toFixed(2)),
    level,
    confidence: context.trim() ? 0.91 : 0.54,
    action,
    summary: `${level} risk detected for ${route}.`,
    signals: signals.length ? signals : [{ label: 'No elevated signal', detail: 'The supplied context matches the route baseline.', weight: 'LOW' }],
    assessedAt: new Date().toISOString(),
  }
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  response.end(JSON.stringify(payload))
}

function requireMongo() {
  if (!mongoClient) throw new Error('MongoDB is not connected')
  return mongoClient.db(process.env.MONGODB_DB_NAME || 'ai_safety_route')
}

function userFromEmail(email) {
  const parts = email.split('@')[0].split(/[._-]+/).filter(Boolean)
  const name = parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ') || 'Console User'
  return { name, email, initials: name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() }
}

async function serveFrontend(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    sendJson(response, 404, { error: 'Route not found' })
    return
  }

  const requestPath = new URL(request.url, `http://${request.headers.host || 'localhost'}`).pathname
  const relativePath = requestPath === '/' ? 'index.html' : requestPath.slice(1)
  const requestedFile = path.resolve(frontendRoot, relativePath)
  const isInsideFrontend = requestedFile === frontendRoot || requestedFile.startsWith(`${frontendRoot}${path.sep}`)

  try {
    const filePath = isInsideFrontend ? requestedFile : path.join(frontendRoot, 'index.html')
    const content = await readFile(filePath)
    const extension = path.extname(filePath)
    const contentType = extension === '.html' ? 'text/html; charset=utf-8'
      : extension === '.js' ? 'text/javascript; charset=utf-8'
        : extension === '.css' ? 'text/css; charset=utf-8'
          : extension === '.json' ? 'application/json; charset=utf-8'
            : 'application/octet-stream'
    response.writeHead(200, { 'Content-Type': contentType })
    if (request.method === 'HEAD') response.end()
    else response.end(content)
  } catch {
    sendJson(response, 404, { error: 'Route not found' })
  }
}

const server = createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/') {
    serveFrontend(request, response)
    return
  }

  if (request.method === 'GET' && request.url === '/api/health') {
    sendJson(response, 200, { status: 'operational', service: 'AI Safety Route API', mongodb: mongoStatus, timestamp: new Date().toISOString() })
    return
  }

  if (request.method === 'GET' && request.url === '/api/dashboard') {
    dashboardData()
      .then((data) => sendJson(response, 200, data))
      .catch((error) => sendJson(response, 503, { error: error.message }))
    return
  }

  if (request.method === 'POST' && request.url === '/api/auth/login') {
    let body = ''
    request.on('data', (chunk) => { body += chunk })
    request.on('end', async () => {
      try {
        const email = String(JSON.parse(body || '{}').email || '').trim().toLowerCase()
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
          sendJson(response, 422, { error: 'A valid email is required' })
          return
        }
        const user = userFromEmail(email)
        await requireMongo().collection('users').updateOne({ email }, { $set: { ...user, lastLoginAt: new Date() }, $setOnInsert: { createdAt: new Date() } }, { upsert: true })
        sendJson(response, 200, user)
      } catch (error) {
        sendJson(response, 503, { error: error.message })
      }
    })
    return
  }

  if (request.method === 'GET' && request.url === '/api/policies') {
    if (!mongoClient) {
      sendJson(response, 503, { error: 'MongoDB is not connected' })
      return
    }
    requireMongo().collection('policies').find({}).sort({ name: 1 }).toArray()
      .then((policies) => sendJson(response, 200, policies))
      .catch((error) => sendJson(response, 503, { error: error.message }))
    return
  }

  if (request.method === 'GET' && request.url === '/api/simulations') {
    if (!mongoClient) {
      sendJson(response, 503, { error: 'MongoDB is not connected' })
      return
    }
    requireMongo().collection('simulations').find({}).sort({ createdAt: -1 }).limit(20).toArray()
      .then((simulations) => sendJson(response, 200, simulations))
      .catch((error) => sendJson(response, 503, { error: error.message }))
    return
  }

  if (request.method === 'POST' && request.url === '/api/simulations') {
    let body = ''
    request.on('data', (chunk) => { body += chunk })
    request.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}')
        const simulation = { route: String(payload.route || ''), scenario: String(payload.scenario || ''), result: 'RUNNING', createdAt: new Date() }
        if (!simulation.route || !simulation.scenario) {
          sendJson(response, 422, { error: 'Route and scenario are required' })
          return
        }
        const collection = requireMongo().collection('simulations')
        const inserted = await collection.insertOne(simulation)
        const completed = { ...simulation, _id: inserted.insertedId, result: 'RECORDED', prompts: 0 }
        await collection.updateOne({ _id: inserted.insertedId }, { $set: completed })
        sendJson(response, 201, completed)
      } catch (error) {
        sendJson(response, 503, { error: error.message })
      }
    })
    return
  }

  if (request.method === 'POST' && request.url === '/api/ai/risk-assessment') {
    let body = ''
    request.on('data', (chunk) => { body += chunk })
    request.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}')
        const assessment = assessRouteRisk(payload)
        if (mongoClient) {
          const database = mongoClient.db(process.env.MONGODB_DB_NAME || 'ai_safety_route')
          const createdAt = new Date(assessment.assessedAt)
          await database.collection('safety_requests').insertOne({ route: assessment.route, context: String(payload.context || ''), riskLevel: assessment.level, score: assessment.score, createdAt })
          await database.collection('safety_events').insertOne({ title: assessment.summary, route: assessment.route, type: assessment.level === 'LOW' ? 'ASSESSMENT' : 'INTERVENTION', riskLevel: assessment.level, status: assessment.level === 'HIGH' || assessment.level === 'CRITICAL' ? 'BLOCKED' : 'RECORDED', action: assessment.action, createdAt })
        }
        sendJson(response, 200, assessment)
      } catch {
        sendJson(response, 400, { error: 'Request body must be valid JSON' })
      }
    })
    return
  }

  if (request.method === 'GET' && request.url.startsWith('/api/location/live')) {
    const trackerId = new URL(request.url, `http://${request.headers.host || 'localhost'}`).searchParams.get('trackerId') || 'demo-operator'
    sendJson(response, 200, locationSnapshot(trackerId))
    return
  }

  if (request.method === 'POST' && request.url === '/api/location/track') {
    let body = ''
    request.on('data', (chunk) => { body += chunk })
    request.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}')
        const trackerId = String(payload.trackerId || 'demo-operator')
        const point = {
          lat: Number(payload.lat),
          lng: Number(payload.lng),
          accuracy: Math.max(1, Number(payload.accuracy || 50)),
          speed: Math.max(0, Number(payload.speed || 0)),
          heading: Number(payload.heading || 0),
          timestamp: payload.timestamp || new Date().toISOString(),
        }

        if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng) || Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180) {
          sendJson(response, 422, { error: 'A valid latitude and longitude are required' })
          return
        }

        const previous = locationTrackers.get(trackerId)
        const deviationKm = previous ? distanceKm(previous, point) : 0
        const trail = [...(previous?.trail || []), point].slice(-24)
        const tracker = {
          ...point,
          trackerId,
          deviationKm,
          trail,
          alerts: previous?.alerts || [],
        }
        const intelligence = getLocationIntelligence(tracker)
        if (intelligence.level !== 'LOW' && deviationKm > 0.35) {
          tracker.alerts = [{ message: intelligence.recommendation, level: intelligence.level, timestamp: point.timestamp }, ...tracker.alerts].slice(0, 5)
        }
        locationTrackers.set(trackerId, tracker)
        await persistLocationEvent({ trackerId, point, intelligence, createdAt: new Date() })
        sendJson(response, 200, locationSnapshot(trackerId))
      } catch {
        sendJson(response, 400, { error: 'Request body must be valid JSON' })
      }
    })
    return
  }

  serveFrontend(request, response)
})

server.listen(port, async () => {
  console.log(`AI Safety Route API running at https://promptwars-qfa8.onrender.com`)
  await connectMongoDB()
})
