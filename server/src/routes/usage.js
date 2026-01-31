import express from 'express';
import {
  createUsage,
  updateUsage,
  deleteUsage,
  getUsageByMonth,
  getUsageByYear
} from '../controllers/usageController.js';

const router = express.Router();

router.post('/', createUsage);
router.put('/:id', updateUsage);
router.delete('/:id', deleteUsage);
router.get('/:year', getUsageByYear);
router.get('/:year/:month', getUsageByMonth);

export default router;
