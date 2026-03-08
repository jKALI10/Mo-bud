'use client'

/**
 * Crypto utilities for AES-256-GCM encryption and integrity verification
 * Uses Web Crypto API for client-side encryption with PBKDF2 key derivation
 */

const ALGORITHM = 'AES-GCM'
const KEY_LENGTH = 256
const IV_LENGTH = 12 // 96 bits for GCM
const SALT_LENGTH = 16 // 128 bits
const TAG_LENGTH = 128 // 128 bits
const ITERATIONS = 600000 // OWASP recommended minimum

/**
 * Derive a key from a PIN using PBKDF2
 */
export async function deriveKeyFromPin(pin: string, salt?: Uint8Array): Promise<{ key: CryptoKey; salt: Uint8Array }> {
  if (!pin || pin.length < 4) {
    throw new Error('PIN must be at least 4 characters')
  }

  // Use provided salt or generate new one
  const usedSalt = salt || crypto.getRandomValues(new Uint8Array(SALT_LENGTH))

  // Import PIN as key material
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  )

  // Derive key using PBKDF2
  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: usedSalt,
      iterations: ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: ALGORITHM, length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  )

  return { key, salt: usedSalt }
}

/**
 * Encrypt data with AES-256-GCM
 * Returns: salt + iv + ciphertext + tag (all concatenated)
 */
export async function encryptData(data: unknown, pin: string): Promise<string> {
  try {
    const jsonString = JSON.stringify(data)
    const plaintext = new TextEncoder().encode(jsonString)

    // Derive key
    const { key, salt } = await deriveKeyFromPin(pin)

    // Generate random IV
    const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH))

    // Encrypt
    const encrypted = await crypto.subtle.encrypt(
      { name: ALGORITHM, iv, tagLength: TAG_LENGTH },
      key,
      plaintext
    )

    // Combine salt + iv + ciphertext into single array
    const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength)
    combined.set(salt, 0)
    combined.set(iv, salt.length)
    combined.set(new Uint8Array(encrypted), salt.length + iv.length)

    // Convert to base64 for storage
    return btoa(String.fromCharCode(...combined))
  } catch (error) {
    console.error('[v0] Encryption failed:', error)
    throw new Error('Failed to encrypt data')
  }
}

/**
 * Decrypt data with AES-256-GCM
 * Expects: base64 string of (salt + iv + ciphertext + tag)
 */
export async function decryptData<T>(encryptedBase64: string, pin: string): Promise<T> {
  try {
    // Convert from base64
    const combined = Uint8Array.from(atob(encryptedBase64), (c) => c.charCodeAt(0))

    // Extract salt, iv, ciphertext
    const salt = combined.slice(0, SALT_LENGTH)
    const iv = combined.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH)
    const encrypted = combined.slice(SALT_LENGTH + IV_LENGTH)

    // Derive key using same salt
    const { key } = await deriveKeyFromPin(pin, salt)

    // Decrypt
    const decrypted = await crypto.subtle.decrypt(
      { name: ALGORITHM, iv, tagLength: TAG_LENGTH },
      key,
      encrypted
    )

    const jsonString = new TextDecoder().decode(decrypted)
    return JSON.parse(jsonString)
  } catch (error) {
    console.error('[v0] Decryption failed:', error)
    throw new Error('Failed to decrypt data - invalid PIN or corrupted data')
  }
}

/**
 * Generate HMAC-SHA256 for data integrity checking
 */
export async function generateHMAC(data: string, pin: string): Promise<string> {
  try {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(pin),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )

    const signature = await crypto.subtle.sign('HMAC', keyMaterial, new TextEncoder().encode(data))
    return btoa(String.fromCharCode(...new Uint8Array(signature)))
  } catch (error) {
    console.error('[v0] HMAC generation failed:', error)
    throw new Error('Failed to generate HMAC')
  }
}

/**
 * Verify HMAC-SHA256 for data integrity
 */
export async function verifyHMAC(data: string, hmac: string, pin: string): Promise<boolean> {
  try {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(pin),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )

    const signature = Uint8Array.from(atob(hmac), (c) => c.charCodeAt(0))
    const isValid = await crypto.subtle.verify('HMAC', keyMaterial, signature, new TextEncoder().encode(data))
    return isValid
  } catch (error) {
    console.error('[v0] HMAC verification failed:', error)
    return false
  }
}

/**
 * Validate PIN strength
 */
export function validatePinStrength(pin: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (pin.length < 4) {
    errors.push('PIN must be at least 4 characters')
  }
  if (pin.length > 20) {
    errors.push('PIN must be at most 20 characters')
  }
  if (!/\d/.test(pin)) {
    errors.push('PIN must contain at least one number')
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Hash passphrase for PIN verification (not for encryption)
 */
export async function hashPassphrase(passphrase: string): Promise<string> {
  try {
    const encoder = new TextEncoder()
    const data = encoder.encode(passphrase)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch (error) {
    console.error('[v0] Passphrase hashing failed:', error)
    throw new Error('Failed to hash passphrase')
  }
}

/**
 * Verify passphrase against stored hash
 */
export async function verifyPassphrase(passphrase: string, storedHash: string): Promise<boolean> {
  try {
    const computedHash = await hashPassphrase(passphrase)
    // Constant-time comparison
    return constantTimeCompare(computedHash, storedHash)
  } catch (error) {
    console.error('[v0] Passphrase verification failed:', error)
    return false
  }
}

/**
 * Constant-time string comparison to prevent timing attacks
 */
function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return result === 0
}

/**
 * Secure localStorage clearing with zero-overwrite
 */
export function secureLocalStorageClear(): void {
  try {
    // Overwrite all values with random data before clearing
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key) {
        localStorage.setItem(key, crypto.getRandomValues(new Uint8Array(256)).toString())
      }
    }
    // Clear localStorage
    localStorage.clear()
  } catch (error) {
    console.error('[v0] Secure clear failed:', error)
    localStorage.clear()
  }
}
