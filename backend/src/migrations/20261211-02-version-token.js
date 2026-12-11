import { DataTypes } from 'sequelize'

export async function up(queryInterface) {
  await queryInterface.addColumn('usuario', 'version_token', {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 0
  })
}

export async function down(queryInterface) {
  await queryInterface.removeColumn('usuario', 'version_token')
}
