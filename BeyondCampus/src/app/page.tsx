"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import ExplorePage from '@/components/ExplorePage'

export default function Home() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false)

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.push('/auth/signin')
      return
    }

    // Check if user has seen welcome page
    const welcomeSeen = localStorage.getItem('welcomeSeen')

    if (!welcomeSeen) {
      // First time user - show welcome page
      router.push('/onboarding/welcome')
    } else {
      setHasSeenWelcome(true)
    }
  }, [session, status, router])

  if (status === 'loading' || !session || !hasSeenWelcome) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  return <ExplorePage />
}
