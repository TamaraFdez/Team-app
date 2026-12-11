import 'dotenv/config'
import umzug from './src/config/migraciones.js'

await umzug.runAsCLI()
