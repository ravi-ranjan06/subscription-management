import pool from '../config/database.js';
import { User, CreateUserInput, UpdateUserInput } from '../types/index.js';

export class UserModel {
  static async create(input: CreateUserInput): Promise<User> {
    const result = await pool.query<User>(
      'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
      [input.email, input.name]
    );
    return result.rows[0];
  }

  static async findById(id: string): Promise<User | undefined> {
    const result = await pool.query<User>(
      'SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL',
      [id]
    );
    return result.rows[0];
  }

  static async findByEmail(email: string): Promise<User | undefined> {
    const result = await pool.query<User>(
      'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL',
      [email]
    );
    return result.rows[0];
  }

  static async update(id: string, input: UpdateUserInput): Promise<User | undefined> {
    const updates: string[] = [];
    const values: (string | number)[] = [];
    let paramCount = 1;

    if (input.email !== undefined) {
      updates.push(`email = $${paramCount++}`);
      values.push(input.email);
    }
    if (input.name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(input.name);
    }

    if (updates.length === 0) {
      return await this.findById(id);
    }

    values.push(id);
    const result = await pool.query<User>(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async delete(id: string): Promise<User | undefined> {
    const result = await pool.query<User>(
      'UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }
}
