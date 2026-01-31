import { getDatabase } from '../config/database.js';

export function getCardBalance(cardId, year, month) {
  const db = getDatabase();

  // Ensure allocation exists
  ensureAllocationExists(cardId, year, month);

  const balance = db.prepare(`
    SELECT * FROM v_monthly_balances
    WHERE card_id = ? AND year = ? AND month = ?
  `).get(cardId, year, month);

  return balance || null;
}

export function ensureAllocationExists(cardId, year, month) {
  const db = getDatabase();

  const existing = db.prepare(`
    SELECT id FROM monthly_allocations
    WHERE card_id = ? AND year = ? AND month = ?
  `).get(cardId, year, month);

  if (!existing) {
    const card = db.prepare('SELECT default_monthly_liters FROM fuel_cards WHERE id = ?').get(cardId);
    db.prepare(`
      INSERT INTO monthly_allocations (card_id, year, month, base_allocation, rollover_from_previous)
      VALUES (?, ?, ?, ?, 0)
    `).run(cardId, year, month, card.default_monthly_liters);
  }
}

export function addUsageRecord(cardId, year, month, liters, usageDate, notes = null) {
  const db = getDatabase();

  // Check available balance
  const balance = getCardBalance(cardId, year, month);
  if (!balance) {
    throw new Error('Allocation not found');
  }

  if (liters > balance.remaining_balance) {
    throw new Error(`Insufficient balance. Available: ${balance.remaining_balance}L, Requested: ${liters}L`);
  }

  const result = db.prepare(`
    INSERT INTO monthly_usage (card_id, year, month, liters_used, usage_date, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(cardId, year, month, liters, usageDate, notes);

  return { id: result.lastInsertRowid, cardId, year, month, liters, usageDate, notes };
}

export function updateUsageRecord(id, liters, usageDate, notes) {
  const db = getDatabase();

  // Get current record
  const current = db.prepare('SELECT * FROM monthly_usage WHERE id = ?').get(id);
  if (!current) {
    throw new Error('Usage record not found');
  }

  // Calculate balance if liters changed
  if (liters !== current.liters_used) {
    const balance = getCardBalance(current.card_id, current.year, current.month);
    const availableBalance = balance.remaining_balance + current.liters_used; // Add back current usage

    if (liters > availableBalance) {
      throw new Error(`Insufficient balance. Available: ${availableBalance}L, Requested: ${liters}L`);
    }
  }

  db.prepare(`
    UPDATE monthly_usage
    SET liters_used = ?, usage_date = ?, notes = ?
    WHERE id = ?
  `).run(liters, usageDate, notes, id);

  return { id, liters, usageDate, notes };
}

export function deleteUsageRecord(id) {
  const db = getDatabase();
  const result = db.prepare('DELETE FROM monthly_usage WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getUsageRecordsByMonth(year, month) {
  const db = getDatabase();
  return db.prepare(`
    SELECT mu.*, fc.card_name
    FROM monthly_usage mu
    JOIN fuel_cards fc ON mu.card_id = fc.id
    WHERE mu.year = ? AND mu.month = ?
    ORDER BY mu.usage_date DESC, mu.created_at DESC
  `).all(year, month);
}

export function getUsageRecordsByYear(year) {
  const db = getDatabase();
  return db.prepare(`
    SELECT mu.*, fc.card_name
    FROM monthly_usage mu
    JOIN fuel_cards fc ON mu.card_id = fc.id
    WHERE mu.year = ?
    ORDER BY mu.month, mu.usage_date DESC
  `).all(year);
}

export function getMonthSummary(year, month) {
  const db = getDatabase();

  // Ensure allocations exist for both cards
  const cards = db.prepare('SELECT id FROM fuel_cards').all();
  cards.forEach(card => ensureAllocationExists(card.id, year, month));

  return db.prepare(`
    SELECT * FROM v_monthly_balances
    WHERE year = ? AND month = ?
    ORDER BY card_name
  `).all(year, month);
}

export function getYearSummary(year) {
  const db = getDatabase();

  // Ensure allocations exist for all months
  const cards = db.prepare('SELECT id FROM fuel_cards').all();
  cards.forEach(card => {
    for (let month = 1; month <= 12; month++) {
      ensureAllocationExists(card.id, year, month);
    }
  });

  return db.prepare(`
    SELECT * FROM v_monthly_balances
    WHERE year = ?
    ORDER BY month, card_name
  `).all(year);
}
