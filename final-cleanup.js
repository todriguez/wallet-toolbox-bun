#!/usr/bin/env bun

const fs = require('fs');

function cleanupFile(file) {
  let content = fs.readFileSync(file, 'utf8');
  
  // Fix mock patterns
  content = content.replace(/underlying\.(\w+)\.mockResolvedValueOnce\(/g, 
    'underlying.$1 = async () => (');
  content = content.replace(/underlying\.(\w+)\.mockResolvedValue\(/g, 
    'underlying.$1 = async () => (');
    
  // Fix closing parentheses patterns
  content = content.replace(/\)\s*\n\s*expect\(result\)/g, ')\n      expect(result)');
  
  // Fix indentation issues
  const lines = content.split('\n');
  const fixed = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Fix orphaned closing parens
    if (trimmed === ')' && i + 1 < lines.length) {
      const nextLine = lines[i + 1].trim();
      if (nextLine.startsWith('expect(result)')) {
        fixed.push('        )');
        continue;
      }
    }
    
    fixed.push(line);
  }
  
  fs.writeFileSync(file, fixed.join('\n'));
}

// Process all test files
const testFiles = [
  'src/__tests/WalletPermissionsManager.checks.test.ts',
  'src/__tests/WalletPermissionsManager.callbacks.test.ts',
  'src/__tests/WalletPermissionsManager.encryption.test.ts',
  'src/__tests/WalletPermissionsManager.flows.test.ts',
  'src/__tests/WalletPermissionsManager.initialization.test.ts',
  'src/__tests/WalletPermissionsManager.proxying.test.ts',
  'src/__tests/WalletPermissionsManager.tokens.test.ts'
];

testFiles.forEach(file => {
  if (fs.existsSync(file)) {
    cleanupFile(file);
    console.log(`Cleaned up ${file}`);
  }
});

console.log('Cleanup complete!');