require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

console.log('Testing Supabase connection...');
console.log('URL:', process.env.SUPABASE_URL?.substring(0, 30) + '...');
console.log('Key:', process.env.SUPABASE_KEY?.substring(0, 10) + '...');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Test connection
async function testConnection() {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      console.log('✅ Supabase client created (auth test failed as expected for no token)');
    } else {
      console.log('✅ Supabase connection successful!');
    }
    
    // Test database connection
    const { data: tables, error: dbError } = await supabase
      .from('tracks')
      .select('*')
      .limit(1);
    
    if (dbError && dbError.code === '42P01') {
      console.log('⚠️  Tables not created yet (expected)');
    } else if (dbError) {
      console.log('❌ Database error:', dbError.message);
    } else {
      console.log('✅ Database connection successful!');
    }
    
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
  }
}

testConnection();
