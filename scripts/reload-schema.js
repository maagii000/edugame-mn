const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    envVars[match[1]] = match[2].replace(/^["']|["']$/g, '').trim();
  }
});

const PROJECT_REF = 'ikhiwhhxtsnxwowfmuvr';
const SERVICE_KEY = envVars.SUPABASE_SERVICE_ROLE_KEY;

async function tryConnect(name, config) {
  const client = new Client({ ...config, connectionTimeoutMillis: 8000, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    console.log(`✅ ${name}: Connected!`);
    await client.query("NOTIFY pgrst, 'reload schema'");
    console.log('✅ Schema reload NOTIFY sent!');
    await client.query("SELECT pg_notify('pgrst', 'reload schema')");
    console.log('✅ Schema reload via pg_notify sent!');
    await client.end();
    return true;
  } catch (err) {
    console.log(`❌ ${name}: ${err.message}`);
    await client.end().catch(() => {});
    return false;
  }
}

(async () => {
  console.log('=== PostgREST Schema Cache Reload (Final Attempt) ===\n');

  // Try pooler with project-ref as username and service_role key as password
  console.log('Trying pooler with project-ref user...');
  const r1 = await tryConnect('Pooler (ref+key)', {
    host: `aws-0-us-east-1.pooler.supabase.com`,
    port: 6543,
    user: `postgres.${PROJECT_REF}`,
    password: SERVICE_KEY,
    database: 'postgres',
  });

  if (r1) process.exit(0);

  console.log('Trying pooler with postgres user...');
  const r2 = await tryConnect('Pooler (postgres+key)', {
    host: `aws-0-us-east-1.pooler.supabase.com`,
    port: 6543,
    user: 'postgres',
    password: SERVICE_KEY,
    database: 'postgres',
  });

  if (r2) process.exit(0);

  console.log('Trying pooler with project-ref user (no SSL)...');
  const r3 = await tryConnect('Pooler (ref+key, no SSL)', {
    host: `aws-0-us-east-1.pooler.supabase.com`,
    port: 6543,
    user: `postgres.${PROJECT_REF}`,
    password: SERVICE_KEY,
    database: 'postgres',
    ssl: false,
  });

  if (r3) process.exit(0);

  console.log('\n❌ Бүх холболт амжилтгүй.');
  console.log('\n📋 ШИЙДЭЛ: Supabase Dashboard → SQL Editor → дараах командыг Run хийх:');
  console.log('\n   NOTIFY pgrst, \'reload schema\';\n');
})();
