import { UniqueConstraintError } from 'sequelize'
import Personaje from '../models/Personaje.js'
import Equipo from '../models/Equipo.js'
import Recluta from '../models/Recluta.js'
import Mision from '../models/Mision.js'

const ESTADOS_RECLUTA = ['pendiente', 'aceptado', 'rechazado']
const RESULTADOS_MISION = ['Pendiente', 'Catástrofe', 'Misión fallida', 'Regulinchi', 'Terminada', 'Perfecto']

const leerJSON = (valor) => (typeof valor === 'string' ? JSON.parse(valor) : valor)

const esEnteroPositivo = (valor) => Number.isInteger(valor) && valor > 0

const esFechaValida = (valor) => typeof valor === 'string' && !Number.isNaN(Date.parse(valor))

function errorServidor(res, contexto, error) {
  console.error(`Error ${contexto}:`, error)
  return res.status(500).json({ mensaje: `Algo ha explotado en el cuartel ${contexto}. Inténtalo de nuevo.` })
}

export async function listarPersonajes(req, res) {
  try {
    const personajes = await Personaje.findAll({ order: [['nombre', 'ASC']] })
    res.json(personajes.map(({ id, nombre, datos }) => ({ id, nombre, datos: leerJSON(datos) })))
  } catch (error) {
    errorServidor(res, 'al obtener los personajes', error)
  }
}

export async function ObtenerPersonaje(req, res) {
  try {
    const personaje = await Personaje.findByPk(req.params.id)

    if (!personaje) {
      return res.status(404).json({ mensaje: 'Ese personaje no aparece en nuestros archivos.' })
    }

    const { id, nombre, datos } = personaje
    res.json({ id, nombre, datos: leerJSON(datos) })
  } catch (error) {
    errorServidor(res, 'al obtener el personaje', error)
  }
}

export async function ContarPersonajes(req, res) {
  try {
    const cuenta = await Personaje.count()
    res.json(cuenta)
  } catch (error) {
    errorServidor(res, 'contando los personajes', error)
  }
}

export async function listarEquipos(req, res) {
  try {
    const equipos = await Equipo.findAll({
      attributes: ['id', 'nombre', 'descripcion', 'size'],
      where: { usuarioId: req.user.id },
      order: [['id', 'ASC']]
    })
    res.json(equipos)
  } catch (error) {
    errorServidor(res, 'al obtener los equipos', error)
  }
}

export async function crearEquipo(req, res) {
  const { nombre, descripcion = null, size } = req.body

  if (typeof nombre !== 'string' || nombre.trim() === '' || nombre.length > 120) {
    return res.status(400).json({ mensaje: 'Tu equipo necesita un nombre de hasta 120 caracteres.' })
  }

  if (descripcion !== null && typeof descripcion !== 'string') {
    return res.status(400).json({ mensaje: 'Esa descripción no se entiende.' })
  }

  if (!esEnteroPositivo(size)) {
    return res.status(400).json({ mensaje: 'Un equipo necesita al menos un miembro.' })
  }

  try {
    const equipo = await Equipo.create({
      usuarioId: req.user.id,
      nombre: nombre.trim(),
      descripcion,
      size
    })
    res.status(201).json({ id: equipo.id, nombre: equipo.nombre, descripcion, size })
  } catch (error) {
    errorServidor(res, 'al crear el equipo', error)
  }
}

export async function listarReclutas(req, res) {
  try {
    const reclutas = await Recluta.findAll({
      attributes: ['id', 'estado', 'equipoId', 'fechaReclutamiento'],
      where: { usuarioId: req.user.id },
      include: { model: Personaje, as: 'personaje', attributes: ['id', 'nombre', 'datos'] },
      order: [['id', 'ASC']]
    })
    res.json(reclutas.map((recluta) => ({
      id: recluta.id,
      estado: recluta.estado,
      equipoId: recluta.equipoId,
      fechaReclutamiento: recluta.fechaReclutamiento,
      personaje: {
        id: recluta.personaje.id,
        nombre: recluta.personaje.nombre,
        datos: leerJSON(recluta.personaje.datos)
      }
    })))
  } catch (error) {
    errorServidor(res, 'al obtener los reclutas', error)
  }
}

export async function crearRecluta(req, res) {
  const { personajeId, estado = 'pendiente' } = req.body

  if (!esEnteroPositivo(personajeId)) {
    return res.status(400).json({ mensaje: 'No sabemos de qué personaje hablas.' })
  }

  if (!ESTADOS_RECLUTA.includes(estado)) {
    return res.status(400).json({ mensaje: 'O lo reclutas o lo rechazas, no hay más opciones.' })
  }

  try {
    const personaje = await Personaje.findByPk(personajeId, { attributes: ['id'] })

    if (!personaje) {
      return res.status(404).json({ mensaje: 'Ese personaje no aparece en nuestros archivos.' })
    }

    const recluta = await Recluta.create({
      usuarioId: req.user.id,
      personajeId,
      estado,
      fechaReclutamiento: estado === 'aceptado' ? new Date() : null
    })
    res.status(201).json({
      id: recluta.id,
      personajeId,
      estado,
      equipoId: null,
      fechaReclutamiento: recluta.fechaReclutamiento
    })
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({ mensaje: 'Ya habías decidido qué hacer con este personaje.' })
    }
    errorServidor(res, 'al crear el recluta', error)
  }
}

export async function listarMisiones(req, res) {
  try {
    const misiones = await Mision.findAll({
      where: { usuarioId: req.user.id },
      include: { model: Equipo, as: 'equipo', attributes: ['id', 'nombre'], required: true },
      order: [['fechaInicio', 'DESC']]
    })
    res.json(misiones.map((mision) => ({
      id: mision.id,
      misionId: mision.misionId,
      nombreMision: mision.nombreMision,
      estadisticas: leerJSON(mision.estadisticas),
      porcentajeExito: Number(mision.porcentajeExito),
      resultado: mision.resultado,
      fechaInicio: mision.fechaInicio,
      fechaFinalizacion: mision.fechaFinalizacion,
      equipoId: mision.equipo.id,
      equipoNombre: mision.equipo.nombre
    })))
  } catch (error) {
    errorServidor(res, 'al obtener las misiones', error)
  }
}

export async function crearMision(req, res) {
  const {
    equipoId,
    misionId,
    nombreMision,
    estadisticas,
    porcentajeExito,
    resultado = 'Pendiente',
    fechaInicio,
    fechaFinalizacion
  } = req.body

  if (!esEnteroPositivo(equipoId)) {
    return res.status(400).json({ mensaje: 'No sabemos de qué equipo hablas.' })
  }

  if (typeof misionId !== 'string' || misionId.trim() === '' || misionId.length > 50) {
    return res.status(400).json({ mensaje: 'Esa misión no tiene un código válido.' })
  }

  if (typeof nombreMision !== 'string' || nombreMision.trim() === '' || nombreMision.length > 255) {
    return res.status(400).json({ mensaje: 'La misión necesita un nombre de hasta 255 caracteres.' })
  }

  if (estadisticas === null || typeof estadisticas !== 'object') {
    return res.status(400).json({ mensaje: 'Las estadísticas de la misión no cuadran.' })
  }

  if (typeof porcentajeExito !== 'number' || porcentajeExito < 0 || porcentajeExito > 100) {
    return res.status(400).json({ mensaje: 'El porcentaje de éxito tiene que estar entre 0 y 100.' })
  }

  if (!RESULTADOS_MISION.includes(resultado)) {
    return res.status(400).json({ mensaje: 'Ese resultado no existe (ni siquiera Regulinchi).' })
  }

  if (!esFechaValida(fechaInicio) || !esFechaValida(fechaFinalizacion)) {
    return res.status(400).json({ mensaje: 'Las fechas de la misión no son válidas.' })
  }

  if (new Date(fechaFinalizacion) < new Date(fechaInicio)) {
    return res.status(400).json({ mensaje: 'Una misión no puede acabar antes de empezar.' })
  }

  try {
    const equipo = await Equipo.findOne({
      attributes: ['id'],
      where: { id: equipoId, usuarioId: req.user.id }
    })

    if (!equipo) {
      return res.status(404).json({ mensaje: 'Ese equipo no está a tus órdenes.' })
    }

    const mision = await Mision.create({
      usuarioId: req.user.id,
      equipoId,
      misionId: misionId.trim(),
      nombreMision: nombreMision.trim(),
      estadisticas,
      porcentajeExito,
      resultado,
      fechaInicio: new Date(fechaInicio),
      fechaFinalizacion: new Date(fechaFinalizacion)
    })
    res.status(201).json({ id: mision.id })
  } catch (error) {
    errorServidor(res, 'al crear la misión', error)
  }
}
