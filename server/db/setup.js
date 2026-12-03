// Recreates the tables and loads the sample data. Run with: npm run db:setup
const fs = require('fs');
const path = require('path');
const pool = require('../src/config/db');

const DROP = 'DROP TABLE IF EXISTS appointments, patients, doctors, specialties, departments CASCADE;';

async function setup() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const sampleData = fs.readFileSync(path.join(__dirname, 'sample-data.sql'), 'utf8');
  await pool.query(DROP);
  await pool.query(schema);
  await pool.query(sampleData);
  console.log('Database ready.');
  await pool.end();
}

setup().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
