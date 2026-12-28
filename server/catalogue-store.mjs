import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openCatalogueStore(dataDir, seed) {
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(resolve(dataDir, 'catalogue.sqlite'));
  database.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

  function transaction(work) {
    database.exec('BEGIN IMMEDIATE');
    try {
      work();
      database.exec('COMMIT');
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }

  function replace({ products, categories }) {
    const addCategory = database.prepare('INSERT INTO categories (name, position) VALUES (?, ?)');
    const addProduct = database.prepare('INSERT INTO products (id, category, position, details) VALUES (?, ?, ?, ?)');
    database.exec('DELETE FROM products; DELETE FROM categories;');
    categories.forEach((name, index) => addCategory.run(name, index));
    products.forEach((product, index) => {
      addProduct.run(product.id, product.category, index, JSON.stringify(product));
    });
  }

  try {
    transaction(() => {
      const { user_version: version } = database.prepare('PRAGMA user_version').get();
      if (version === 1) return;
      if (version !== 0) throw new Error(`Unsupported catalogue database version: ${version}`);
      database.exec(`
        CREATE TABLE categories (
          name TEXT PRIMARY KEY NOT NULL,
          position INTEGER NOT NULL UNIQUE
        );
        CREATE TABLE products (
          id TEXT PRIMARY KEY NOT NULL,
          category TEXT NOT NULL REFERENCES categories(name),
          position INTEGER NOT NULL UNIQUE,
          details TEXT NOT NULL CHECK (json_valid(details))
        );
      `);
      const legacy = resolve(dataDir, 'catalogue.json');
      replace(existsSync(legacy) ? JSON.parse(readFileSync(legacy, 'utf8')) : seed);
      database.exec('PRAGMA user_version = 1');
    });
  } catch (error) {
    database.close();
    throw error;
  }

  const listCategories = database.prepare('SELECT name FROM categories ORDER BY position');
  const listProducts = database.prepare('SELECT details FROM products ORDER BY position');
  const load = () => ({
    categories: listCategories.all().map(row => row.name),
    products: listProducts.all().map(row => JSON.parse(row.details)),
  });
  return {
    load,
    change: update => {
      let catalogue;
      transaction(() => {
        catalogue = load();
        update(catalogue);
        replace(catalogue);
      });
      return catalogue;
    },
    close: () => database.close(),
  };
}
