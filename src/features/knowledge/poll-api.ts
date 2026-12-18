import type { SupabaseClient } from '@supabase/supabase-js';
import { parsePoll, type PollRequest } from './daily-poll.ts';

export function pollRequest(client: SupabaseClient, isCurrent: () => boolean): PollRequest {
  return async (day, choice) => {
    if (!isCurrent()) throw new Error('Account changed');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const { data, error } = await client.rpc('daily_poll_v1', {
        p_expected_day: day, p_choice: choice ?? null,
      }).abortSignal(controller.signal);
      if (error || !isCurrent()) throw new Error('Poll unavailable');
      const state = parsePoll(data);
      if (choice !== undefined && state.day === day && !state.voted) throw new Error('Vote not confirmed');
      return state;
    } finally {
      clearTimeout(timeout);
    }
  };
}
