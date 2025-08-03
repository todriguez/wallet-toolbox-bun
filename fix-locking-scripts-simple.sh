#!/bin/bash

echo "Fixing lockingScript validation errors..."

# Fix lockingScript in tokens test
sed -i '' "s/lockingScript: 'mockScript'/lockingScript: '6d6f636b536372697074'/g" /Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.tokens.test.ts

# Fix lockingScript in flows test  
sed -i '' "s/lockingScript: '0'/lockingScript: '00'/g" /Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.flows.test.ts

# Fix lockingScript in proxying test
sed -i '' "s/lockingScript: 'abc123'/lockingScript: 'abc1230'/g" /Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.proxying.test.ts

# Fix in encryption test
sed -i '' "s/lockingScript: '561234'/lockingScript: '561234'/g" /Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.encryption.test.ts

# Fix the mock PushDrop lock method to return even-length hex
sed -i '' "s/return new MockLockingScript('mocked_lock_' + keyID)/return new MockLockingScript('6d6f636b65645f6c6f636b5f' + keyID.padEnd(2, '0'))/g" /Users/toddprice/projects/semantos/wallet-toolbox/src/__tests/WalletPermissionsManager.fixtures.bun.ts

echo "Running tests to check progress..."
cd /Users/toddprice/projects/semantos/wallet-toolbox && bun test WalletPermissionsManager.tokens

echo "Fix completed!"