'use client'

import { useState, useEffect } from 'react'
import { Lock } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { hashPassphrase, verifyPassphrase } from '@/lib/crypto'

interface PinLockScreenProps {
  onUnlock: (pin: string) => void
  onSetPin: (pin: string) => void
  hasExistingPin: boolean
}

export function PinLockScreen({
  onUnlock,
  onSetPin,
  hasExistingPin,
}: PinLockScreenProps) {
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [isCreating, setIsCreating] = useState(!hasExistingPin)
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [isLocked, setIsLocked] = useState(false)
  const [lockTimeRemaining, setLockTimeRemaining] = useState(0)

  // Auto-unlock after lockout period
  useEffect(() => {
    if (!isLocked) return
    const interval = setInterval(() => {
      setLockTimeRemaining((prev) => {
        if (prev <= 1) {
          setIsLocked(false)
          setAttempts(0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [isLocked])

  const handleCreatePin = async () => {
    setError('')

    if (!pin) {
      setError('Please enter a PIN')
      return
    }

    if (pin.length < 4) {
      setError('PIN must be at least 4 characters')
      return
    }

    if (!confirmPin) {
      setError('Please confirm your PIN')
      return
    }

    if (pin !== confirmPin) {
      setError('PINs do not match')
      return
    }

    try {
      console.log('[v0] Creating PIN...')
      await onSetPin(pin)
      console.log('[v0] PIN created, clearing form')
      setPin('')
      setConfirmPin('')
      setError('')
    } catch (err) {
      console.error('[v0] Create PIN error:', err)
      setError(err instanceof Error ? err.message : 'Failed to create PIN')
    }
  }

  const handleUnlock = async () => {
    setError('')

    if (!pin) {
      setError('Please enter your PIN')
      return
    }

    if (isLocked) {
      setError(`Too many attempts. Try again in ${lockTimeRemaining}s`)
      return
    }

    try {
      console.log('[v0] Unlocking with PIN...')
      await onUnlock(pin)
      setPin('')
      setAttempts(0)
      console.log('[v0] Unlock successful')
    } catch (err) {
      console.error('[v0] Unlock error:', err)
      const newAttempts = attempts + 1
      setAttempts(newAttempts)

      if (newAttempts >= 3) {
        setIsLocked(true)
        setLockTimeRemaining(60) // 60 second lockout
        setError('Too many failed attempts. Locked for 1 minute.')
      } else {
        setError(`Invalid PIN. ${3 - newAttempts} attempt${3 - newAttempts !== 1 ? 's' : ''} remaining`)
      }
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (isCreating) {
        handleCreatePin()
      } else {
        handleUnlock()
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background to-secondary p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="flex flex-col items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10">
            <Lock className="size-6 text-primary" />
          </div>
          <div className="text-center">
            <CardTitle>
              {isCreating ? 'Create Your PIN' : 'Unlock BudgetWise'}
            </CardTitle>
            <CardDescription className="mt-2">
              {isCreating
                ? 'Set a 4+ digit PIN to encrypt and protect your budget data'
                : 'Enter your PIN to access your encrypted budget data'}
            </CardDescription>
          </div>
          {isCreating && (
            <div className="w-full rounded-lg bg-blue-50 p-3 text-xs text-blue-800 dark:bg-blue-950 dark:text-blue-200">
              <strong>How it works:</strong> Your PIN is used to encrypt all budget data locally on your device. You will need this PIN to unlock the app after locking it or when it auto-locks after 5 minutes of inactivity.
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {isCreating ? (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">Create PIN</label>
                <Input
                  type="password"
                  placeholder="Enter 4+ digit PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={false}
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Confirm PIN</label>
                <Input
                  type="password"
                  placeholder="Confirm PIN"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={false}
                />
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-medium">Enter PIN</label>
              <Input
                type="password"
                placeholder="Enter your PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLocked}
                autoFocus
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <Button
            onClick={isCreating ? handleCreatePin : handleUnlock}
            disabled={isLocked || (isCreating && (!pin || !confirmPin)) || (!isCreating && !pin)}
            className="w-full"
          >
            {isCreating ? 'Create PIN' : 'Unlock'}
          </Button>

          {attempts > 0 && !isCreating && (
            <p className="text-center text-xs text-muted-foreground">
              {3 - attempts} attempt{3 - attempts !== 1 ? 's' : ''} remaining
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
