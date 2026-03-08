'use client'

import { useEffect, useCallback, useRef } from 'react'

interface UseAutoLockProps {
  timeout?: number // milliseconds, default 5 minutes
  onLock: () => void
}

export function useAutoLock({ timeout = 5 * 60 * 1000, onLock }: UseAutoLockProps) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isLockedRef = useRef(false)

  const resetTimer = useCallback(() => {
    // Don't reset if already locked
    if (isLockedRef.current) return

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      isLockedRef.current = true
      onLock()
    }, timeout)
  }, [timeout, onLock])

  const unlock = useCallback(() => {
    isLockedRef.current = false
    resetTimer()
  }, [resetTimer])

  useEffect(() => {
    // Initialize timer on mount
    resetTimer()

    // Add event listeners for user activity
    const events = ['mousedown', 'keydown', 'touchstart', 'click']

    const handleActivity = () => {
      if (!isLockedRef.current) {
        resetTimer()
      }
    }

    events.forEach((event) => {
      document.addEventListener(event, handleActivity)
    })

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      events.forEach((event) => {
        document.removeEventListener(event, handleActivity)
      })
    }
  }, [resetTimer])

  return { unlock }
}
