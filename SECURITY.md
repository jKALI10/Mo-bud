# BudgetWise Security Implementation

## ✅ Security Features Implemented

### 1. **AES-256-GCM Encryption at Rest**
- All budget data in localStorage is encrypted using the Web Crypto API
- PBKDF2 key derivation with 600,000 iterations (OWASP recommended)
- 256-bit keys with random salt and IV per encryption
- Provides both confidentiality and authenticated encryption

### 2. **PIN Lock Screen**
- 4+ character PIN required on first visit
- PIN hash stored separately (SHA-256)
- Rate limiting: 3 failed attempts triggers 60-second lockout
- Constant-time comparison to prevent timing attacks

### 3. **Auto-Lock on Inactivity**
- 5-minute idle timer (configurable)
- Tracks mouse, keyboard, and touch activity
- Clears in-memory decrypted data and re-locks app
- User must re-enter PIN to continue

### 4. **Secure Data Export**
- Exported data is unencrypted plain text (JSON/CSV)
- CSV injection prevention (sanitizes `=`, `+`, `-`, `@` prefixes)
- Confirmation dialog before export to prevent accidental data leaks

### 5. **Secure Data Clearing**
- Overwrite localStorage values with random data before deletion
- Reduces data recovery risk from forensic analysis

## 📋 Data Flow

```
User enters PIN
  ↓
PIN hash verified against stored hash
  ↓
Dashboard unlocked with decrypted data
  ↓
Auto-lock timer starts (5 min inactivity)
  ↓
All data writes encrypted before localStorage
  ↓
On inactivity timeout → lock and wipe memory → show PIN screen
```

## 🔒 Security Guarantees

| Threat | Mitigation |
|--------|-----------|
| Unauthorized data access if device is stolen | AES-256-GCM encryption + PIN lock |
| Brute-force PIN attacks | Rate limiting (60s lockout after 3 failures) |
| Timing attacks on PIN verification | Constant-time comparison |
| Data tampering in localStorage | AES-GCM authenticated encryption |
| Session hijacking if tab left open | Auto-lock on inactivity (5 min) |
| CSV injection in exports | String sanitization before export |

## 📌 Recommendations for Future Enhancement (Not Yet Implemented)

### 1. **Biometric Authentication (Future)**
   - Add fingerprint or Face ID unlock on supported browsers
   - Fallback to PIN if biometric unavailable
   - **Implementation**: Use Web Authentication API (WebAuthn)
   - **Benefit**: Reduces reliance on memorized PINs

### 2. **Server-Side Backup with Zero-Knowledge Architecture (Future)**
   - Optional encrypted cloud backup to Supabase
   - User's PIN never sent to server (zero-knowledge proof)
   - Server cannot decrypt user's data
   - **Implementation**: End-to-end encryption with decryption on client
   - **Benefit**: Disaster recovery + no server-side breach risk

### 3. **Multi-Device Sync with End-to-End Encryption (Future)**
   - Sync encrypted budget data across user's devices
   - Each device uses same PIN to decrypt
   - **Implementation**: Encrypted sync via cloud database
   - **Benefit**: Cross-device access with zero server knowledge

### 4. **Two-Factor Authentication (TFA) (Future)**
   - PIN + TOTP (Time-based One-Time Password)
   - Requires phone/authenticator app for unlock
   - **Implementation**: RFC 6238 TOTP standard
   - **Benefit**: Protection against PIN compromise

### 5. **Audit Logging (Future)**
   - Local encrypted log of all data modifications
   - Timestamps, changes made, and who made them
   - **Implementation**: Encrypted JSON array in localStorage
   - **Benefit**: Detect unauthorized access history

### 6. **Secure Budget Sharing (Future)**
   - Share individual budget snapshots with family/partner
   - Generate time-limited share links with read-only access
   - **Implementation**: Public key cryptography (RSA/ECDH)
   - **Benefit**: Family budgeting without sharing PIN

### 7. **Privacy Mode / Incognito Session (Future)**
   - Temporary session that doesn't persist to localStorage
   - Data cleared on window close
   - **Implementation**: React Context + sessionStorage instead of localStorage
   - **Benefit**: Use on shared computers without leaving traces

### 8. **Device Fingerprinting & Anomaly Detection (Future)**
   - Detect suspicious access patterns (new device, unusual time, etc.)
   - Require additional PIN verification for anomalies
   - **Implementation**: Device fingerprint library + ML anomaly detection
   - **Benefit**: Detect account takeover attempts

## 🛡️ Best Practices for Users

1. **Use a Strong PIN**: Mix numbers, letters, and symbols
2. **Don't Share Your PIN**: Keep it as secret as your password
3. **Lock When Away**: Click the lock button when stepping away
4. **Use HTTPS Only**: Always access over secure connection
5. **Keep Browser Updated**: Security patches for Web Crypto API
6. **Review Exports**: Check exported files before sharing
7. **Clear Browser Data**: Periodically clear localStorage if concerned

## 🔧 Technical Stack

- **Encryption**: AES-256-GCM via Web Crypto API
- **Key Derivation**: PBKDF2-SHA256 with 600k iterations
- **PIN Hashing**: SHA-256
- **Storage**: Browser localStorage (encrypted at rest)
- **Rate Limiting**: Client-side timeout mechanism
- **Language**: TypeScript with strict type checking

## ⚠️ Security Limitations

1. **Client-Side Only**: Security depends on browser implementation
2. **localStorage Accessible**: Malicious JavaScript could read localStorage
3. **No Server Backup**: Data lost if localStorage is cleared
4. **No Audit Trail**: Cannot prove who accessed data and when
5. **No Multi-Device Sync**: Each device has separate encrypted data

## 📞 Security Incident Response

If you suspect your PIN has been compromised:
1. Click the lock button to immediately lock the app
2. Clear all data ("Clear All Data" in menu)
3. Create a new PIN on next login
4. Consider rotating sensitive financial information

---

**Last Updated**: March 2026
**Security Level**: Client-Side Encrypted + PIN-Protected
**Encryption Standard**: AES-256-GCM (Military Grade)
