const express = require("express");
const router = express.Router();
const c = require("./controllers");
const { requireDesigner } = require("./auth");

// Публичное
router.post("/auth/login", c.login);
// Точка интеграции с Этапом 1 (бот). В проде стоит защитить секретным ключом.
router.post("/orders", c.intakeOrder);

// Защищённое (только авторизованный дизайнер)
router.get("/orders", requireDesigner, c.getBoard);
router.patch("/orders/:id/status", requireDesigner, c.updateStatus);
router.get("/clients", requireDesigner, c.getClients);
router.patch("/clients/:id/discount", requireDesigner, c.setDiscount);

module.exports = router;
