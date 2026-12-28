import { createAdminClient } from '@supabase/server/core';
import type { Database } from './database.types.ts';

export const db = () => createAdminClient<Database>();

export const timeout = () => AbortSignal.timeout(3000);
