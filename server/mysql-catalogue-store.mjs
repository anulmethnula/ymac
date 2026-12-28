import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { checkPassword, hashPassword } from './admin-password.mjs';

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

export async function openMysqlCatalogueStore(url, getSeed, initialAdmin) {
  if (new URL(url).protocol !== 'mysql:') throw new Error('MYSQL_URL must use mysql://.');
  const caFile = process.env.MYSQL_SSL_CA_FILE;
  const ssl = caFile || process.env.MYSQL_SSL === 'required'
    ? { rejectUnauthorized: true, ...(caFile && { ca: readFileSync(caFile, 'utf8') }) }
    : undefined;
  const pool = mysql.createPool({ uri: url, connectionLimit: 5, queueLimit: 20, ssl });

  async function lockedTransaction(work) {
    const connection = await pool.getConnection();
    let acquired = false;
    try {
      const [[lock]] = await connection.query("SELECT GET_LOCK(CONCAT('ymac:', LEFT(SHA2(DATABASE(), 256), 40)), 5) AS acquired");
      if (lock.acquired !== 1) throw new Error('Could not lock the Y-MAC catalogue.');
      acquired = true;
      await connection.beginTransaction();
      try {
        const result = await work(connection);
        await connection.commit();
        return result;
      } catch (error) {
        await connection.rollback();
        throw error;
      }
    } finally {
      try {
        if (acquired) await connection.query("SELECT RELEASE_LOCK(CONCAT('ymac:', LEFT(SHA2(DATABASE(), 256), 40)))");
        connection.release();
      } catch {
        connection.destroy();
      }
    }
  }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ymac_users (
        username VARCHAR(80) PRIMARY KEY, password_hash VARCHAR(200) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin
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
    await lockedTransaction(async connection => {
      const [categories] = await connection.query('SELECT 1 FROM ymac_categories LIMIT 1');
      if (!categories.length) await replaceCatalogue(connection, getSeed());
      const [users] = await connection.query('SELECT 1 FROM ymac_users LIMIT 1');
      if (!users.length && initialAdmin?.password) {
        await connection.execute('INSERT INTO ymac_users (username, password_hash) VALUES (?, ?)',
          [initialAdmin.username, await hashPassword(initialAdmin.password)]);
      }
    });
  } catch (error) {
    await pool.end();
    throw error;
  }

  return {
    async authenticate(username, password) {
      if (typeof username !== 'string' || typeof password !== 'string' || username.length > 80 || !password.length) return false;
      const [[user]] = await pool.execute('SELECT password_hash FROM ymac_users WHERE username = ?', [username]);
      return checkPassword(password, user?.password_hash);
    },
    async setAdminPassword(username, password) {
      if (!username?.trim() || username.length > 80 || typeof password !== 'string' || !password.length) {
        throw new Error('Enter a username up to 80 characters and a password.');
      }
      const hash = await hashPassword(password);
      await pool.execute(
        'INSERT INTO ymac_users (username, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = ?',
        [username.trim(), hash, hash],
      );
    },
    async changePassword(username, currentPassword, newPassword) {
      if (typeof currentPassword !== 'string' ||
          typeof newPassword !== 'string' || !newPassword.length) return false;
      const [[user]] = await pool.execute('SELECT password_hash FROM ymac_users WHERE username = ?', [username]);
      if (!await checkPassword(currentPassword, user?.password_hash)) return false;
      const updated = await hashPassword(newPassword);
      const [result] = await pool.execute(
        'UPDATE ymac_users SET password_hash = ? WHERE username = ? AND password_hash = ?',
        [updated, username, user.password_hash],
      );
      return result.affectedRows === 1;
    },
    close: () => pool.end(),
    load: () => readCatalogue(pool),
    change: update => lockedTransaction(async connection => {
      const catalogue = await readCatalogue(connection);
      update(catalogue);
      await replaceCatalogue(connection, catalogue);
      return catalogue;
    }),
  };
}
