import { getDatabase } from '../config/database.js';
import { getCardBalance, ensureAllocationExists } from './usageService.js';

function getQuarter(month) {
  if (month >= 1 && month <= 3) return 1;
  if (month >= 4 && month <= 6) return 2;
  if (month >= 7 && month <= 9) return 3;
  return 4;
}

function canRollover(fromMonth, toMonth) {
  return getQuarter(fromMonth) === getQuarter(toMonth);
}

export function performRollover(cardId, fromYear, fromMonth, toYear, toMonth, amount) {
  const db = getDatabase();

  // Validation: same quarter check
  if (fromYear === toYear && !canRollover(fromMonth, toMonth)) {
    throw new Error(`Cannot rollover between different quarters. Month ${fromMonth} (Q${getQuarter(fromMonth)}) to Month ${toMonth} (Q${getQuarter(toMonth)})`);
  }

  // Validation: sequential months
  const isNextMonth = (fromYear === toYear && toMonth === fromMonth + 1) ||
                      (toYear === fromYear + 1 && fromMonth === 12 && toMonth === 1);

  if (!isNextMonth) {
    throw new Error('Can only rollover to the next month');
  }

  // If rolling from Dec to Jan (different year), still check quarter constraint
  if (fromMonth === 12 && toMonth === 1) {
    throw new Error('Cannot rollover from Q4 (Dec) to Q1 (Jan) of next year');
  }

  // Ensure allocations exist
  ensureAllocationExists(cardId, fromYear, fromMonth);
  ensureAllocationExists(cardId, toYear, toMonth);

  // Check available balance
  const fromBalance = getCardBalance(cardId, fromYear, fromMonth);
  if (!fromBalance) {
    throw new Error('Source month allocation not found');
  }

  if (amount > fromBalance.remaining_balance) {
    throw new Error(`Insufficient balance to rollover. Available: ${fromBalance.remaining_balance}L, Requested: ${amount}L`);
  }

  // Perform rollover in transaction
  const transaction = db.transaction(() => {
    // Record rollover
    db.prepare(`
      INSERT INTO rollovers (card_id, from_year, from_month, to_year, to_month, amount)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(cardId, fromYear, fromMonth, toYear, toMonth, amount);

    // Update target month allocation
    db.prepare(`
      UPDATE monthly_allocations
      SET rollover_from_previous = rollover_from_previous + ?
      WHERE card_id = ? AND year = ? AND month = ?
    `).run(amount, cardId, toYear, toMonth);
  });

  transaction();

  return {
    cardId,
    fromYear,
    fromMonth,
    toYear,
    toMonth,
    amount,
    newBalance: getCardBalance(cardId, toYear, toMonth)
  };
}

export function getRolloverHistory(cardId, year, month) {
  const db = getDatabase();

  // Get rollovers TO this month
  const rolloversIn = db.prepare(`
    SELECT * FROM rollovers
    WHERE card_id = ? AND to_year = ? AND to_month = ?
    ORDER BY created_at DESC
  `).all(cardId, year, month);

  // Get rollovers FROM this month
  const rolloversOut = db.prepare(`
    SELECT * FROM rollovers
    WHERE card_id = ? AND from_year = ? AND from_month = ?
    ORDER BY created_at DESC
  `).all(cardId, year, month);

  return { rolloversIn, rolloversOut };
}

export function getAllRollovers(cardId) {
  const db = getDatabase();
  return db.prepare(`
    SELECT * FROM rollovers
    WHERE card_id = ?
    ORDER BY from_year DESC, from_month DESC, created_at DESC
  `).all(cardId);
}
