/**
 * EduGame MN — Суурь тохиргооны скрипт
 *
 * Ашиглах заавар:
 * 1. Supabase Dashboard-д нэвтрэх: https://supabase.com/dashboard
 * 2. Проектээ сонгох
 * 3. SQL Editor хэсэг рүү орох
 * 4. supabase/migrations/001_initial_schema.sql файлыг хуулах
 * 5. Run товчийг дарах
 * 6. supabase/migrations/002_user_triggers.sql файлыг хуулах
 * 7. Run товчийг дарах
 * 8. supabase/migrations/003_storage.sql файлыг хуулах
 * 9. Run товчийг дарах
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Алдаа: .env.local файлд NEXT_PUBLIC_SUPABASE_URL болон SUPABASE_SERVICE_ROLE_KEY оруулна уу.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function checkTablesExist() {
  try {
    const { data, error } = await supabase.from('users').select('count', { count: 'exact', head: true });
    if (!error) return true;
    return false;
  } catch {
    return false;
  }
}

async function runMigrate() {
  console.log('=== EduGame MN — Database Setup ===\n');

  const exists = await checkTablesExist();
  if (exists) {
    console.log('✅ Хүснэгтүүд аль хэдийн үүссэн байна.');
    console.log('Хэрэв шинэчлэх шаардлагатай бол Supabase Dashboard SQL Editor ашиглана уу.');
    return;
  }

  console.log('❌ Хүснэгтүүд олдсонгүй.');
  console.log('\n📋 Дараах SQL файлуудыг Supabase Dashboard-н SQL Editor-ээр run хийнэ үү:');
  console.log('   1. supabase/migrations/001_initial_schema.sql');
  console.log('   2. supabase/migrations/002_user_triggers.sql');
  console.log('   3. supabase/migrations/003_storage.sql');
  console.log('\n🔗 Supabase Dashboard: https://supabase.com/dashboard');
  console.log(`📁 Проектын ref: ${new URL(SUPABASE_URL).hostname.split('.')[0]}`);

  console.log('\n⚙️ Эсвэл script-ийг шууд run хийх:');
  console.log('   npx supabase db push');
}

runMigrate().catch(console.error);
