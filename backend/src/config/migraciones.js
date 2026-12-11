import { Umzug, SequelizeStorage } from 'umzug'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sequelize from './database.js'

const carpeta = fileURLToPath(new URL('../migrations', import.meta.url))

const umzug = new Umzug({
  migrations: {
    glob: ['*.js', { cwd: carpeta }],
    resolve: ({ name, path }) => ({
      name,
      up: async () => (await import(pathToFileURL(path).href)).up(sequelize.getQueryInterface()),
      down: async () => (await import(pathToFileURL(path).href)).down(sequelize.getQueryInterface())
    })
  },
  storage: new SequelizeStorage({ sequelize, tableName: 'migraciones' }),
  logger: undefined
})

export async function ejecutarMigraciones() {
  const aplicadas = await umzug.up()

  if (aplicadas.length === 0) {
    console.log('La base de datos ya está al día')
  } else {
    console.log(`Migraciones aplicadas: ${aplicadas.map((migracion) => migracion.name).join(', ')}`)
  }
}

export default umzug
