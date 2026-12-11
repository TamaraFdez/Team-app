import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { UniqueConstraintError } from 'sequelize'
import Usuario from '../models/Usuario.js'
import { cookieOptions, COOKIE_NAME } from '../config/auth.js'
import { AVATARES } from '../config/avatares.js'
import {
  validarNombre,
  validarContrasena,
  validarAlineamiento,
  validarAvatar,
  usuarioPublico
} from '../utils/validacionesUsuario.js'

const DURACION_TOKEN = 24 * 60 * 60 * 1000

// Generar JWT y establecer la cookie
function crearSesion(usuario, res) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET no está configurado')
  }

  const token = jwt.sign(
    { nombreUsuario: usuario.nombreUsuario, version: usuario.versionToken },
    process.env.JWT_SECRET,
    {
      subject: String(usuario.id),
      expiresIn: '1d'
    }
  )

  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: DURACION_TOKEN
  })
}

// Registrar usuario
export async function registrar(req, res) {
  try {
    const { nombreUsuario, contrasena, alineamiento, avatar } = req.body

    if (!nombreUsuario || !contrasena || !alineamiento) {
      return res.status(400).json({
        mensaje: 'Te faltan datos, comandante. Rellénalo todo para unirte.'
      })
    }
    // El avatar es opcional: si no se elige, se guarda null
    const avatarFinal = avatar ?? null

    const errorValidacion =
      validarNombre(nombreUsuario) ||
      validarContrasena(contrasena) ||
      validarAlineamiento(alineamiento) ||
      validarAvatar(avatarFinal)

    if (errorValidacion) {
      return res.status(400).json({ mensaje: errorValidacion })
    }

    const hash = await bcrypt.hash(contrasena, 12)

    const usuario = await Usuario.create({
      nombreUsuario: nombreUsuario.trim(),
      hashContrasena: hash,
      alineamiento,
      avatar: avatarFinal
    })

    crearSesion(usuario, res)

    return res.status(201).json({
      mensaje: '¡Bienvenido al cuartel, comandante!',
      usuario: usuarioPublico(usuario)
    })

  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({
        mensaje: 'Ese nombre en clave ya lo lleva otro comandante. Prueba con otro.'
      })
    }

    console.error('Error al registrar usuario:', error)

    return res.status(500).json({
      mensaje: 'Algo ha fallado al darte de alta. Inténtalo de nuevo.'
    })
  }
}

// Iniciar sesión
export async function iniciarSesion(req, res) {
  try {
    const { nombreUsuario, contrasena } = req.body

    if (!nombreUsuario || !contrasena) {
      return res.status(400).json({
        mensaje: 'Sin nombre en clave y contraseña no pasas de la puerta.'
      })
    }

    if (typeof nombreUsuario !== 'string' || typeof contrasena !== 'string') {
      return res.status(400).json({ mensaje: 'Esos datos no hay quien los descifre.' })
    }

    const usuario = await Usuario.findOne({
      where: { nombreUsuario: nombreUsuario.trim() }
    })

    if (!usuario) {
      return res.status(401).json({
        mensaje: 'Nombre en clave o contraseña incorrectos. ¿Seguro que eres tú?'
      })
    }

    const contrasenaCorrecta = await bcrypt.compare(contrasena, usuario.hashContrasena)

    if (!contrasenaCorrecta) {
      return res.status(401).json({
        mensaje: 'Nombre en clave o contraseña incorrectos. ¿Seguro que eres tú?'
      })
    }

    crearSesion(usuario, res)

    return res.json({
      mensaje: 'Identidad confirmada. Bienvenido de vuelta.',
      usuario: usuarioPublico(usuario)
    })

  } catch (error) {
    console.error('Error al iniciar sesión:', error)

    return res.status(500).json({
      mensaje: 'Algo ha fallado al identificarte. Inténtalo de nuevo.'
    })
  }
}

// Consultar usuario autenticado
export function obtenerSesion(req, res) {
  return res.json({
    usuario: req.user
  })
}

export async function actualizarPerfil(req, res) {
  const cambios = {}

  if ('nombreUsuario' in req.body) {
    const error = validarNombre(req.body.nombreUsuario)
    if (error) return res.status(400).json({ mensaje: error })
    cambios.nombreUsuario = req.body.nombreUsuario.trim()
  }

  if ('alineamiento' in req.body) {
    const error = validarAlineamiento(req.body.alineamiento)
    if (error) return res.status(400).json({ mensaje: error })
    cambios.alineamiento = req.body.alineamiento
  }

  if ('avatar' in req.body) {
    const error = validarAvatar(req.body.avatar)
    if (error) return res.status(400).json({ mensaje: error })
    cambios.avatar = req.body.avatar
  }

  if (Object.keys(cambios).length === 0) {
    return res.status(400).json({ mensaje: 'No has cambiado nada, comandante.' })
  }

  try {
    const usuario = await Usuario.findByPk(req.user.id)
    await usuario.update(cambios)

    return res.json({
      mensaje: 'Ficha de comandante actualizada.',
      usuario: usuarioPublico(usuario)
    })
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({ mensaje: 'Ese nombre en clave ya lo lleva otro comandante. Prueba con otro.' })
    }

    console.error('Error al actualizar el perfil:', error)
    return res.status(500).json({ mensaje: 'Algo ha fallado al guardar tu ficha. Inténtalo de nuevo.' })
  }
}

export async function cambiarContrasena(req, res) {
  const { contrasenaActual, contrasenaNueva } = req.body

  if (typeof contrasenaActual !== 'string' || contrasenaActual === '') {
    return res.status(400).json({ mensaje: 'Necesitamos tu contraseña actual para saber que eres tú.' })
  }

  const errorNueva = validarContrasena(contrasenaNueva)
  if (errorNueva) return res.status(400).json({ mensaje: errorNueva })

  if (contrasenaActual === contrasenaNueva) {
    return res.status(400).json({ mensaje: 'La contraseña nueva tiene que ser distinta de la de siempre.' })
  }

  try {
    const usuario = await Usuario.findByPk(req.user.id)

    const contrasenaCorrecta = await bcrypt.compare(contrasenaActual, usuario.hashContrasena)

    if (!contrasenaCorrecta) {
      return res.status(400).json({ mensaje: 'Esa no es tu contraseña actual. Nada de suplantaciones.' })
    }

    const hash = await bcrypt.hash(contrasenaNueva, 12)
    await usuario.update({
      hashContrasena: hash,
      versionToken: usuario.versionToken + 1
    })

    res.clearCookie(COOKIE_NAME, cookieOptions)

    return res.json({ mensaje: 'Contraseña cambiada. Tu guarida vuelve a estar a salvo: entra con la nueva.' })
  } catch (error) {
    console.error('Error al cambiar la contraseña:', error)
    return res.status(500).json({ mensaje: 'Algo ha fallado al cambiar la contraseña. Inténtalo de nuevo.' })
  }
}

// Cerrar sesión
export function cerrarSesion(req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions)

  return res.json({
    mensaje: 'Sesión cerrada. El cuartel queda en buenas manos.'
  })
}

export function listarAvatares(req, res) {
  return res.json(AVATARES)
}
