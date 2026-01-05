console.log('Testing basic Node.js...');
console.log('Current directory:', process.cwd());

// Test if we can require basic modules
try {
  const path = require('path');
  console.log('✅ Path module loaded');
  
  const fs = require('fs');
  console.log('✅ FS module loaded');
  
  console.log('\n✅ All basic tests passed!');
} catch (error) {
  console.error('❌ Error:', error.message);
}
