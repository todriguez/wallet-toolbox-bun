import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, test, mock } from 'bun:test'
import { Services } from '../../index.client'

describe('getRawTx service tests', () => {
  // Test timeout: 99999999ms

  test('0', async () => {
    const options = Services.createDefaultOptions('main')
    const services = new Services(options)

    const txid = '9cce99686bc8621db439b7150dd5b3b269e4b0628fd75160222c417d6f2b95e4'
    const r = await services.getMerklePath(txid)
    expect(r.header?.height).toBe(877599)
    expect(r.merklePath).toBeTruthy()
  })
})
