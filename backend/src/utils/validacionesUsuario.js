import { AVATARES } from '../config/avatares.js'

const ALINEAMIENTOS = ['Héroe', 'Neutral', 'Villano']

const REGEX_CONTRASENA = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,72}$/

export function validarNombre(nombreUsuario) {
  if (typeof nombreUsuario !== 'string') return 'Esos datos no hay quien los descifre.'

  const nombre = nombreUsuario.trim()

  if (nombre.length < 3 || nombre.length > 50) {
    return 'Tu nombre en clave tiene que tener entre 3 y 50 caracteres.'
  }

  return null
}

export function validarContrasena(contrasena) {
  if (typeof contrasena !== 'string') return 'Esos datos no hay quien los descifre.'

  if (contrasena.length < 8 || contrasena.length > 72) {
    return 'Tu contraseña tiene que tener entre 8 y 72 caracteres.'
  }

  if (!REGEX_CONTRASENA.test(contrasena)) {
    return 'Con esa contraseña no protegerías ni la guarida de un villano de segunda. Pon una mayúscula, una minúscula, un número y un símbolo (# ? ! @ $ % ^ & * -).'
  }

  return null
}

export function validarAlineamiento(alineamiento) {
  return ALINEAMIENTOS.includes(alineamiento) ? null : 'Ese bando no existe. Elige entre Héroe, Neutral o Villano.'
}

export function validarAvatar(avatar) {
  return avatar === null || AVATARES.includes(avatar) ? null : 'Ese avatar no está en nuestro armario.'
}

export function usuarioPublico(usuario) {
  return {
    id: usuario.id,
    nombreUsuario: usuario.nombreUsuario,
    alineamiento: usuario.alineamiento,
    avatar: usuario.avatar
  }
}
