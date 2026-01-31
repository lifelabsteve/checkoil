import {
  performRollover,
  getRolloverHistory,
  getAllRollovers
} from '../services/rolloverService.js';

export async function createRollover(req, res) {
  try {
    const { cardId, fromYear, fromMonth, toYear, toMonth, amount } = req.body;

    if (!cardId || !fromYear || !fromMonth || !toYear || !toMonth || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = performRollover(cardId, fromYear, fromMonth, toYear, toMonth, amount);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    console.error('Create rollover error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function getRolloversByMonth(req, res) {
  try {
    const { cardId, year, month } = req.params;
    const history = getRolloverHistory(parseInt(cardId), parseInt(year), parseInt(month));
    res.json({ success: true, data: history });
  } catch (error) {
    console.error('Get rollover history error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function getRolloversByCard(req, res) {
  try {
    const { cardId } = req.params;
    const rollovers = getAllRollovers(parseInt(cardId));
    res.json({ success: true, data: rollovers });
  } catch (error) {
    console.error('Get rollovers by card error:', error);
    res.status(400).json({ error: error.message });
  }
}
