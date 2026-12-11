import { Sequelize } from 'sequelize'

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    logging: false,
    pool: { max: 10 },
    define: {
      timestamps: false,
      underscored: true,
      freezeTableName: true
    }
  }
)

export async function comprobarConexion() {
  await sequelize.authenticate()
  console.log('Conexión con MariaDB establecida correctamente')
}

export default sequelize
