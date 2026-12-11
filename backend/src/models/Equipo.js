import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'
import Usuario from './Usuario.js'

const Equipo = sequelize.define('Equipo', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(120), allowNull: false },
  descripcion: { type: DataTypes.TEXT },
  size: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false }
}, { tableName: 'equipo' })

Equipo.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' })
Usuario.hasMany(Equipo, { foreignKey: 'usuarioId', as: 'equipos' })

export default Equipo
