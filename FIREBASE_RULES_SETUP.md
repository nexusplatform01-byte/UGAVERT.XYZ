# Firebase Security Rules Setup Guide

## ⚠️ CRITICAL: Update Firestore Rules to Fix Permissions Error

The "Missing or insufficient permissions" error occurs because your Firebase Firestore rules need to be updated.

### Quick Fix Steps:

1. **Go to Firebase Console**: https://console.firebase.google.com
2. **Select your project**: ugavert-d3311
3. **Navigate to**: Firestore Database → Rules tab
4. **Copy ALL content** from the `firestore.rules` file in your project
5. **Paste** into the Firebase Console rules editor
6. **Click Publish**
7. **Wait 1-2 minutes** for rules to propagate

### What Changed:

The new rules include a `deviceTrials` collection that allows:
- ✅ Anyone (authenticated or not) can read trial status
- ✅ Anyone can create a new device trial
- ✅ Anyone can update trial records
- ✅ Only admin can delete trials

This enables the 1-hour free trial system based on device fingerprinting.

## Firestore Rules

1. Go to Firebase Console: https://console.firebase.google.com
2. Select your project: **ugavert-d3311**
3. Click on **Firestore Database** in the left sidebar
4. Click on the **Rules** tab
5. Copy the entire content from `firestore.rules` file
6. Paste it into the rules editor
7. Click **Publish** button

## Realtime Database Rules (if using)

1. Go to Firebase Console: https://console.firebase.google.com
2. Select your project: **ugavert-d3311**
3. Click on **Realtime Database** in the left sidebar
4. Click on the **Rules** tab
5. Copy the entire content from `database.rules.json` file
6. Paste it into the rules editor
7. Click **Publish** button

## What These Rules Do

### Firestore Rules:
- **Movies, Episodes, Live TV, Hero Slides**: Everyone can read, only admin can write
- **Payments**: Authenticated users can create payments, users can read their own payments, admin can read/update all
- **Subscriptions**: Authenticated users can create subscriptions, users can read their own, only admin can update/delete
- **Users**: Authenticated users can read all users, but can only write their own profile
- **Device Trials**: Anyone can read/create/update (for 1-hour free trial system), only admin can delete

### Realtime Database Rules:
- Same permissions as Firestore but for Realtime Database structure
- Admin email: nexusplatform01@gmail.com

## Troubleshooting

If you still get permission errors:

1. **Check Authentication**: Make sure users are logged in before making requests
2. **Check Admin Email**: Verify the admin email matches exactly: nexusplatform01@gmail.com
3. **Wait for Rules**: After publishing, wait 1-2 minutes for rules to propagate
4. **Check Console**: Look at Firebase Console > Firestore > Rules tab to see if rules are active
5. **Test Rules**: Use the Rules Playground in Firebase Console to test specific operations
6. **Clear Browser Cache**: Sometimes cached rules cause issues - try clearing cache or incognito mode

## Important Notes

- The payment API route doesn't require admin privileges - any authenticated user can create payments
- Subscription updates (after payment success) are handled by admin-level operations
- Make sure your Firebase project has Authentication enabled with Email/Password provider
- The device trial system works for both authenticated and unauthenticated users
- Trial duration is 1 hour from first device access
