const bcrypt = require("bcryptjs");
const { sequelize, Designer, Client, Order } = require("./models");

async function seed() {
  await sequelize.sync({ alter: true });

  const count = await Designer.count();
  if (count > 0) {
    console.log("CRM-данные уже есть, повторный seed пропущен.");
    return;
  }

  const pass = await bcrypt.hash("12345678", 10);

  const aigerim = await Designer.create({
    code: "aigerim",
    full_name: "Айгерим Сатова",
    login: "aigerim",
    password_hash: pass,
  });
  const daniyar = await Designer.create({
    code: "daniyar",
    full_name: "Данияр Ким",
    login: "daniyar",
    password_hash: pass,
  });

  const c1 = await Client.create({ full_name: "Марат Алиев", phone: "+7 701 111 22 33" });
  const c2 = await Client.create({ full_name: "Гульнара Б.", phone: "+7 705 222 33 44" });
  const c3 = await Client.create({ full_name: "Сергей П.", phone: "+7 707 333 44 55" });

  await Order.bulkCreate([
    { title: "Покраска квартиры, 3 комнаты", details: "Нужен тёплый бежевый, Dulux", status: "new", designer_id: aigerim.id, client_id: c1.id },
    { title: "Фасад дачи", details: "Серый, влагостойкий", status: "in_progress", designer_id: aigerim.id, client_id: c2.id },
    { title: "Декоративная штукатурка", details: "Гостиная, эффект бетона", status: "done", designer_id: aigerim.id, client_id: c1.id },
    // заказ другого дизайнера — Айгерим его видеть НЕ должна
    { title: "Лак для паркета", details: "Срочно", status: "new", designer_id: daniyar.id, client_id: c3.id },
  ]);

  console.log("✔ CRM seed готов. Логины: aigerim / daniyar, пароль: 12345678");
}

if (require.main === module) {
  seed().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
}

module.exports = seed;
