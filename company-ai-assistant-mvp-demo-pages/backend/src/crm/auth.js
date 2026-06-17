const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

function signToken(designer) {
  return jwt.sign(
    { id: designer.id, login: designer.login, name: designer.full_name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Middleware: пускает дальше только авторизованного дизайнера.
function requireDesigner(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Нет токена авторизации" });
  try {
    req.designer = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ error: "Токен недействителен или истёк" });
  }
}

module.exports = { signToken, requireDesigner, JWT_SECRET };
