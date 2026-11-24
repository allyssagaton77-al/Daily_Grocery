import { apiFetch, unwrap } from './client';

/** Queries are sent to OUR backend. Never call Gemini/OpenAI from the browser. */
export const askAssistant = (query, signal) =>
  apiFetch('/ai/recommendations', {
    method: 'POST',
    body: { query: String(query).slice(0, 280) },
    signal,
  }).then(unwrap);
