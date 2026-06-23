// Базовый адрес бэкенда. Локально — localhost:3000, в проде — переменная VITE_API_BASE.
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

// Дизайнер, которому по умолчанию падают заявки с сайта (можно переопределить через .env).
export const DEFAULT_DESIGNER_CODE =
  import.meta.env.VITE_DEFAULT_DESIGNER_CODE || "aigerim";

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
  // Публичная заявка с сайта -> попадает в CRM нужного дизайнера (раздел «Мои клиенты» + доска).
  createLead: ({ full_name, phone, title, details, reference_url, amount, designer_code }) =>
    req("/orders", {
      method: "POST",
      body: JSON.stringify({
        designer_code: designer_code || DEFAULT_DESIGNER_CODE,
        client: { full_name, phone },
        title,
        details,
        reference_url,
        amount,
      }),
    }),
  getBoard: () => req("/orders"),
  setStatus: (id, status) =>
    req(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  getClients: () => req("/clients"),
  setDiscount: (id, discount) =>
    req(`/clients/${id}/discount`, { method: "PATCH", body: JSON.stringify({ discount }) }),
};
