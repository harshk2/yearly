import { Router } from 'express';
import {
  createHabit,
  deleteHabit,
  getHabitById,
  getHabits,
  updateHabit,
} from '../controllers/habit.controller.js';

const router = Router();

router.get('/', getHabits);
router.get('/:id', getHabitById);
router.post('/', createHabit);
router.put('/:id', updateHabit);
router.delete('/:id', deleteHabit);

export default router;
