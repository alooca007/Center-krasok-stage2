-- ============================================================
-- CRM (Этап 2) — каноническая схема для PostgreSQL.
-- Приложение умеет создавать эти таблицы само (sequelize.sync),
-- но этот файл удобно держать как «источник правды» и для ручного
-- создания БД в Neon/Supabase.
-- ============================================================

CREATE TABLE IF NOT EXISTS designers (
    id            SERIAL PRIMARY KEY,
    code          VARCHAR(64)  NOT NULL UNIQUE,   -- для QR: t.me/Bot?start=<code>
    full_name     VARCHAR(255) NOT NULL,
    login         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_active     BOOLEAN DEFAULT TRUE,
    created_at    TIMESTAMPTZ DEFAULT now(),
    updated_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clients (
    id                SERIAL PRIMARY KEY,
    full_name         VARCHAR(255) NOT NULL,
    phone             VARCHAR(64),
    telegram_id       VARCHAR(64),
    personal_discount INTEGER DEFAULT 0,           -- Этап 3
    created_at        TIMESTAMPTZ DEFAULT now(),
    updated_at        TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders_crm (
    id            SERIAL PRIMARY KEY,
    title         VARCHAR(255) NOT NULL,
    details       TEXT,
    reference_url TEXT,
    status        VARCHAR(32) DEFAULT 'new',       -- new | in_progress | done
    amount        DECIMAL(10,2),
    designer_id   INTEGER REFERENCES designers(id) ON DELETE SET NULL,
    client_id     INTEGER REFERENCES clients(id)   ON DELETE SET NULL,
    created_at    TIMESTAMPTZ DEFAULT now(),
    updated_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_designer ON orders_crm(designer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status   ON orders_crm(status);
