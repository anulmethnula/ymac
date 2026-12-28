# MySQL hosting

The same admin page can use MySQL for its products and categories. Local preview
continues to use SQLite unless a MySQL connection URL is configured.

## Connect a hosting database

1. In the hosting control panel, create a MySQL 8 database and an application
   user scoped to that database. The app creates its tables on first start
   and needs CREATE, SELECT, INSERT, UPDATE and DELETE privileges there.
2. Set `MYSQL_URL` in the Node service's private environment. A connection URL
   has the form `mysql://APP_USER:APP_PASSWORD@DB_HOST:3306/DB_NAME`.
   URL-encode special characters in the username or password.
3. When connecting over a network, use the provider's TLS configuration.
   Set `MYSQL_SSL=required` to enable verified TLS. If the provider issues
   a custom CA, set `MYSQL_SSL_CA_FILE` to its PEM file on the server.
4. Set the existing admin credentials and `CATALOGUE_DATA_DIR`. Run
   `npm ci`, `npm run build`, and `npm start` from the project root.

The app creates `ymac_products`, `ymac_categories` and
`ymac_users`. A connection failure prevents startup so the service
cannot accidentally write to SQLite when MySQL is configured.

The first MySQL startup creates the initial staff account from
`ADMIN_USER` and `ADMIN_PASSWORD` if the users table is empty. It stores a
salted password hash. To add a staff account or reset an existing account,
provide its `ADMIN_USER` and new `ADMIN_PASSWORD` in the private environment
alongside `MYSQL_URL` and run `node scripts/set-admin-password.mjs`. Restart
the admin service after a recovery reset to invalidate existing sessions.
Signed-in staff can use **Change password** in the admin header and supply
their current password.

## Carry across local catalogue changes

Before the first MySQL startup, stop edits on the old instance and copy its
`catalogue.sqlite` and `uploads` directory to the new server's
`CATALOGUE_DATA_DIR`. Copy SQLite while the old process is stopped or use its
backup tooling. The first MySQL startup seeds the database from that SQLite
file, otherwise from a legacy `catalogue.json` if present, otherwise from
the bundled catalogue. After this first import, MySQL is authoritative.

Back up both MySQL and the persistent `uploads` directory. Uploaded photo
files live in that directory; their references are stored in MySQL.
