// POST /api/trip-plan: the AI side of /trip-planner/. Off until _data/features.js says so.
// Runs on Netlify AI Gateway, so there is no key in the code. Costs are capped three ways:
// a per-visitor rate limit, a daily and a monthly ceiling, and a short answer limit.
import Anthropic from '@anthropic-ai/sdk';
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema';
import { getStore } from '@netlify/blobs';
import ai from '../../lib/trip-ai.js';
import features from '../../_data/features.js';

const MODEL = 'claude-haiku-5-5', DAY_LIMIT = 150, MONTH_LIMIT = 1500;
const no = (status, error) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
let places;

// Counts first, then asks. If the counter can't be read, nothing is spent.
async function allowed() {
  const store = getStore({ name: 'trip-ai', consistency: 'strong' }), now = new Date().toISOString(), keys = [[`day-${now.slice(0, 10)}`, DAY_LIMIT], [`month-${now.slice(0, 7)}`, MONTH_LIMIT]];
  const counts = await Promise.all(keys.map(([k]) => store.get(k).then(v => Number(v) || 0)));
  if (counts.some((c, i) => c >= keys[i][1])) return false;
  await Promise.all(keys.map(([k], i) => store.set(k, String(counts[i] + 1))));
  return true;
}

export default async req => {
  if (!features.aiPlanner) return no(503, 'The AI planner is off');
  const origin = req.headers.get('origin'), url = new URL(req.url);
  if (origin && new URL(origin).host !== url.host) return no(403, 'Not from this site');
  if (Number(req.headers.get('content-length') || 0) > 6000) return no(413, 'Too long');
  try {
    if (!places) places = (await (await fetch(`${url.origin}/data/explore.json`)).json()).places;
    const message = ai.request(await req.json().catch(() => null), places);
    if (!message) return no(400, 'Tell us a little about the trip');
    if (!(await allowed())) return no(429, 'The AI planner is resting');
    const client = new Anthropic({ timeout: 20000, maxRetries: 0 });
    const answer = await client.messages.create({
      model: MODEL, max_tokens: 3000,
      output_config: { effort: 'low', format: jsonSchemaOutputFormat(ai.SCHEMA) },
      system: [{ type: 'text', text: ai.system(places), cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: message }]
    });
    if (answer.stop_reason !== 'end_turn') return no(502, 'No plan this time');
    const plan = ai.check(JSON.parse(answer.content.find(b => b.type === 'text').text), places);
    return plan ? Response.json(plan, { headers: { 'Cache-Control': 'no-store' } }) : no(502, 'No plan this time');
  } catch (e) {
    // Log what went wrong, never what the visitor wrote.
    console.error('trip-plan', e instanceof Anthropic.APIError ? `API ${e.status}` : e.name);
    return no(502, 'No plan this time');
  }
};
export const config = { path: '/api/trip-plan', method: 'POST', rateLimit: { action: 'rate_limit', windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
