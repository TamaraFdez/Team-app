import sequelize from './database.js'
import Personaje from '../models/Personaje.js'

const API_URL = 'https://akabab.github.io/superhero-api/api/all.json'

export async function cargarPersonajes() {
  const total = await Personaje.count()

  if (total > 0) {
    console.log(`Ya existen ${total} personajes. No hace falta importarlos.`)
    return
  }

  console.log('Descargando personajes de Akabab...')

  const respuesta = await fetch(API_URL, {
    signal: AbortSignal.timeout(30000)
  })

  if (!respuesta.ok) {
    throw new Error(`Error descargando personajes: ${respuesta.status}`)
  }

  const personajes = await respuesta.json()

  if (!Array.isArray(personajes) || personajes.length === 0) {
    throw new Error('La API no ha devuelto una lista válida de personajes')
  }

  const filas = personajes.map(({ id, name, ...datos }) => ({ id, nombre: name, datos }))

  await sequelize.transaction(async (transaction) => {
    await Personaje.bulkCreate(filas, { transaction })
  })

  console.log(`${personajes.length} personajes importados correctamente`)
}
