import jwt from 'jsonwebtoken'
import Usuario from '../models/Usuario.js'
import { COOKIE_NAME } from '../config/auth.js'
import { usuarioPublico } from '../utils/validacionesUsuario.js'

export async function verificarToken(req, res, next) {
  const token = req.cookies[COOKIE_NAME]

  if (!token) {
    return res.status(401).json({
      mensaje: 'Alto ahí. Identifícate antes de entrar al cuartel general.'
    })
  }

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET no está configurado')

    return res.status(500).json({
      mensaje: 'El cuartel general no está bien configurado. Avisa a los técnicos.'
    })
  }

  let datosToken

  try {
    datosToken = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({
      mensaje: 'Tu pase de comandante ha caducado. Vuelve a identificarte.'
    })
  }

  try {
    const usuario = await Usuario.findByPk(datosToken.sub)

    if (!usuario) {
      return res.status(401).json({
        mensaje: 'Este comandante ha desaparecido de los registros.'
      })
    }

    if (datosToken.version !== usuario.versionToken) {
      return res.status(401).json({
        mensaje: 'Tu pase ya no vale: la contraseña ha cambiado. Vuelve a identificarte.'
      })
    }

    req.user = usuarioPublico(usuario)

    next()

  } catch (error) {
    console.error('Error verificando usuario:', error)

    return res.status(500).json({
      mensaje: 'No hemos podido comprobar tu pase. Inténtalo de nuevo.'
    })
  }
}
