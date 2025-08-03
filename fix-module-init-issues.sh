#!/bin/bash

echo "Fixing module initialization issues..."

# Fix WalletPermissionsManager.encryption.test.ts
cat > /tmp/fix-encryption-test.js << 'EOF'
const fs = require('fs');

const file = process.argv[2];
let content = fs.readFileSync(file, 'utf8');

// Remove jest import and fix mock.module
content = content.replace(
  "import { jest } from '@jest/globals'\nimport { Utils } from '@bsv/sdk'\n\nmock.module('@bsv/sdk', () => MockedBSV_SDK)",
  "// Mock @bsv/sdk before any imports that might use it\nmock.module('@bsv/sdk', () => ({\n  ...MockedBSV_SDK\n}))\n\nimport { Utils } from '@bsv/sdk'"
);

fs.writeFileSync(file, content);
console.log('Fixed', file);
EOF

node /tmp/fix-encryption-test.js "/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.encryption.test.ts"

# Fix WalletPermissionsManager.tokens.test.ts
cat > /tmp/fix-tokens-test.js << 'EOF'
const fs = require('fs');

const file = process.argv[2];
let content = fs.readFileSync(file, 'utf8');

// Fix mock.module to use a spread to avoid circular reference
content = content.replace(
  "// Re-mock @bsv/sdk with our fixture classes (MockTransaction, MockLockingScript, etc.)\nmock.module('@bsv/sdk', () => MockedBSV_SDK)",
  "// Re-mock @bsv/sdk with our fixture classes (MockTransaction, MockLockingScript, etc.)\nmock.module('@bsv/sdk', () => ({\n  ...MockedBSV_SDK\n}))"
);

fs.writeFileSync(file, content);
console.log('Fixed', file);
EOF

node /tmp/fix-tokens-test.js "/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.tokens.test.ts"

# Fix WalletPermissionsManager.callbacks.test.ts  
cat > /tmp/fix-callbacks-test.js << 'EOF'
const fs = require('fs');

const file = process.argv[2];
let content = fs.readFileSync(file, 'utf8');

// Remove jest import and fix mock.module
content = content.replace(
  "import { jest } from '@jest/globals'\n\n// Mock the @bsv/sdk module with our fixture/mocks:\nmock.module('@bsv/sdk', () => MockedBSV_SDK)",
  "// Mock the @bsv/sdk module with our fixture/mocks:\nmock.module('@bsv/sdk', () => ({\n  ...MockedBSV_SDK\n}))"
);

fs.writeFileSync(file, content);
console.log('Fixed', file);
EOF

node /tmp/fix-callbacks-test.js "/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.callbacks.test.ts"

# Fix WalletPermissionsManager.initialization.test.ts
cat > /tmp/fix-initialization-test.js << 'EOF'
const fs = require('fs');

const file = process.argv[2];
let content = fs.readFileSync(file, 'utf8');

// Fix mock.module
content = content.replace(
  "mock.module('@bsv/sdk', () => MockedBSV_SDK)",
  "mock.module('@bsv/sdk', () => ({\n  ...MockedBSV_SDK\n}))"
);

fs.writeFileSync(file, content);
console.log('Fixed', file);
EOF

node /tmp/fix-initialization-test.js "/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.initialization.test.ts"

# Fix WalletPermissionsManager.proxying.test.ts
cat > /tmp/fix-proxying-test.js << 'EOF'
const fs = require('fs');

const file = process.argv[2];
let content = fs.readFileSync(file, 'utf8');

// Fix mock.module
content = content.replace(
  "mock.module('@bsv/sdk', () => MockedBSV_SDK)",
  "mock.module('@bsv/sdk', () => ({\n  ...MockedBSV_SDK\n}))"
);

fs.writeFileSync(file, content);
console.log('Fixed', file);
EOF

node /tmp/fix-proxying-test.js "/Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.proxying.test.ts"

echo "Running tests to check progress..."
cd /Users/toddprice/projects/semantos/wallet-toolbox && bun test WalletPermissionsManager

echo "Fix completed!"