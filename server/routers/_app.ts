import { router } from '../lib/trpc';
import { authRouter } from './auth';
import { vehicleRouter } from './vehicle';
import { taskRouter } from './task';

export const appRouter = router({
  auth: authRouter,
  vehicle: vehicleRouter,
  task: taskRouter,
});

export type AppRouter = typeof appRouter;

