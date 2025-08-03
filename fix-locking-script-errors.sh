#!/bin/bash

echo "Fixing lockingScript validation errors..."

# Fix all instances of odd-length lockingScript values
cat > /tmp/fix-locking-scripts.js << 'EOF'
const fs = require('fs');
const glob = require('glob');

// Find all test files that might have lockingScript issues
const files = glob.sync('/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.*.ts');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let modified = false;

  // Fix odd-length hex strings in lockingScript fields
  const replacements = [
    // Single character hex strings
    { old: "lockingScript: '0'", new: "lockingScript: '00'" },
    { old: "lockingScript: '1'", new: "lockingScript: '01'" },
    { old: "lockingScript: '5'", new: "lockingScript: '05'" },
    
    // Odd-length hex strings
    { old: "lockingScript: 'abc123'", new: "lockingScript: 'abc1230'" },
    { old: "lockingScript: '00abcd'", new: "lockingScript: '00abcd'" }, // already even
    { old: "lockingScript: '1234'", new: "lockingScript: '1234'" }, // already even
    { old: "lockingScript: '561234'", new: "lockingScript: '561234'" }, // already even
    { old: "lockingScript: 'ABCD'", new: "lockingScript: 'ABCD'" }, // already even
    { old: "lockingScript: 'deadbeef'", new: "lockingScript: 'deadbeef'" }, // already even
    { old: "lockingScript: 'mockScript'", new: "lockingScript: '6d6f636b536372697074'" }, // 'mockScript' in hex
    { old: "lockingScript: 'mocked_lock_'", new: "lockingScript: '6d6f636b65645f6c6f636b5f'" }, // even length hex
    
    // Other patterns
    { old: /lockingScript: '([0-9a-fA-F])'(?=[,\s\}])/g, new: "lockingScript: '0$1'" },
    { old: /lockingScript: '([0-9a-fA-F]{3})'(?=[,\s\}])/g, new: "lockingScript: '$10'" },
    { old: /lockingScript: '([0-9a-fA-F]{5})'(?=[,\s\}])/g, new: "lockingScript: '$10'" },
    { old: /lockingScript: '([0-9a-fA-F]{7})'(?=[,\s\}])/g, new: "lockingScript: '$10'" },
    { old: /lockingScript: '([0-9a-fA-F]{9})'(?=[,\s\}])/g, new: "lockingScript: '$10'" },
    { old: /lockingScript: '([0-9a-fA-F]{11})'(?=[,\s\}])/g, new: "lockingScript: '$10'" },
    { old: /lockingScript: '([0-9a-fA-F]{13})'(?=[,\s\}])/g, new: "lockingScript: '$10'" }
  ];

  replacements.forEach(r => {
    if (typeof r.old === 'string') {
      if (content.includes(r.old) && r.old !== r.new) {
        content = content.replace(new RegExp(r.old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), r.new);
        modified = true;
      }
    } else if (r.old instanceof RegExp) {
      const before = content;
      content = content.replace(r.old, r.new);
      if (before !== content) modified = true;
    }
  });

  if (modified) {
    fs.writeFileSync(file, content);
    console.log('Fixed lockingScript values in', file);
  }
});

// Also fix the specific instances in the test files
const specificFixes = [
  {
    file: '/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.tokens.test.ts',
    replacements: [
      { old: "lockingScript: 'mockScript'", new: "lockingScript: '6d6f636b536372697074'" }
    ]
  },
  {
    file: '/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.flows.test.ts',
    replacements: [
      { old: "lockingScript: '0'", new: "lockingScript: '00'" }
    ]
  },
  {
    file: '/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.proxying.test.ts',
    replacements: [
      { old: "lockingScript: 'abc123'", new: "lockingScript: 'abc1230'" },
      { old: "lockingScript: '1234'", new: "lockingScript: '1234'" }
    ]
  }
];

specificFixes.forEach(({file, replacements}) => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    let modified = false;
    
    replacements.forEach(r => {
      if (content.includes(r.old) && r.old !== r.new) {
        content = content.replace(new RegExp(r.old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), r.new);
        modified = true;
      }
    });
    
    if (modified) {
      fs.writeFileSync(file, content);
      console.log('Applied specific fixes to', file);
    }
  }
});

console.log('Lockscript fixes completed');
EOF

# Install glob if needed
cd /Users/toddprice/projects/semantos/wallet-toolbox
npm install glob --no-save 2>/dev/null || true

# Run the fix script
node /tmp/fix-locking-scripts.js

echo "Running tests to check progress..."
bun test WalletPermissionsManager

echo "Fix completed!"