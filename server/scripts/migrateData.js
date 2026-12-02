import dotenv from 'dotenv';
import { getDatabase, closeDatabase } from '../src/config/database.js';

dotenv.config();

// One-off data changes. Each step must be idempotent: this runs on every start.
const db = getDatabase();

try {
  // 2026-11부터 홍석환 카드 월 기본 할당량 40L -> 50L
  const hong = db.prepare('SELECT id FROM fuel_cards WHERE card_name = ?').get('홍석환');
  if (hong) {
    db.transaction(() => {
      db.prepare('UPDATE fuel_cards SET default_monthly_liters = 50 WHERE id = ?').run(hong.id);
      const r = db.prepare(`
        UPDATE monthly_allocations SET base_allocation = 50
        WHERE card_id = ? AND (year * 100 + month) >= 202611 AND base_allocation = 40
      `).run(hong.id);
      console.log(`✓ 홍석환 50L migration (${r.changes} allocations updated)`);
    })();
  }
} catch (error) {
  console.error('✗ Data migration failed:', error.message);
  process.exit(1);
} finally {
  closeDatabase();
}
