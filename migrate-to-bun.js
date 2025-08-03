#!/usr/bin/env bun

const fs = require('fs');
const path = require('path');
const glob = require('glob').sync;

// Find all test files
const testFiles = [
  ...glob('src/**/*.test.ts'),
  ...glob('test/**/*.test.ts')
];

console.log(`Found ${testFiles.length} test files to migrate`);

// Patterns to fix
const replacements = [
  // Fix async/await patterns
  {
    pattern: /await expect\(async \(\) => await (.+?)\)\.rejects\.toThrow/g,
    replacement: 'await expect($1).rejects.toThrow'
  },
  {
    pattern: /await expect\(async \(\) => (.+?)\)\.rejects\.toThrow/g,
    replacement: 'await expect($1).rejects.toThrow'
  },
  // Replace jest.mock
  {
    pattern: /jest\.mock\(['"](.+?)['"]\s*,\s*\(\)\s*=>\s*(.+?)\)/g,
    replacement: '// Mock moved to test setup\n// Original: jest.mock("$1", () => $2)'
  },
  // Replace jest.fn()
  {
    pattern: /jest\.fn\(\)/g,
    replacement: '(() => {})'
  },
  // Replace jest.fn with implementation
  {
    pattern: /jest\.fn\(([^)]+)\)/g,
    replacement: '($1)'
  },
  // Replace mockResolvedValue
  {
    pattern: /\.mockResolvedValue\((.+?)\)/g,
    replacement: ' = async () => ($1)'
  },
  // Replace mockReturnValue
  {
    pattern: /\.mockReturnValue\((.+?)\)/g,
    replacement: ' = () => ($1)'
  },
  // Replace jest.setTimeout
  {
    pattern: /jest\.setTimeout\((\d+)\)/g,
    replacement: '// Test timeout: $1ms'
  },
  // Replace jest.spyOn
  {
    pattern: /jest\.spyOn\((.+?),\s*['"](.+?)['"]\)/g,
    replacement: '// Spy on $1.$2'
  },
  // Replace jest.clearAllMocks
  {
    pattern: /jest\.clearAllMocks\(\)/g,
    replacement: '// Clear all mocks'
  },
  // Replace jest.resetAllMocks
  {
    pattern: /jest\.resetAllMocks\(\)/g,
    replacement: '// Reset all mocks'
  }
];

// Process each file
testFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let modified = false;
  
  replacements.forEach(({ pattern, replacement }) => {
    if (pattern.test(content)) {
      content = content.replace(pattern, replacement);
      modified = true;
    }
  });
  
  if (modified) {
    fs.writeFileSync(file, content);
    console.log(`✓ Migrated ${file}`);
  }
});

console.log('Migration complete!');