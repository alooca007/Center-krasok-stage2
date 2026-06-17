/**
 * Модели CRM (Этап 2).
 * Намеренно отделены от демо-моделей MVP (User/Product/...), чтобы ничего не сломать.
 * Используют тот же экземпляр Sequelize -> ту же базу.
 */
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

// Дизайнер = сотрудник, который входит в CRM.
const Designer = sequelize.define(
  "Designer",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    // code -> используется в QR-ссылке t.me/Bot?start=<code> (Этап 1)
    code: { type: DataTypes.STRING, allowNull: false, unique: true },
    full_name: { type: DataTypes.STRING, allowNull: false },
    login: { type: DataTypes.STRING, allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING, allowNull: false },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { tableName: "designers", underscored: true }
);

// Клиент, которого привёл дизайнер (через QR).
const Client = sequelize.define(
  "Client",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    full_name: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING },
    telegram_id: { type: DataTypes.STRING },
    // Этап 3 (персональная скидка) — поле уже готово, чтобы не переделывать БД позже.
    personal_discount: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { tableName: "clients", underscored: true }
);

// Заказ/заявка. Колонки status = колонки Канбан-доски.
const Order = sequelize.define(
  "Order",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false }, // суть заказа
    details: { type: DataTypes.TEXT }, // подробности
    reference_url: { type: DataTypes.TEXT }, // ссылка(и) на референсы
    // Статус = колонка Канбан. STRING + валидация (проще мигрировать, чем ENUM).
    status: {
      type: DataTypes.STRING,
      defaultValue: "new",
      validate: { isIn: [["new", "in_progress", "done"]] },
    },
    amount: { type: DataTypes.DECIMAL(10, 2) },
  },
  { tableName: "orders_crm", underscored: true }
);

// Связи
Designer.hasMany(Order, { foreignKey: "designer_id" });
Order.belongsTo(Designer, { foreignKey: "designer_id" });

Client.hasMany(Order, { foreignKey: "client_id" });
Order.belongsTo(Client, { foreignKey: "client_id" });

module.exports = { sequelize, Designer, Client, Order };
