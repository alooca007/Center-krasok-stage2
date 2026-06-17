// Базовый адрес бэкенда. Локально — localhost:3000, в проде — переменная VITE_API_BASE.
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

function authHeaders() {
  const token = localStorage.getItem("crm_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function req(path, options = {}) {
  const res = await fetch(`${API_BASE}/api/crm${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Ошибка ${res.status}`);
  return data;
}

export const crmApi = {
  login: (login, password) =>
    req("/auth/login", { method: "POST", body: JSON.stringify({ login, password }) }),
  getBoard: () => req("/orders"),
  setStatus: (id, status) =>
    req(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  getClients: () => req("/clients"),
  setDiscount: (id, discount) =>
    req(`/clients/${id}/discount`, { method: "PATCH", body: JSON.stringify({ discount }) }),
};
