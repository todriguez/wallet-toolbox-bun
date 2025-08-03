import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, test, mock } from 'bun:test'
import { _tu, TestWalletNoSetup } from '../../utils/TestUtilsWalletStorage'

describe('Wallet getNetwork Tests', () => {
  // Test timeout: 99999999ms

  const env = _tu.getEnv('test')
  const ctxs: TestWalletNoSetup[] = []

  beforeAll(async () => {
    if (env.runMySQL) ctxs.push(await _tu.createLegacyWalletMySQLCopy('getNetworkTests'))
    ctxs.push(await _tu.createLegacyWalletSQLiteCopy('getNetworkTests'))
  })

  afterAll(async () => {
    for (const ctx of ctxs) {
      await ctx.storage.destroy()
    }
  })

  test('should return the correct network', async () => {
    for (const { wallet } of ctxs) {
      const result = await wallet.getNetwork({})
      // Replace 'testnet' with the expected network for your test environment
      expect(result).toEqual({ network: 'testnet' })
    }
  })
})
