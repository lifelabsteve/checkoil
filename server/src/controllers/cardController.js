import { getDatabase } from '../config/database.js';
import { getCardBalance } from '../services/usageService.js';

export async function getCards(req, res) {
  try {
    const db = getDatabase();
    const cards = db.prepare('SELECT * FROM fuel_cards ORDER BY card_name').all();

    // Add current month balance for each card
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const cardsWithBalance = cards.map(card => {
      const balance = getCardBalance(card.id, year, month);
      return {
        ...card,
        currentBalance: balance ? balance.remaining_balance : 0,
        currentMonth: { year, month }
      };
    });

    res.json({ success: true, data: cardsWithBalance });
  } catch (error) {
    console.error('Get cards error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function getCardById(req, res) {
  try {
    const { id } = req.params;
    const db = getDatabase();
    const card = db.prepare('SELECT * FROM fuel_cards WHERE id = ?').get(parseInt(id));

    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json({ success: true, data: card });
  } catch (error) {
    console.error('Get card by id error:', error);
    res.status(400).json({ error: error.message });
  }
}
