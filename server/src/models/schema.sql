-- Fuel Cards Table
CREATE TABLE IF NOT EXISTS fuel_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_name TEXT NOT NULL UNIQUE,
    default_monthly_liters INTEGER NOT NULL DEFAULT 40,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Monthly Allocations Table
CREATE TABLE IF NOT EXISTS monthly_allocations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_id INTEGER NOT NULL,
    year INTEGER NOT NULL,
    month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
    base_allocation INTEGER NOT NULL DEFAULT 40,
    rollover_from_previous INTEGER DEFAULT 0,
    total_allocation INTEGER GENERATED ALWAYS AS (base_allocation + rollover_from_previous) STORED,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (card_id) REFERENCES fuel_cards(id) ON DELETE CASCADE,
    UNIQUE (card_id, year, month)
);

-- Monthly Usage Table (multiple records per month allowed)
CREATE TABLE IF NOT EXISTS monthly_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_id INTEGER NOT NULL,
    year INTEGER NOT NULL,
    month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
    liters_used REAL NOT NULL CHECK (liters_used > 0),
    usage_date DATE NOT NULL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (card_id) REFERENCES fuel_cards(id) ON DELETE CASCADE
);

-- Rollovers Table (audit trail)
CREATE TABLE IF NOT EXISTS rollovers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_id INTEGER NOT NULL,
    from_year INTEGER NOT NULL,
    from_month INTEGER NOT NULL,
    to_year INTEGER NOT NULL,
    to_month INTEGER NOT NULL,
    amount REAL NOT NULL CHECK (amount > 0),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (card_id) REFERENCES fuel_cards(id) ON DELETE CASCADE
);

-- Notification Log Table
CREATE TABLE IF NOT EXISTS notification_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    notification_date DATE NOT NULL,
    notification_day INTEGER NOT NULL CHECK (notification_day IN (20, 25)),
    email_sent_to TEXT NOT NULL,
    cards_with_balance TEXT,
    success BOOLEAN NOT NULL,
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- View: Monthly Balances
CREATE VIEW IF NOT EXISTS v_monthly_balances AS
SELECT
    fc.id as card_id,
    fc.card_name,
    ma.year,
    ma.month,
    ma.base_allocation,
    ma.rollover_from_previous,
    ma.total_allocation,
    COALESCE(SUM(mu.liters_used), 0) as total_used,
    (ma.total_allocation - COALESCE(SUM(mu.liters_used), 0)) as remaining_balance
FROM monthly_allocations ma
JOIN fuel_cards fc ON ma.card_id = fc.id
LEFT JOIN monthly_usage mu ON ma.card_id = mu.card_id
    AND ma.year = mu.year
    AND ma.month = mu.month
GROUP BY fc.id, fc.card_name, ma.year, ma.month, ma.base_allocation,
         ma.rollover_from_previous, ma.total_allocation;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_monthly_allocations_card_year_month
    ON monthly_allocations(card_id, year, month);
CREATE INDEX IF NOT EXISTS idx_monthly_usage_card_year_month
    ON monthly_usage(card_id, year, month);
CREATE INDEX IF NOT EXISTS idx_monthly_usage_date
    ON monthly_usage(usage_date);
CREATE INDEX IF NOT EXISTS idx_rollovers_card
    ON rollovers(card_id, from_year, from_month);
