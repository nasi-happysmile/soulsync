import { Router } from 'express';
import {
  AuthenticatedRequest,
  clearAuthCookie,
  requireAuth,
} from '../middleware/auth.js';
import {
  applyRetentionPolicy,
  deleteCheckin,
  deleteUserAccount,
  dismissNudge,
  getSoulSyncStateForUser,
  resetNudges,
  saveLifestyleCheckin,
  saveMentalCheckin,
  savePhysicalCheckin,
  seedSampleDatasetForUser,
  togglePinnedSuggestion,
  updateJournalEntry,
  updatePrivacySettings,
  updateUserProfile,
} from '../repositories/soulSyncRepository.js';
import {
  LifestyleMetrics,
  MentalCheckin,
  PhysicalMetrics,
  PrivacySettings,
  UserProfile,
} from '../types/soulsync.js';

export const stateRouter = Router();

stateRouter.use(requireAuth);

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

stateRouter.get('/state', async (req: AuthenticatedRequest, res, next) => {
  try {
    const state = await getSoulSyncStateForUser(req.userId!);
    if (!state) {
      clearAuthCookie(res);
      res.status(404).json({ error: 'User account not found.' });
      return;
    }
    res.json(state);
  } catch (error) {
    next(error);
  }
});

stateRouter.put('/profile', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { updates, completeOnboarding } = req.body as {
      updates?: Partial<UserProfile>;
      completeOnboarding?: boolean;
    };
    const nextState = await updateUserProfile(
      req.userId!,
      updates ?? {},
      completeOnboarding ?? true
    );
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.put('/checkins/:date/physical', async (req: AuthenticatedRequest, res, next) => {
  try {
    const date = String(req.params.date);
    if (!isIsoDate(date)) {
      res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' });
      return;
    }
    const physical = req.body as PhysicalMetrics;
    const nextState = await savePhysicalCheckin(req.userId!, date, physical);
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.put('/checkins/:date/mental', async (req: AuthenticatedRequest, res, next) => {
  try {
    const date = String(req.params.date);
    if (!isIsoDate(date)) {
      res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' });
      return;
    }
    const { mental, markComplete } = req.body as {
      mental?: Partial<MentalCheckin>;
      markComplete?: boolean;
    };
    const nextState = await saveMentalCheckin(
      req.userId!,
      date,
      mental ?? {},
      markComplete ?? true
    );
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.put('/checkins/:date/lifestyle', async (req: AuthenticatedRequest, res, next) => {
  try {
    const date = String(req.params.date);
    if (!isIsoDate(date)) {
      res.status(400).json({ error: 'Date must use YYYY-MM-DD format.' });
      return;
    }
    const lifestyle = req.body as LifestyleMetrics;
    const nextState = await saveLifestyleCheckin(req.userId!, date, lifestyle);
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.patch('/checkins/:id/journal', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { journalEntry, specialEvent } = req.body as {
      journalEntry?: string;
      specialEvent?: string;
    };
    const nextState = await updateJournalEntry(
      req.userId!,
      String(req.params.id),
      journalEntry ?? '',
      specialEvent
    );
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.delete('/checkins/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const nextState = await deleteCheckin(req.userId!, String(req.params.id));
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.post('/nudges/:id/dismiss', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { celebrated } = (req.body ?? {}) as { celebrated?: boolean };
    const nextState = await dismissNudge(
      req.userId!,
      String(req.params.id),
      Boolean(celebrated)
    );
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.post('/nudges/reset', async (req: AuthenticatedRequest, res, next) => {
  try {
    const nextState = await resetNudges(req.userId!);
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.post('/suggestions/toggle', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { suggestion } = req.body as { suggestion?: string };
    if (!suggestion || !suggestion.trim()) {
      res.status(400).json({ error: 'Suggestion text is required.' });
      return;
    }
    const nextState = await togglePinnedSuggestion(req.userId!, suggestion.trim());
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.put('/privacy', async (req: AuthenticatedRequest, res, next) => {
  try {
    const updates = req.body as Partial<PrivacySettings>;
    const nextState = await updatePrivacySettings(req.userId!, updates);
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.post('/privacy/retention', async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await applyRetentionPolicy(req.userId!);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

stateRouter.post('/account/restore-demo', async (req: AuthenticatedRequest, res, next) => {
  try {
    const nextState = await seedSampleDatasetForUser(req.userId!);
    res.json(nextState);
  } catch (error) {
    next(error);
  }
});

stateRouter.delete('/account', async (req: AuthenticatedRequest, res, next) => {
  try {
    await deleteUserAccount(req.userId!);
    clearAuthCookie(res);
    res.json({ isAuthenticated: false });
  } catch (error) {
    next(error);
  }
});
