import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Personaje = sequelize.define('Personaje', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
  nombre: { type: DataTypes.STRING(120), allowNull: false },
  datos: { type: DataTypes.JSON, allowNull: false }
}, { tableName: 'personaje' })

export default Personaje
