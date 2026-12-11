import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Usuario = sequelize.define('Usuario', {
  id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
  nombreUsuario: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  hashContrasena: { type: DataTypes.STRING(255), allowNull: false },
  alineamiento: {
    type: DataTypes.ENUM('Héroe', 'Neutral', 'Villano'),
    allowNull: false
  },
  avatar: { type: DataTypes.STRING(500) },
  versionToken: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 }
}, { tableName: 'usuario' })

export default Usuario
