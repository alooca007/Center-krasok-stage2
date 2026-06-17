const { Sequelize } = require("sequelize");
const path = require("path");

/**
 * Гибкое подключение к базе:
 *  - Если задана переменная DATABASE_URL (например, от Neon / Supabase / Render Postgres),
 *    подключаемся к облачному PostgreSQL (он работает 24/7, даже когда ваш ноут выключен).
 *  - Если DATABASE_URL нет — падаем на локальный SQLite-файл (удобно для быстрых тестов).
 */
let sequelize;

if (process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: "postgres",
    protocol: "postgres",
    logging: false,
    dialectOptions: {
      // Облачные Postgres (Neon/Supabase/Render) требуют SSL
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  });
  console.log("[DB] Используется PostgreSQL (DATABASE_URL)");
} else {
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage: path.join(__dirname, "../../../database/database.sqlite"),
    logging: false,
  });
  console.log("[DB] Используется локальный SQLite-файл");
}

module.exports = sequelize;
