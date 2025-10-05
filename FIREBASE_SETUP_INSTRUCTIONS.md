# Firebase Security Rules Setup Instructions

## Step 1: Set up Firestore Rules

1. Go to your Firebase Console: https://console.firebase.google.com
2. Select your project
3. Click on **Firestore Database** in the left sidebar
4. Click on the **Rules** tab at the top
5. Copy the entire content from `firestore.rules` file
6. Paste it into the rules editor (replace everything)
7. Click **Publish** button

## Step 2: Set up Storage Rules

1. In the Firebase Console, click on **Storage** in the left sidebar
2. Click on the **Rules** tab at the top
3. Copy the entire content from `storage.rules` file
4. Paste it into the rules editor (replace everything)
5. Click **Publish** button

## Step 3: Set up Authentication

1. In the Firebase Console, click on **Authentication** in the left sidebar
2. Click on **Sign-in method** tab
3. Enable **Email/Password** provider
4. Enable **Google** provider (optional, if you want Google sign-in)

## Step 4: Create Admin User

1. Go to **Authentication** > **Users** tab
2. Click **Add user** button
3. Enter email: `nexusplatform01@gmail.com`
4. Enter a secure password
5. Click **Add user**

## Important Notes

- The admin email is hardcoded as `nexusplatform01@gmail.com`
- Only this email can upload/edit/delete content
- All users can view content (movies, episodes, live TV, hero slides)
- Users can only view their own subscriptions
- If you want to change the admin email, update it in both:
  - `lib/firebase-admin.ts` (line 5)
  - `firestore.rules` (line 7)
  - `storage.rules` (line 7)

## Testing

After setting up the rules:
1. Sign in with the admin account
2. Go to `/admin` page
3. Try adding a movie, episode, or live TV channel
4. Check if the data appears in Firestore Database

## Troubleshooting

If uploads still don't work:
1. Check browser console for errors (F12)
2. Verify environment variables are set correctly
3. Make sure you're signed in with the admin email
4. Check Firestore Database to see if collections exist
5. Look at Firebase Console > Firestore > Usage tab for any rule violations
