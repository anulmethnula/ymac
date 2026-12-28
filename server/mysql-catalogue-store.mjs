import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';

async function readCatalogue(connection) {
  const [rows] = await connection.query(`
    SELECT 'category' AS entry_type, sort_order, name AS entry_value FROM ymac_categories
    UNION ALL
    SELECT 'product', sort_order, CAST(details AS CHAR CHARACTER SET utf8mb4) FROM ymac_products
    ORDER BY sort_order
  `);
  const catalogue = { categories: [], products: [] };
  for (const row of rows) {
    if (row.entry_type === 'category') catalogue.categories.push(row.entry_value);
    else catalogue.products.push(JSON.parse(row.entry_value));
  }
  return catalogue;
}

async function insertRows(connection, table, columns, rows) {
  for (let index = 0; index < rows.length; index += 100) {
    const batch = rows.slice(index, index + 100);
    const placeholders = '(' + columns.map(() => '?').join(', ') + ')';
    await connection.execute(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${batch.map(() => placeholders).join(', ')}`,
      batch.flat(),
    );
  }
}

async function replaceCatalogue(connection, catalogue) {
  await connection.query('DELETE FROM ymac_products');
  await connection.query('DELETE FROM ymac_categories');
  await insertRows(connection, 'ymac_categories', ['name', 'sort_order'],
    catalogue.categories.map((name, index) => [name, index]));
  await insertRows(connection, 'ymac_products', ['id', 'category', 'sort_order', 'details'],
    catalogue.products.map((product, index) => [product.id, product.category, index, JSON.stringify(product)]));
}

export async function openMysqlCatalogueStore(url, getSeed) {
  if (new URL(url).protocol !== 'mysql:') throw new Error('MYSQL_URL must use mysql://.');
  const caFile = process.env.MYSQL_SSL_CA_FILE;
  const ssl = caFile || process.env.MYSQL_SSL === 'required'
    ? { rejectUnauthorized: true, ...(caFile && { ca: readFileSync(caFile, 'utf8') }) }
    : undefined;
  const pool = mysql.createPool({ uri: url, connectionLimit: 5, queueLimit: 20, ssl });

  async function lockedTransaction(work) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [[state]] = await connection.query('SELECT initialized FROM ymac_catalogue_state WHERE id = 1 FOR UPDATE');
      const result = await work(connection, state);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ymac_catalogue_state (
        id TINYINT PRIMARY KEY, initialized BOOLEAN NOT NULL DEFAULT FALSE
      ) ENGINE=InnoDB
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ymac_categories (
        name VARCHAR(40) PRIMARY KEY, sort_order INT NOT NULL UNIQUE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ymac_products (
        id VARCHAR(80) PRIMARY KEY, category VARCHAR(40) NOT NULL,
        sort_order INT NOT NULL UNIQUE, details JSON NOT NULL,
        FOREIGN KEY (category) REFERENCES ymac_categories(name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin
    `);
    await pool.query('INSERT IGNORE INTO ymac_catalogue_state (id, initialized) VALUES (1, FALSE)');
    await lockedTransaction(async (connection, state) => {
      if (state.initialized) return;
      await replaceCatalogue(connection, getSeed());
      await connection.query('UPDATE ymac_catalogue_state SET initialized = TRUE WHERE id = 1');
    });
  } catch (error) {
    await pool.end();
    throw error;
  }

  return {
    load: () => readCatalogue(pool),
    change: update => lockedTransaction(async connection => {
      const catalogue = await readCatalogue(connection);
      update(catalogue);
      await replaceCatalogue(connection, catalogue);
      return catalogue;
    }),
  };
}
