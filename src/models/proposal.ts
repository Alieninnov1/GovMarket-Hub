import { Pool } from 'pg';
import { Proposal, ApiResponse, PaginatedResponse } from '../types';
import { getPool } from './database';

export class ProposalModel {
  private pool: Pool;

  constructor() {
    this.pool = getPool();
  }

  async create(proposal: Omit<Proposal, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Proposal>> {
    try {
      const query = `
        INSERT INTO proposals (
          title, description, category, status, funding, author, supporters, 
          ai_analysis, tags, attachments, external_links, deadline
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id, title, description, category, status, funding, author, 
                  supporters, ai_analysis, tags, attachments, external_links, 
                  created_at, updated_at, deadline
      `;
      
      const values = [
        proposal.title,
        proposal.description,
        proposal.category,
        proposal.status,
        JSON.stringify(proposal.funding),
        JSON.stringify(proposal.author),
        JSON.stringify(proposal.supporters),
        JSON.stringify(proposal.aiAnalysis),
        proposal.tags,
        JSON.stringify(proposal.attachments),
        JSON.stringify(proposal.externalLinks),
        proposal.deadline
      ];

      const result = await this.pool.query(query, values);
      const row = result.rows[0];

      return {
        success: true,
        data: {
          id: row.id,
          title: row.title,
          description: row.description,
          category: row.category,
          status: row.status,
          funding: row.funding,
          author: row.author,
          supporters: row.supporters,
          aiAnalysis: row.ai_analysis,
          tags: row.tags,
          attachments: row.attachments,
          externalLinks: row.external_links,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          deadline: row.deadline
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async findById(id: string): Promise<ApiResponse<Proposal>> {
    try {
      const query = 'SELECT * FROM proposals WHERE id = $1';
      const result = await this.pool.query(query, [id]);

      if (result.rows.length === 0) {
        return {
          success: false,
          error: 'Proposal not found'
        };
      }

      const row = result.rows[0];
      return {
        success: true,
        data: this.mapRowToProposal(row)
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async findAll(filters: {
    category?: string;
    status?: string;
    authorId?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<ApiResponse<PaginatedResponse<Proposal>>> {
    try {
      const { category, status, authorId, limit = 50, offset = 0 } = filters;
      
      let whereClause = '';
      const values = [];
      let paramCount = 1;

      if (category) {
        whereClause += ` AND category = $${paramCount++}`;
        values.push(category);
      }
      if (status) {
        whereClause += ` AND status = $${paramCount++}`;
        values.push(status);
      }
      if (authorId) {
        whereClause += ` AND author->>'stakeholderId' = $${paramCount++}`;
        values.push(authorId);
      }

      const countQuery = `SELECT COUNT(*) FROM proposals WHERE 1=1 ${whereClause}`;
      const countResult = await this.pool.query(countQuery, values);
      const total = parseInt(countResult.rows[0].count);

      const dataQuery = `
        SELECT * FROM proposals 
        WHERE 1=1 ${whereClause}
        ORDER BY created_at DESC 
        LIMIT $${paramCount++} OFFSET $${paramCount++}
      `;
      values.push(limit, offset);

      const result = await this.pool.query(dataQuery, values);
      const proposals = result.rows.map(row => this.mapRowToProposal(row));

      return {
        success: true,
        data: {
          data: proposals,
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

  async update(id: string, updates: Partial<Proposal>): Promise<ApiResponse<Proposal>> {
    try {
      const fields = [];
      const values = [];
      let paramCount = 1;

      if (updates.title) {
        fields.push(`title = $${paramCount++}`);
        values.push(updates.title);
      }
      if (updates.description) {
        fields.push(`description = $${paramCount++}`);
        values.push(updates.description);
      }
      if (updates.category) {
        fields.push(`category = $${paramCount++}`);
        values.push(updates.category);
      }
      if (updates.status) {
        fields.push(`status = $${paramCount++}`);
        values.push(updates.status);
      }
      if (updates.funding) {
        fields.push(`funding = $${paramCount++}`);
        values.push(JSON.stringify(updates.funding));
      }
      if (updates.author) {
        fields.push(`author = $${paramCount++}`);
        values.push(JSON.stringify(updates.author));
      }
      if (updates.supporters) {
        fields.push(`supporters = $${paramCount++}`);
        values.push(JSON.stringify(updates.supporters));
      }
      if (updates.aiAnalysis) {
        fields.push(`ai_analysis = $${paramCount++}`);
        values.push(JSON.stringify(updates.aiAnalysis));
      }
      if (updates.tags) {
        fields.push(`tags = $${paramCount++}`);
        values.push(updates.tags);
      }
      if (updates.attachments) {
        fields.push(`attachments = $${paramCount++}`);
        values.push(JSON.stringify(updates.attachments));
      }
      if (updates.externalLinks) {
        fields.push(`external_links = $${paramCount++}`);
        values.push(JSON.stringify(updates.externalLinks));
      }
      if (updates.deadline) {
        fields.push(`deadline = $${paramCount++}`);
        values.push(updates.deadline);
      }

      if (fields.length === 0) {
        return {
          success: false,
          error: 'No fields to update'
        };
      }

      fields.push(`updated_at = NOW()`);
      values.push(id);

      const query = `UPDATE proposals SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
      const result = await this.pool.query(query, values);

      if (result.rows.length === 0) {
        return {
          success: false,
          error: 'Proposal not found'
        };
      }

      return {
        success: true,
        data: this.mapRowToProposal(result.rows[0])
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
      const query = 'DELETE FROM proposals WHERE id = $1';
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

  async addSupporter(proposalId: string, supporter: {
    stakeholderId: string;
    voteWeight: number;
    contribution: number;
    confidence: number;
  }): Promise<ApiResponse<Proposal>> {
    try {
      // Get current proposal
      const proposalResult = await this.findById(proposalId);
      if (!proposalResult.success || !proposalResult.data) {
        return proposalResult;
      }

      const proposal = proposalResult.data;
      const supporters = [...proposal.supporters, supporter];

      return await this.update(proposalId, { supporters });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private mapRowToProposal(row: any): Proposal {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      status: row.status,
      funding: row.funding,
      author: row.author,
      supporters: row.supporters,
      aiAnalysis: row.ai_analysis,
      tags: row.tags,
      attachments: row.attachments,
      externalLinks: row.external_links,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deadline: row.deadline
    };
  }
}
