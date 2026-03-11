const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");
const { generateStructuredUuid } = require("./id");

const RESERVED_COLUMNS = new Set(["uuid", "created_at", "updated_at"]);
const SUPPORTED_TYPES = new Set(["TEXT", "INTEGER", "REAL", "NUMERIC", "BLOB"]);

const databasePath = process.env.DB_PATH || "./data/customer.db";
const absolutePath = path.resolve(databasePath);

fs.mkdirSync(path.dirname(absolutePath), { recursive: true });

const db = new Database(absolutePath);
db.pragma("journal_mode = WAL");

function quoteIdentifier(identifier) {
  return `"${identifier.replace(/"/g, "\"\"")}"`;
}

function isValidColumnName(name) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(name);
}

function normalizeFieldType(fieldType) {
  const normalized = String(fieldType || "TEXT").toUpperCase();
  if (!SUPPORTED_TYPES.has(normalized)) {
    throw new Error("Unsupported field type.");
  }
  return normalized;
}

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      uuid TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function getColumns() {
  return db.prepare("PRAGMA table_info(customers);").all();
}

function getCustomColumns() {
  return getColumns().filter((column) => !RESERVED_COLUMNS.has(column.name));
}

function getAllRecords() {
  return db.prepare("SELECT * FROM customers ORDER BY created_at DESC;").all();
}

function getRecordByUuid(uuid) {
  return db.prepare("SELECT * FROM customers WHERE uuid = ?;").get(uuid);
}

function addField(fieldName, fieldType) {
  const trimmedName = String(fieldName || "").trim();
  if (!isValidColumnName(trimmedName)) {
    throw new Error("Field name must start with a letter and use only letters, numbers, and underscores.");
  }

  if (RESERVED_COLUMNS.has(trimmedName)) {
    throw new Error("That field name is reserved.");
  }

  const exists = getColumns().some((column) => column.name === trimmedName);
  if (exists) {
    throw new Error("A field with that name already exists.");
  }

  const normalizedType = normalizeFieldType(fieldType);
  db.exec(`ALTER TABLE customers ADD COLUMN ${quoteIdentifier(trimmedName)} ${normalizedType};`);
}

function renameField(oldName, newName) {
  const source = String(oldName || "").trim();
  const target = String(newName || "").trim();

  if (RESERVED_COLUMNS.has(source)) {
    throw new Error("Reserved fields cannot be renamed.");
  }

  if (!isValidColumnName(target)) {
    throw new Error("New field name must start with a letter and use only letters, numbers, and underscores.");
  }

  if (RESERVED_COLUMNS.has(target)) {
    throw new Error("That target field name is reserved.");
  }

  const columns = getColumns();
  const sourceExists = columns.some((column) => column.name === source);
  if (!sourceExists) {
    throw new Error("Source field does not exist.");
  }

  const targetExists = columns.some((column) => column.name === target);
  if (targetExists) {
    throw new Error("A field with the target name already exists.");
  }

  db.exec(`ALTER TABLE customers RENAME COLUMN ${quoteIdentifier(source)} TO ${quoteIdentifier(target)};`);
}

function createRecord(payload) {
  const customColumns = getCustomColumns();
  const timestamp = new Date().toISOString();
  const uuid = generateStructuredUuid();

  const columns = ["uuid", "created_at", "updated_at", ...customColumns.map((column) => column.name)];
  const values = [
    uuid,
    timestamp,
    timestamp,
    ...customColumns.map((column) => {
      const value = payload[column.name];
      return value === undefined || value === "" ? null : value;
    }),
  ];

  const placeholders = columns.map(() => "?").join(", ");
  const fieldList = columns.map((column) => quoteIdentifier(column)).join(", ");
  const statement = db.prepare(`INSERT INTO customers (${fieldList}) VALUES (${placeholders});`);
  statement.run(values);

  return uuid;
}

function updateRecord(uuid, payload) {
  const customColumns = getCustomColumns();
  const timestamp = new Date().toISOString();

  const assignments = customColumns.map((column) => `${quoteIdentifier(column.name)} = ?`);
  assignments.push(`${quoteIdentifier("updated_at")} = ?`);

  const values = customColumns.map((column) => {
    const value = payload[column.name];
    return value === undefined || value === "" ? null : value;
  });
  values.push(timestamp, uuid);

  const statement = db.prepare(`UPDATE customers SET ${assignments.join(", ")} WHERE uuid = ?;`);
  return statement.run(values);
}

function deleteRecord(uuid) {
  return db.prepare("DELETE FROM customers WHERE uuid = ?;").run(uuid);
}

module.exports = {
  addField,
  createRecord,
  deleteRecord,
  getAllRecords,
  getColumns,
  getCustomColumns,
  getRecordByUuid,
  initializeDatabase,
  renameField,
  updateRecord,
};
