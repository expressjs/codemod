import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send(req.hostname)
})

app.get('/', function (request, response) {
  response.send(request.hostname)
})

app.use((err, req, res, next) => {
  console.error(`failed on ${req.hostname}`)
  next(err)
})

router.post('/submit', (req, res, next) => {
  const origin = `https://${req.hostname}`
  next()
})
