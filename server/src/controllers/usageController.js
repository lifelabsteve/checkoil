import {
  addUsageRecord,
  updateUsageRecord,
  deleteUsageRecord,
  getUsageRecordsByMonth,
  getUsageRecordsByYear,
  getMonthSummary,
  getYearSummary
} from '../services/usageService.js';

export async function createUsage(req, res) {
  try {
    const { cardId, year, month, liters, usageDate, notes } = req.body;

    if (!cardId || !year || !month || !liters || !usageDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = addUsageRecord(cardId, year, month, liters, usageDate, notes);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    console.error('Create usage error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function updateUsage(req, res) {
  try {
    const { id } = req.params;
    const { liters, usageDate, notes } = req.body;

    if (!liters || !usageDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = updateUsageRecord(parseInt(id), liters, usageDate, notes);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Update usage error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function deleteUsage(req, res) {
  try {
    const { id } = req.params;
    const success = deleteUsageRecord(parseInt(id));

    if (!success) {
      return res.status(404).json({ error: 'Usage record not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Delete usage error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function getUsageByMonth(req, res) {
  try {
    const { year, month } = req.params;
    const records = getUsageRecordsByMonth(parseInt(year), parseInt(month));
    res.json({ success: true, data: records });
  } catch (error) {
    console.error('Get usage by month error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function getUsageByYear(req, res) {
  try {
    const { year } = req.params;
    const records = getUsageRecordsByYear(parseInt(year));
    res.json({ success: true, data: records });
  } catch (error) {
    console.error('Get usage by year error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function getSummaryByMonth(req, res) {
  try {
    const { year, month } = req.params;
    const summary = getMonthSummary(parseInt(year), parseInt(month));
    res.json({ success: true, data: summary });
  } catch (error) {
    console.error('Get summary by month error:', error);
    res.status(400).json({ error: error.message });
  }
}

export async function getSummaryByYear(req, res) {
  try {
    const { year } = req.params;
    const summary = getYearSummary(parseInt(year));
    res.json({ success: true, data: summary });
  } catch (error) {
    console.error('Get summary by year error:', error);
    res.status(400).json({ error: error.message });
  }
}
