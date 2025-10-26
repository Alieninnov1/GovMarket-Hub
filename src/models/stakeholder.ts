import { Pool } from 'pg';
import { Stakeholder, ApiResponse } from '../types';
import { getPool } from './database';

export class StakeholderModel {
  private pool: Pool;

  constructor() {
    this.pool = getPool();
  }

  async create(stakeholder: Omit<Stakeholder, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Stakeholder>> {
    try {
      const query = `
        INSERT INTO stakeholders (
          identity, profile, participation, preferences
        ) VALUES ($1, $2, $3, $4)
        RETURNING id, identity, profile, participation, preferences, created_at, updated_at
      `;
      
      const values = [
        JSON.stringify(stakeholder.identity),
        JSON.stringify(stakeholder.profile),
        JSON.stringify(stakeholder.participation),
        JSON.stringify(stakeholder.preferences)
      ];

      const result = await this.pool.query(query, values);
      const row = result.rows[0];

      return {
        success: true,
        data: {
          id: row.id,
          identity: row.identity,
          profile: row.profile,
          participation: row.participation,
          preferences: row.preferences,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async findById(id: string): Promise<ApiResponse<Stakeholder>> {
    try {
      const query = 'SELECT * FROM stakeholders WHERE id = $1';
      const result = await this.pool.query(query, [id]);

      if (result.rows.length === 0) {
        return {
          success: false,
          error: 'Stakeholder not found'
        };
      }

      const row = result.rows[0];
      return {
        success: true,
        data: {
          id: row.id,
          identity: row.identity,
          profile: row.profile,
          participation: row.participation,
          preferences: row.preferences,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async findByWalletAddress(walletAddress: string): Promise<ApiResponse<Stakeholder>> {
    try {
      const query = 'SELECT * FROM stakeholders WHERE identity->>\'walletAddress\' = $1';
      const result = await this.pool.query(query, [walletAddress]);

      if (result.rows.length === 0) {
        return {
          success: false,
          error: 'Stakeholder not found'
        };
      }

      const row = result.rows[0];
      return {
        success: true,
        data: {
          id: row.id,
          identity: row.identity,
          profile: row.profile,
          participation: row.participation,
          preferences: row.preferences,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async findAll(limit: number = 50, offset: number = 0): Promise<ApiResponse<Stakeholder[]>> {
    try {
      const query = 'SELECT * FROM stakeholders ORDER BY created_at DESC LIMIT $1 OFFSET $2';
      const result = await this.pool.query(query, [limit, offset]);

      const stakeholders = result.rows.map(row => ({
        id: row.id,
        identity: row.identity,
        profile: row.profile,
        participation: row.participation,
        preferences: row.preferences,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      }));

      return {
        success: true,
        data: stakeholders
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async update(id: string, updates: Partial<Stakeholder>): Promise<ApiResponse<Stakeholder>> {
    try {
      const fields = [];
      const values = [];
      let paramCount = 1;

      if (updates.identity) {
        fields.push(`identity = $${paramCount++}`);
        values.push(JSON.stringify(updates.identity));
      }
      if (updates.profile) {
        fields.push(`profile = $${paramCount++}`);
        values.push(JSON.stringify(updates.profile));
      }
      if (updates.participation) {
        fields.push(`participation = $${paramCount++}`);
        values.push(JSON.stringify(updates.participation));
      }
      if (updates.preferences) {
        fields.push(`preferences = $${paramCount++}`);
        values.push(JSON.stringify(updates.preferences));
      }

      if (fields.length === 0) {
        return {
          success: false,
          error: 'No fields to update'
        };
      }

      fields.push(`updated_at = NOW()`);
      values.push(id);

      const query = `UPDATE stakeholders SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
      const result = await this.pool.query(query, values);

      if (result.rows.length === 0) {
        return {
          success: false,
          error: 'Stakeholder not found'
        };
      }

      const row = result.rows[0];
      return {
        success: true,
        data: {
          id: row.id,
          identity: row.identity,
          profile: row.profile,
          participation: row.participation,
          preferences: row.preferences,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async delete(id: string): Promise<ApiResponse<boolean>> {
    try {
      const query = 'DELETE FROM stakeholders WHERE id = $1';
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
}
