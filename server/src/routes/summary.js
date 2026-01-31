import express from 'express';
import {
  getSummaryByMonth,
  getSummaryByYear
} from '../controllers/usageController.js';

const router = express.Router();

router.get('/:year', getSummaryByYear);
router.get('/:year/:month', getSummaryByMonth);

export default router;
