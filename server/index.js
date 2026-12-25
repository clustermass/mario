import {createApp} from './app.js'
import {openStore, dataDir} from './store.js'
import {adminPassword} from './admin.js'

const store = await openStore()
const app = createApp(store, adminPassword(dataDir))
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3000)
const server = app.listen(port, host, err => {
  if (err) throw err
  console.log(`http://${host}:${port}/`)
})
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => {
    store.close()
    process.exit(0)
  }))
}
