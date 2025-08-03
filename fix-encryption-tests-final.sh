#!/bin/bash

echo "Fixing final encryption test issues..."

# Fix the encryption test file
cat > /tmp/fix-encryption-final.js << 'EOF'
const fs = require('fs');

const file = '/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.encryption.test.ts';
let content = fs.readFileSync(file, 'utf8');

// Ensure createMockFunction is imported
if (!content.includes('createMockFunction')) {
  content = content.replace(
    "import { mockUnderlyingWallet, MockedBSV_SDK, MockTransaction } from './WalletPermissionsManager.fixtures.bun'",
    "import { mockUnderlyingWallet, MockedBSV_SDK, MockTransaction, createMockFunction } from './WalletPermissionsManager.fixtures.bun'"
  );
}

// Fix the decrypt mock to be async
content = content.replace(
  /underlying\.decrypt = createMockFunction\(\(\) => \{[\s\S]*?throw new Error\('Decryption error'\)[\s\S]*?\}\)/g,
  `underlying.decrypt = createMockFunction(async () => {
        throw new Error('Decryption error')
      })`
);

// Fix the decrypt assignments that should preserve the function nature
content = content.replace(
  /underlying\.decrypt = x => x/g,
  'underlying.decrypt = createMockFunction(async (x) => x)'
);

fs.writeFileSync(file, content);
console.log('Fixed encryption tests');
EOF

node /tmp/fix-encryption-final.js

echo "Running encryption tests to verify fix..."
cd /Users/toddprice/projects/semantos/wallet-toolbox && bun test WalletPermissionsManager.encryption

echo "Fix completed!"