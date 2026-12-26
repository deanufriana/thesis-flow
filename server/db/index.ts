import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema'

const { Pool } = pg

let _pool: pg.Pool | null = null
let _db: ReturnType<typeof drizzle<typeof schema>> | null = null

export function getPool() {
  if (!_pool) {
    const connectionString =
      process.env.DATABASE_URL || 'postgresql://thesisflow:thesisflow@localhost:5432/thesisflow'
    _pool = new Pool({
      connectionString,
      max: 10,
    })
  }
  return _pool
}

export function useDb() {
  if (!_db) {
    _db = drizzle(getPool(), { schema })
  }
  return _db
}

export type Database = ReturnType<typeof useDb>
export { schema }
