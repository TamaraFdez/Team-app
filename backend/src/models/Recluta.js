import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'
import Usuario from './Usuario.js'
import Personaje from './Personaje.js'
import Equipo from './Equipo.js'

const Recluta = sequelize.define('Recluta', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  estado: {
    type: DataTypes.ENUM('pendiente', 'aceptado', 'rechazado'),
    defaultValue: 'pendiente',
    allowNull: false
  },
  fechaReclutamiento: { type: DataTypes.DATE }
}, { tableName: 'recluta' })

Recluta.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' })
Recluta.belongsTo(Personaje, { foreignKey: 'personajeId', as: 'personaje' })
Recluta.belongsTo(Equipo, { foreignKey: 'equipoId', as: 'equipo' })

export default Recluta
