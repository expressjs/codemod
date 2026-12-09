import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send(req.host)
})

app.get('/', function (request, response) {
  response.send(request.host)
})

app.use((err, req, res, next) => {
  console.error(`failed on ${req.host}`)
  next(err)
})

router.post('/submit', (req, res, next) => {
  const origin = `https://${req.host}`
  next()
})
