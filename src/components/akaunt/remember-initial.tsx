'use client'

import { useUser } from '@clerk/nextjs'
import { useEffect } from 'react'

import { initialOf, writeInitial } from '@/lib/akaunt-initial'

// Leaves the first letter of your name for the header's Акаунт disc, and
// removes it once you are signed out (see lib/akaunt-initial). Renders
// nothing.
export function RememberInitial() {
  const { isLoaded, isSignedIn, user } = useUser()
  const initial = isSignedIn
    ? initialOf(
        user.firstName ?? user.fullName,
        user.primaryEmailAddress?.emailAddress,
      )
    : ''
  useEffect(() => {
    if (isLoaded) writeInitial(initial)
  }, [isLoaded, initial])
  return null
}
