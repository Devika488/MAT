import sql from '../db/index.js';
import { pickWithAI, pickWithKeywords, RetreatOption } from './recommendation.service.js';

export class RetreatsService {
  static async getAllRetreats(country?: string, ayurveda_type?: string) {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (typeof country === 'string') {
      values.push(country);
      conditions.push(`country ILIKE $${values.length}`);
    }
    if (typeof ayurveda_type === 'string') {
      values.push(ayurveda_type);
      conditions.push(`ayurveda_type ILIKE $${values.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return await sql.unsafe(
      `SELECT DISTINCT ON (name, location, ayurveda_type) * FROM retreats ${where} ORDER BY name, location, ayurveda_type, price_usd ASC`,
      values as any[]
    );
  }

  static async getRetreatById(id: string) {
    const result = await sql`SELECT * FROM retreats WHERE id = ${id}`;
    return result.length > 0 ? result[0] : null;
  }

  static async getRetreatAvailability(id: string, check_in?: string, check_out?: string) {
    const retreatResult = await sql`
      SELECT id, name, capacity FROM retreats WHERE id = ${id}
    `;

    if (retreatResult.length === 0) {
      return null;
    }

    const retreat = retreatResult[0];

    // No dates — return capacity only
    if (!check_in || !check_out) {
      return {
        retreat_id:      retreat.id,
        retreat_name:    retreat.name,
        capacity:        retreat.capacity,
        available_slots: null,
        available:       null
      };
    }

    const bookedResult = await sql`
      SELECT COUNT(*) as booked
      FROM bookings
      WHERE retreat_id = ${id}
        AND status     = 'confirmed'
        AND check_in   < ${check_out}
        AND check_out  > ${check_in}
    `;

    const booked          = parseInt(bookedResult[0].booked);
    const available_slots = retreat.capacity - booked;

    return {
      retreat_id:      retreat.id,
      retreat_name:    retreat.name,
      capacity:        retreat.capacity,
      booked,
      available_slots,
      available:       available_slots > 0
    };
  }

  static async recommendRetreats(goal: string) {
    const retreats = await sql<RetreatOption[]>`
      SELECT DISTINCT ON (name, location, ayurveda_type) id, name, location, country, duration_days, price_usd, ayurveda_type, image_url
      FROM retreats
      ORDER BY name, location, ayurveda_type, price_usd ASC
    `;

    let source: 'ai' | 'keywords' = 'ai';
    let picks;
    try {
      picks = await pickWithAI(goal, retreats);
    } catch (err) {
      // The AI provider can be down, rate limited or retire a model; search should still work
      console.error('AI recommendation failed, using keywords:', err);
      source = 'keywords';
      picks = pickWithKeywords(goal, retreats);
    }

    // Names and prices always come from our database, never from the model
    const byId = new Map(retreats.map((retreat) => [retreat.id, retreat]));
    const recommendations = picks.map(({ retreat_id, reason }) => {
      const { name, location, ayurveda_type, price_usd, image_url } = byId.get(retreat_id)!;
      return { retreat_id, name, location, ayurveda_type, price_usd: Number(price_usd), image_url, reason };
    });

    return { source, recommendations };
  }
}
