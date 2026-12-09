# req-host-to-hostname

Migrates `req.host` to `req.hostname` for the Express.js v4 → v5 upgrade.

In Express 4, `req.host` stripped the port from the `Host` header. In Express 5,
`req.host` keeps the port — so `example.com` becomes `example.com:3000`. Any code
that compares or composes the host (redirect targets, CORS checks, absolute URLs)
silently breaks. `req.hostname` returns the port-free hostname in both versions.

## Example

```diff
app.get('/', (req, res) => {
-  res.send(req.host)
+  res.send(req.hostname)
})
```

## What it changes

- `req.host` → `req.hostname`
- `request.host` → `request.hostname`
- `req?.host` → `req?.hostname` (optional chaining preserved)

## What it deliberately does not change

The transform only rewrites `.host` on objects it can prove are handler or
middleware parameters. It skips:

- `new URL(...).host`, `location.host` — those APIs include the port already and
  `hostname` means something different for them
- `options.host`, `config.host`, `db.host` — ordinary config properties
- `item.host`, `reply.host` — parameters without Express-handler siblings
- `const req = {...}; req.host` — variables, not request parameters
- `req['host']` — subscript access
- `const { host } = req` — destructuring (renaming the binding would ripple
  through the whole scope; flag manually instead)

Detection rule: the object must be a function parameter named `req`/`request`,
or a parameter beside `res`/`response`/`next`/`err` siblings — the Express
handler signature.

## Usage

```bash
npx codemod@latest @expressjs/req-host-to-hostname
```
