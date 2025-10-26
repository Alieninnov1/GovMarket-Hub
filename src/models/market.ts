import { Pool } from 'pg';
import { Market, ApiResponse, PaginatedResponse } from '../types';
import { getPool } from './database';

export class MarketModel {
  private pool: Pool;

  constructor() {
    this.pool = getPool();
  }

  async create(market: Omit<Market, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Market>> {
    try {
      const query = `
        INSERT INTO markets (
          name, description, type, status, config, participants, proposals, results, timeline
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id, name, description, type, status, config, participants, 
                  proposals, results, timeline, created_at, updated_at
      `;
      
      const values = [
        market.name,
        market.description,
        market.type,
        market.status,
        JSON.stringify(market.config),
        JSON.stringify(market.participants),
        market.proposals,
        market.results ? JSON.stringify(market.results) : null,
        JSON.stringify(market.timeline)
      ];

      const result = await this.pool.query(query, values);
      const row = result.rows[0];

      return {
        success: true,
        data: this.mapRowToMarket(row)
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async findById(id: string): Promise<ApiResponse<Market>> {
    try {
      const query = 'SELECT * FROM markets WHERE id = $1';
      const result = await this.pool.query(query, [id]);

      if (result.rows.length === 0) {
        return {
          success: false,
          error: 'Market not found'
        };
      }

      return {
        success: true,
        data: this.mapRowToMarket(result.rows[0])
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async findAll(filters: {
    type?: string;
    status?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<ApiResponse<PaginatedResponse<Market>>> {
    try {
      const { type, status, limit = 50, offset = 0 } = filters;
      
      let whereClause = '';
      const values = [];
      let paramCount = 1;

      if (type) {
        whereClause += ` AND type = $${paramCount++}`;
        values.push(type);
      }
      if (status) {
        whereClause += ` AND status = $${paramCount++}`;
        values.push(status);
      }

      const countQuery = `SELECT COUNT(*) FROM markets WHERE 1=1 ${whereClause}`;
      const countResult = await this.pool.query(countQuery, values);
      const total = parseInt(countResult.rows[0].count);

      const dataQuery = `
        SELECT * FROM markets 
        WHERE 1=1 ${whereClause}
        ORDER BY created_at DESC 
        LIMIT $${paramCount++} OFFSET $${paramCount++}
      `;
      values.push(limit, offset);

      const result = await this.pool.query(dataQuery, values);
      const markets = result.rows.map(row => this.mapRowToMarket(row));

      return {
        success: true,
        data: {
          data: markets,
          pagination: {
            page: Math.floor(offset / limit) + 1,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
          }
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async update(id: string, updates: Partial<Market>): Promise<ApiResponse<Market>> {
    try {
      const fields = [];
      const values = [];
      let paramCount = 1;

      if (updates.name) {
        fields.push(`name = $${paramCount++}`);
        values.push(updates.name);
      }
      if (updates.description) {
        fields.push(`description = $${paramCount++}`);
        values.push(updates.description);
      }
      if (updates.type) {
        fields.push(`type = $${paramCount++}`);
        values.push(updates.type);
      }
      if (updates.status) {
        fields.push(`status = $${paramCount++}`);
        values.push(updates.status);
      }
      if (updates.config) {
        fields.push(`config = $${paramCount++}`);
        values.push(JSON.stringify(updates.config));
      }
      if (updates.participants) {
        fields.push(`participants = $${paramCount++}`);
        values.push(JSON.stringify(updates.participants));
      }
      if (updates.proposals) {
        fields.push(`proposals = $${paramCount++}`);
        values.push(updates.proposals);
      }
      if (updates.results) {
        fields.push(`results = $${paramCount++}`);
        values.push(JSON.stringify(updates.results));
      }
      if (updates.timeline) {
        fields.push(`timeline = $${paramCount++}`);
        values.push(JSON.stringify(updates.timeline));
      }

      if (fields.length === 0) {
        return {
          success: false,
          error: 'No fields to update'
        };
      }

      fields.push(`updated_at = NOW()`);
      values.push(id);

      const query = `UPDATE markets SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
      const result = await this.pool.query(query, values);

      if (result.rows.length === 0) {
        return {
          success: false,
          error: 'Market not found'
        };
      }

      return {
        success: true,
        data: this.mapRowToMarket(result.rows[0])
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async addParticipant(marketId: string, participant: {
    stakeholderId: string;
    voteWeight: number;
    contribution: number;
    participationScore: number;
  }): Promise<ApiResponse<Market>> {
    try {
      const marketResult = await this.findById(marketId);
      if (!marketResult.success || !marketResult.data) {
        return marketResult;
      }

      const market = marketResult.data;
      const participants = [...market.participants, participant];

      return await this.update(marketId, { participants });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async addProposal(marketId: string, proposalId: string): Promise<ApiResponse<Market>> {
    try {
      const marketResult = await this.findById(marketId);
      if (!marketResult.success || !marketResult.data) {
        return marketResult;
      }

      const market = marketResult.data;
      const proposals = [...market.proposals, proposalId];

      return await this.update(marketId, { proposals });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async setResults(marketId: string, results: Market['results']): Promise<ApiResponse<Market>> {
    try {
      return await this.update(marketId, { results });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async delete(id: string): Promise<ApiResponse<boolean>> {
    try {
      const query = 'DELETE FROM markets WHERE id = $1';
      const result = await this.pool.query(query, [id]);

      return {
        success: true,
        data: result.rowCount > 0
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private mapRowToMarket(row: any): Market {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      type: row.type,
      status: row.status,
      config: row.config,
      participants: row.participants,
      proposals: row.proposals,
      results: row.results,
      timeline: row.timeline,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
