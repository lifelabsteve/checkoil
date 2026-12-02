import dotenv from 'dotenv';
import { getDatabase, closeDatabase } from '../src/config/database.js';

dotenv.config();

console.log('Seeding database...');

const db = getDatabase();

try {
  // Insert fuel cards
  const insertCard = db.prepare(`
    INSERT OR IGNORE INTO fuel_cards (card_name, default_monthly_liters)
    VALUES (?, ?)
  `);

  insertCard.run('홍석환', 40);
  insertCard.run('전중진', 40);

  console.log('✓ Fuel cards created');

  // Get card IDs
  const cards = db.prepare('SELECT id, card_name, default_monthly_liters FROM fuel_cards').all();

  // Create allocations for current year (2026)
  const year = new Date().getFullYear();
  const insertAllocation = db.prepare(`
    INSERT OR IGNORE INTO monthly_allocations (card_id, year, month, base_allocation, rollover_from_previous)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const card of cards) {
    for (let month = 1; month <= 12; month++) {
      insertAllocation.run(card.id, year, month, card.default_monthly_liters, 0);
    }
    console.log(`✓ Created allocations for ${card.card_name} (${year})`);
  }

  console.log('✓ Database seeded successfully');
} catch (error) {
  console.error('✗ Database seeding failed:', error.message);
  process.exit(1);
} finally {
  closeDatabase();
}
