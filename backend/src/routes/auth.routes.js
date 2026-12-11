import { Router } from 'express'
import rateLimit from 'express-rate-limit'

import {
  registrar,
  iniciarSesion,
  obtenerSesion,
  actualizarPerfil,
  cambiarContrasena,
  cerrarSesion,
  listarAvatares
} from '../controllers/auth.controller.js'

import { verificarToken } from '../middleware/auth.middleware.js'

const router = Router()

const limiteAuth = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 10, // 10 intentos por IP en esa ventana
  standardHeaders: true,
  legacyHeaders: false,
  message: { mensaje: 'Demasiados intentos. Hasta los héroes descansan: espera unos minutos.' }
})

router.post('/register', limiteAuth, registrar)
router.post('/login', limiteAuth, iniciarSesion)
router.get('/avatares', listarAvatares)

// Rutas que necesitan auth
router.get('/me', verificarToken, obtenerSesion)
router.patch('/me', verificarToken, actualizarPerfil)
router.patch('/me/contrasena', limiteAuth, verificarToken, cambiarContrasena)
router.post('/logout', cerrarSesion)

export default router
