import { useEffect, useState } from 'react'

/**
 * Hook to check if component has hydrated on client
 * Prevents hydration mismatch warnings for client-only features
 */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  return hydrated
}
