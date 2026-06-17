const bcrypt = require("bcryptjs");
const { Designer, Client, Order } = require("./models");
const { signToken } = require("./auth");

// POST /api/crm/auth/login  { login, password }
exports.login = async (req, res) => {
  try {
    const { login, password } = req.body;
    if (!login || !password)
      return res.status(400).json({ error: "Нужны login и password" });

    const designer = await Designer.findOne({ where: { login } });
    if (!designer)
      return res.status(401).json({ error: "Неверный логин или пароль" });

    const ok = await bcrypt.compare(password, designer.password_hash);
    if (!ok)
      return res.status(401).json({ error: "Неверный логин или пароль" });

    const token = signToken(designer);
    res.json({
      token,
      designer: { id: designer.id, full_name: designer.full_name, login: designer.login },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Ошибка сервера" });
  }
};

// GET /api/crm/orders  -> только заказы текущего дизайнера, сгруппированные по колонкам
exports.getBoard = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { designer_id: req.designer.id },
      include: [{ model: Client }],
      order: [["updated_at", "DESC"]],
    });

    const board = { new: [], in_progress: [], done: [] };
    for (const o of orders) {
      const card = {
        id: o.id,
        title: o.title,
        details: o.details,
        reference_url: o.reference_url,
        amount: o.amount,
        status: o.status,
        created_at: o.created_at,
        client: o.Client
          ? { id: o.Client.id, full_name: o.Client.full_name, phone: o.Client.phone }
          : null,
      };
      (board[o.status] || board.new).push(card);
    }
    res.json(board);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Ошибка сервера" });
  }
};

// PATCH /api/crm/orders/:id/status  { status }
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["new", "in_progress", "done"].includes(status))
      return res.status(400).json({ error: "Недопустимый статус" });

    // Дизайнер может двигать ТОЛЬКО свои карточки
    const order = await Order.findOne({
      where: { id: req.params.id, designer_id: req.designer.id },
    });
    if (!order)
      return res.status(404).json({ error: "Заказ не найден или он не ваш" });

    order.status = status;
    await order.save();
    res.json({ ok: true, id: order.id, status: order.status });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Ошибка сервера" });
  }
};

// GET /api/crm/clients -> мои клиенты + их персональная скидка (основа Этапа 3)
exports.getClients = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { designer_id: req.designer.id },
      include: [{ model: Client }],
    });
    const map = new Map();
    for (const o of orders) {
      if (o.Client && !map.has(o.Client.id)) {
        map.set(o.Client.id, {
          id: o.Client.id,
          full_name: o.Client.full_name,
          phone: o.Client.phone,
          personal_discount: o.Client.personal_discount,
        });
      }
    }
    res.json([...map.values()]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Ошибка сервера" });
  }
};

// PATCH /api/crm/clients/:id/discount { discount }  (Этап 3, минимально)
exports.setDiscount = async (req, res) => {
  try {
    const discount = parseInt(req.body.discount, 10);
    if (isNaN(discount) || discount < 0 || discount > 100)
      return res.status(400).json({ error: "Скидка должна быть 0..100" });

    // Проверяем, что этот клиент действительно «мой»
    const link = await Order.findOne({
      where: { client_id: req.params.id, designer_id: req.designer.id },
    });
    if (!link)
      return res.status(404).json({ error: "Это не ваш клиент" });

    const client = await Client.findByPk(req.params.id);
    client.personal_discount = discount;
    await client.save();
    res.json({ ok: true, id: client.id, personal_discount: client.personal_discount });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Ошибка сервера" });
  }
};

// POST /api/crm/orders  -> ТОЧКА ИНТЕГРАЦИИ С ЭТАПОМ 1 (бот шлёт сюда заявку)
// body: { designer_code, client: {full_name, phone, telegram_id}, title, details, reference_url }
exports.intakeOrder = async (req, res) => {
  try {
    const { designer_code, client, title, details, reference_url } = req.body;
    if (!designer_code || !client || !client.full_name || !title)
      return res
        .status(400)
        .json({ error: "Нужны designer_code, client.full_name и title" });

    const designer = await Designer.findOne({ where: { code: designer_code } });
    if (!designer)
      return res.status(404).json({ error: "Дизайнер с таким кодом не найден" });

    // Находим клиента по telegram_id/телефону или создаём нового
    let dbClient = null;
    if (client.telegram_id)
      dbClient = await Client.findOne({ where: { telegram_id: client.telegram_id } });
    if (!dbClient && client.phone)
      dbClient = await Client.findOne({ where: { phone: client.phone } });
    if (!dbClient) dbClient = await Client.create(client);

    const order = await Order.create({
      title,
      details: details || null,
      reference_url: reference_url || null,
      status: "new",
      designer_id: designer.id,
      client_id: dbClient.id,
    });

    res.status(201).json({ ok: true, order_id: order.id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Ошибка сервера" });
  }
};
