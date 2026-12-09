const url = new URL('https://example.com:8080/path')
console.log(url.host)

function redirect(location) {
  return location.host
}

const req = { host: 'custom.example' }
console.log(req.host)

const options = { host: 'db.internal', port: 5432 }
connect(options.host)

const items = [{ host: 'a' }, { host: 'b' }]
items.map((item) => item.host)

fetch('/ping').then((reply) => reply.host)
