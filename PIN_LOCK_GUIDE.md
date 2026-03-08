# PIN Lock Feature Guide

## What is the PIN Lock?

The PIN Lock is a security feature that encrypts all your budget data locally on your device. When activated, your data is protected with AES-256-GCM encryption (military-grade security).

## How It Works

### First Time Setup (Creating a PIN)

1. **Click the Lock icon** in the top right corner of the dashboard
2. The app shows the PIN creation screen
3. **Enter a PIN**: Choose at least 4 characters/digits (e.g., "1234", "myPin42", etc.)
4. **Confirm PIN**: Re-enter the same PIN to confirm
5. **Click "Create PIN"** to set your PIN
6. Your data is now encrypted and the app locks

**Important**: Write down your PIN somewhere safe. If you forget it, you cannot access your data.

### Unlocking After Locking

1. The PIN lock screen appears
2. **Enter your PIN** that you created earlier
3. Click **"Unlock"** or press Enter
4. Your data will be decrypted and you can use the app again

### Auto-Lock Feature

- The app **automatically locks after 5 minutes of inactivity** (no mouse, keyboard, or touch activity)
- When it auto-locks, you'll need to enter your PIN again to unlock
- This protects your data if you step away from your device

### Manual Lock

- Click the **Lock icon** (padlock) in the top right corner anytime to immediately lock the app
- You'll be asked to enter your PIN to unlock it again

## Security Details

- **PIN Security**: Your PIN is hashed using SHA-256 (not stored in plain text)
- **Data Encryption**: All budget data is encrypted with AES-256-GCM before storing in browser storage
- **Rate Limiting**: After 3 failed PIN attempts, the app locks for 60 seconds
- **Local Only**: Everything happens on your device—no data is sent to servers

## What Happens If I Forget My PIN?

Unfortunately, if you forget your PIN:
1. You cannot access your encrypted data
2. The only solution is to clear all data and start fresh
3. You can use the "Clear All Data" option in the export menu (you'll need to press Ctrl+Shift+I and manually clear localStorage as a last resort)

**Prevention**: Keep your PIN written down somewhere safe, or use the same PIN you use for other important accounts.

## Month Picker Calendar

The **Calendar icon** in the header allows you to select which month to view:
- Click the calendar button to open the month picker
- Select a month from the 12-month grid
- Use arrow buttons to navigate to previous/next months
- Use year buttons (← Yr / Yr →) to change the year
- Click a month to select it

The selected month appears in the header and affects which month's data is displayed.

## Tips for Security

1. **Use a strong PIN**: Avoid simple sequences (1234, 5678) or birthdays
2. **Don't share your PIN**: Your PIN is your key to accessing your data
3. **Remember the 5-minute auto-lock**: If sharing a device, your data is protected even if you forget to manually lock
4. **Test your PIN**: After creating it, lock and unlock once to make sure you remember it correctly
