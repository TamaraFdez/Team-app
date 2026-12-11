import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'
import Usuario from './Usuario.js'
import Equipo from './Equipo.js'

const Mision = sequelize.define('Mision', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  misionId: { type: DataTypes.STRING(50), allowNull: false },
  nombreMision: { type: DataTypes.STRING(255), allowNull: false },
  estadisticas: { type: DataTypes.JSON, allowNull: false },
  porcentajeExito: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  resultado: {
    type: DataTypes.ENUM('Pendiente', 'Catástrofe', 'Misión fallida', 'Regulinchi', 'Terminada', 'Perfecto'),
    defaultValue: 'Pendiente',
    allowNull: false
  },
  fechaInicio: { type: DataTypes.DATE, allowNull: false },
  fechaFinalizacion: { type: DataTypes.DATE, allowNull: false }
}, { tableName: 'historial_misiones' })

Mision.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' })
Mision.belongsTo(Equipo, { foreignKey: 'equipoId', as: 'equipo' })

export default Mision
