import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, test, mock } from 'bun:test'
import * as dotenv from 'dotenv'
import { MonitorDaemon } from '../MonitorDaemon'
dotenv.config()

const cloudMySQLConnection = process.env.TEST_CLOUD_MYSQL_CONNECTION || '{}'

describe('MonitorDaemon tests', () => {
  // Test timeout: 99999999ms

  test('0', async () => {
    const d = new MonitorDaemon({
      chain: 'test',
      mySQLConnection: cloudMySQLConnection
    })
    await d.runDaemon()
  })
})
