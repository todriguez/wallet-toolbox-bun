import { mock } from 'bun:test'

/**
 * Helper to create a mock function that's compatible with Jest-style APIs
 */
export function createMockFunction(implementation?: (...args: any[]) => any) {
  const mockFn = mock(implementation)
  
  // Add Jest-compatible methods
  const enhancedMock = mockFn as any
  
  // Track resolved values
  let resolvedValues: any[] = []
  let resolvedValueIndex = 0
  
  // Track implementations
  let implementations: ((...args: any[]) => any)[] = []
  let implementationIndex = 0
  
  enhancedMock.mockResolvedValue = (value: any) => {
    enhancedMock.mockImplementation(async () => value)
    return enhancedMock
  }
  
  enhancedMock.mockResolvedValueOnce = (value: any) => {
    resolvedValues.push(value)
    const currentIndex = resolvedValueIndex
    enhancedMock.mockImplementationOnce(async () => {
      if (currentIndex === resolvedValueIndex) {
        resolvedValueIndex++
        return resolvedValues[currentIndex]
      }
      return undefined
    })
    return enhancedMock
  }
  
  enhancedMock.mockRejectedValue = (error: any) => {
    enhancedMock.mockImplementation(async () => {
      throw error
    })
    return enhancedMock
  }
  
  enhancedMock.mockRejectedValueOnce = (error: any) => {
    enhancedMock.mockImplementationOnce(async () => {
      throw error
    })
    return enhancedMock
  }
  
  enhancedMock.mockImplementation = (fn: (...args: any[]) => any) => {
    enhancedMock.mockImplementation = fn
    return enhancedMock
  }
  
  enhancedMock.mockImplementationOnce = (fn: (...args: any[]) => any) => {
    implementations.push(fn)
    const currentIndex = implementationIndex
    const originalImpl = enhancedMock.mockImplementation
    
    enhancedMock.mockImplementation = (...args: any[]) => {
      if (currentIndex === implementationIndex && implementations[currentIndex]) {
        implementationIndex++
        return implementations[currentIndex](...args)
      }
      return originalImpl ? originalImpl(...args) : undefined
    }
    return enhancedMock
  }
  
  enhancedMock.mockReturnValue = (value: any) => {
    enhancedMock.mockImplementation(() => value)
    return enhancedMock
  }
  
  enhancedMock.mockReturnValueOnce = (value: any) => {
    enhancedMock.mockImplementationOnce(() => value)
    return enhancedMock
  }
  
  enhancedMock.mockClear = () => {
    // Reset call tracking
    enhancedMock.mock.calls = []
    resolvedValueIndex = 0
    implementationIndex = 0
    return enhancedMock
  }
  
  enhancedMock.mockReset = () => {
    enhancedMock.mockClear()
    resolvedValues = []
    implementations = []
    return enhancedMock
  }
  
  return enhancedMock
}

/**
 * Helper to enhance existing functions with mock capabilities
 */
export function enhanceWithMockMethods(obj: any) {
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'function') {
      const originalFn = obj[key]
      obj[key] = createMockFunction(originalFn)
    }
  }
  return obj
}