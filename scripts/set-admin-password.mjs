import { openMysqlCatalogueStore } from '../server/mysql-catalogue-store.mjs';

const { MYSQL_URL, ADMIN_USER, ADMIN_PASSWORD } = process.env;
if (!MYSQL_URL || !ADMIN_USER || !ADMIN_PASSWORD) {
  throw new Error('Set MYSQL_URL, ADMIN_USER and ADMIN_PASSWORD in the private environment.');
}
const store = await openMysqlCatalogueStore(MYSQL_URL, () => {
  throw new Error('Start the catalogue server once before adding or updating users.');
});
try {
  await store.setAdminPassword(ADMIN_USER, ADMIN_PASSWORD);
  console.log('Admin account saved.');
} finally {
  await store.close();
}
