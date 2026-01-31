import express from 'express';
import {
  createRollover,
  getRolloversByMonth,
  getRolloversByCard
} from '../controllers/rolloverController.js';

const router = express.Router();

router.post('/', createRollover);
router.get('/card/:cardId', getRolloversByCard);
router.get('/:cardId/:year/:month', getRolloversByMonth);

export default router;
