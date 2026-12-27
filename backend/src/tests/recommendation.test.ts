import request from 'supertest';
import app from '../app.js';
import { parsePicks, RetreatOption } from '../services/recommendation.service.js';

const retreats = [1, 2, 3, 4].map((id) => ({ id }) as RetreatOption);
const answer = (...ids: number[]) =>
  JSON.stringify({ picks: ids.map((retreat_id) => ({ retreat_id, reason: 'Fits' })) });

describe('Recommendations', () => {
  it('drops unknown and repeated retreats and keeps three at most', () => {
    expect(parsePicks(answer(99, 2, 2, 1, 3, 4), retreats).map((p) => p.retreat_id)).toEqual([2, 1, 3]);
  });

  it('rejects unusable AI answers', () => {
    expect(() => parsePicks('not json', retreats)).toThrow();
    expect(() => parsePicks(answer(99), retreats)).toThrow();
  });

  it('falls back to keywords when the AI is unavailable', async () => {
    const res = await request(app).get('/api/retreats/recommend?goal=detox');
    expect(res.status).toBe(200);
    expect(res.body.source).toBe('keywords');
    expect(res.body.recommendations[0].ayurveda_type).toBe('Detox');
    expect(res.body.recommendations[0].price_usd).toBe(1000);
  });

  it('rejects very long goals', async () => {
    const res = await request(app).get(`/api/retreats/recommend?goal=${'a'.repeat(301)}`);
    expect(res.status).toBe(400);
  });
});
