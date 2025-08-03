/**
 * Bun-compatible mocks for WalletPermissionsManager tests
 */

import { mock } from 'bun:test'

// Helper to create a mock function with Jest-compatible methods
export function createMockFunction(implementation?: (...args: any[]) => any) {
  // Create a wrapper object that holds the mock and additional methods
  const mockFn = mock(implementation)
  
  // Create an enhanced object that delegates to the mock
  const enhancedMock = Object.assign(
    (...args: any[]) => mockFn(...args),
    {
      mock: mockFn.mock,
      mockResolvedValue(value: any) {
        Object.assign(enhancedMock, mock(async () => value))
        return enhancedMock
      },
      mockResolvedValueOnce(value: any) {
        const originalImpl = implementation
        let called = false
        const newImpl = async (...args: any[]) => {
          if (!called) {
            called = true
            return value
          }
          return originalImpl ? originalImpl(...args) : undefined
        }
        Object.assign(enhancedMock, mock(newImpl))
        return enhancedMock
      },
      mockRejectedValue(error: any) {
        Object.assign(enhancedMock, mock(async () => {
          throw error
        }))
        return enhancedMock
      },
      mockRejectedValueOnce(error: any) {
        const originalImpl = implementation
        let called = false
        const newImpl = async (...args: any[]) => {
          if (!called) {
            called = true
            throw error
          }
          return originalImpl ? originalImpl(...args) : undefined
        }
        Object.assign(enhancedMock, mock(newImpl))
        return enhancedMock
      },
      mockReturnValue(value: any) {
        Object.assign(enhancedMock, mock(() => value))
        return enhancedMock
      },
      mockClear() {
        // Reset mock state
        return enhancedMock
      },
      mockReset() {
        // Reset all state
        return enhancedMock
      }
    }
  )
  
  return enhancedMock
}

// Mock Transaction class
export class MockTransaction {
  public inputs: any[] = [{}]
  public outputs: any[] = []
  public fee: number = 0

  constructor() {}

  static fromAtomicBEEF = createMockFunction(() => {
    const tx = new MockTransaction()
    return tx
  })

  static fromBEEF = createMockFunction((beef: number[]) => {
    return new MockTransaction()
  })

  getFee(): number {
    return this.fee
  }

  toBEEF(): number[] {
    return []
  }
}

// Mock LockingScript
export class MockLockingScript {
  hex: string
  constructor(hex: string) {
    this.hex = hex
  }
  public toHex(): string {
    return this.hex
  }
  static fromHex(hex: string): MockLockingScript {
    return new MockLockingScript(hex)
  }
}

// Mock PushDrop
export class MockPushDrop {
  private underlying: any
  
  constructor(underlying?: any) {
    this.underlying = underlying
  }

  static decode = createMockFunction((script: MockLockingScript) => {
    if (!script || !script.hex) return undefined
    if (script.hex.includes('some script')) {
      return {
        fields: [[], [], [], [], [], [], []]
      }
    }
    return { fields: [] }
  })

  lock(
    fields: number[][],
    protocolID: [number, string],
    keyID: string,
    counterparty?: string | undefined,
    options?: any
  ): any {
    return new MockLockingScript('6d6f636b65645f6c6f636b5f' + keyID.padEnd(2, '0'))
  }

  unlock(
    protocolID: [number, string],
    keyID: string,
    counterparty: string,
    environment: string,
    privileged: boolean,
    inputIndex: number,
    script: MockLockingScript
  ): any {
    // Return an unlocker object that has a sign method
    return {
      fields: [[]],
      protocolID,
      keyID,
      counterparty,
      sign: async (tx: any, inputIdx: number) => {
        // Return a mock unlocking script
        return new MockLockingScript('6d6f636b556e6c6f636b696e67536372697074') // 'mockUnlockingScript' in hex
      }
    }
  }
}

// Mock Utils
export const MockUtils = {
  toArray: (value: string | number[], encoding?: string): number[] => {
    if (typeof value === 'string') {
      return Array.from(Buffer.from(value, encoding as BufferEncoding || 'utf8'))
    }
    return value
  },
  toBase64: (value: number[]): string => {
    return Buffer.from(value).toString('base64')
  },
  fromBase64: (value: string): number[] => {
    return Array.from(Buffer.from(value, 'base64'))
  },
  toHex: (value: number[]): string => {
    return Buffer.from(value).toString('hex')
  },
  fromHex: (value: string): number[] => {
    return Array.from(Buffer.from(value, 'hex'))
  },
  toUTF8: (value: Uint8Array | number[]): string => {
    return new TextDecoder().decode(new Uint8Array(value))
  }
}

// Mock Random
export const MockRandom = (numBytes: number = 32): number[] => {
  return Array(numBytes).fill(42)
}

// Mock SDK export
export const MockedBSV_SDK = {
  Transaction: MockTransaction,
  LockingScript: MockLockingScript,
  PushDrop: MockPushDrop,
  Utils: MockUtils,
  Random: MockRandom
}

// Create a mock wallet with all the required methods
export const mockUnderlyingWallet = () => {
  const wallet = {
    isAuthenticated: createMockFunction(async () => ({ authenticated: true })),
    waitForAuthentication: createMockFunction(async () => ({ authenticated: true })),
    createAction: createMockFunction(async () => ({
      signableTransaction: {
        tx: [],
        reference: 'mockReference'
      }
    })),
    signAction: createMockFunction(async () => ({ txid: 'fake-txid', tx: [] })),
    abortAction: createMockFunction(async () => ({ aborted: true })),
    listActions: createMockFunction(async () => ({ totalActions: 0, actions: [] })),
    internalizeAction: createMockFunction(async () => ({ accepted: true })),
    listOutputs: createMockFunction(async () => ({ totalOutputs: 0, outputs: [] })),
    relinquishOutput: createMockFunction(async () => ({ relinquished: true })),
    getPublicKey: createMockFunction(async () => ({ publicKey: '029999...' })),
    revealCounterpartyKeyLinkage: createMockFunction(async () => ({ prover: '02abcdef...', verifier: 'string', counterparty: 'string' })),
    revealSpecificKeyLinkage: createMockFunction(async () => ({ prover: '02abcdef...', verifier: 'string', counterparty: 'string' })),
    encrypt: createMockFunction(async () => ({ ciphertext: [42, 42, 42, 42, 42, 42, 42] })),
    decrypt: createMockFunction(async () => ({ plaintext: [42, 42, 42, 42, 42] })),
    createHmac: createMockFunction(async () => ({ hmac: [0xaa] })),
    verifyHmac: createMockFunction(async () => ({ valid: true })),
    createSignature: createMockFunction(async () => ({ signature: [0x30, 0x44] })),
    verifySignature: createMockFunction(async () => ({ valid: true })),
    acquireCertificate: createMockFunction(async () => ({ type: 'some-cert-type', serialNumber: 'serial', certifier: '02abc...' })),
    listCertificates: createMockFunction(async () => ({ totalCertificates: 0, certificates: [] })),
    proveCertificate: createMockFunction(async () => ({ keyringForVerifier: '...' })),
    relinquishCertificate: createMockFunction(async () => ({ relinquished: true })),
    discoverByIdentityKey: createMockFunction(async () => ({ certificates: [] })),
    discoverByAttributes: createMockFunction(async () => ({ certificates: [] })),
    getHeight: createMockFunction(async () => ({ height: 777777 })),
    getHeaderForHeight: createMockFunction(async () => ({ header: '00000000000000000abcdef1234567890' })),
    getNetwork: createMockFunction(async () => ({ network: 'testnet' })),
    getVersion: createMockFunction(async () => ({ version: 'vendor-1.0.0' }))
  }
  
  return wallet
}