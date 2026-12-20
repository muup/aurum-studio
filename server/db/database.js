import pg from 'pg'
import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

const { Pool } = pg

// Connection pool — works with Supabase transaction pooler URL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
})

pool.on('error', (err) => {
  console.error('Unexpected DB pool error:', err)
})

/**
 * Convert sql.js-style ? placeholders to PostgreSQL $1, $2... style.
 * This lets all existing route files continue to work with zero changes.
 */
function toPostgresParams(sql) {
  let i = 0
  return sql.replace(/\?/g, () => `$${++i}`)
}

/**
 * Run a SELECT query — returns array of row objects.
 */
export async function queryAll(sql, params = []) {
  const { rows } = await pool.query(toPostgresParams(sql), params)
  return rows
}

/**
 * Run a SELECT query — returns first row or null.
 */
export async function queryOne(sql, params = []) {
  const { rows } = await pool.query(toPostgresParams(sql), params)
  return rows[0] || null
}

/**
 * Run an INSERT / UPDATE / DELETE.
 * For INSERTs, appends RETURNING id automatically to get the new row ID.
 * Returns the inserted row's id (for INSERT) or affected row count.
 */
export async function runSql(sql, params = []) {
  const normalizedSql = sql.trim().toUpperCase()
  
  if (normalizedSql.startsWith('INSERT')) {
    // Add RETURNING id if not already present
    const sqlWithReturn = sql.trim().replace(/;?\s*$/, '') + ' RETURNING id'
    const { rows } = await pool.query(toPostgresParams(sqlWithReturn), params)
    return rows[0]?.id
  }
  
  const { rowCount } = await pool.query(toPostgresParams(sql), params)
  return rowCount
}

/**
 * Test DB connection — called on server startup.
 */
export async function getDb() {
  const client = await pool.connect()
  try {
    await client.query('SELECT 1')
    console.log('✅ Supabase PostgreSQL connected')
  } finally {
    client.release()
  }
  return pool
}

export default pool
