# Firebase Firestore Setup Instructions

This guide will help you set up Firebase Firestore for the birthday tribute page so that all visitors can see and share messages in real-time.

## Prerequisites

- A Google account
- Access to the Firebase Console (free)

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter a project name (e.g., "john-birthday-tribute")
4. Click **"Continue"**
5. (Optional) Disable Google Analytics if you don't need it
6. Click **"Create project"**
7. Wait for the project to be created, then click **"Continue"**

## Step 2: Enable Firestore Database

1. In your Firebase project dashboard, click on **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. Select **"Start in test mode"** (we'll configure security rules next)
4. Choose a location for your database (select the closest region to your users)
5. Click **"Enable"**

## Step 3: Configure Firestore Security Rules

1. In the Firestore Database section, click on the **"Rules"** tab
2. Replace the default rules with the following:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow anyone to read messages
    match /birthdayMessages/{messageId} {
      allow read: if true;
      allow create: if request.resource.data.text is string && 
                       request.resource.data.text.size() > 0 &&
                       request.resource.data.text.size() <= 1000;
    }
  }
}
```

3. Click **"Publish"** to save the rules

**Security Note:** These rules allow anyone to read and create messages. The create rule limits message length to 1000 characters. For production, you might want to add rate limiting or authentication.

## Step 4: Get Your Firebase Configuration

1. In your Firebase project dashboard, click the **gear icon** (⚙️) next to "Project Overview"
2. Select **"Project settings"**
3. Scroll down to the **"Your apps"** section
4. Click the **Web icon** (`</>`) to add a web app
5. Register your app with a nickname (e.g., "Birthday Tribute Web")
6. **Do NOT** check "Also set up Firebase Hosting"
7. Click **"Register app"**
8. Copy the `firebaseConfig` object that appears

## Step 5: Update Your HTML File

1. Open `index.html` in your editor
2. Find the Firebase configuration section (around line 209-216)
3. Replace the placeholder values with your actual Firebase config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",                    // Replace with your apiKey
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",  // Replace with your authDomain
    projectId: "YOUR_PROJECT_ID",              // Replace with your projectId
    storageBucket: "YOUR_PROJECT_ID.appspot.com",   // Replace with your storageBucket
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",  // Replace with your messagingSenderId
    appId: "YOUR_APP_ID"                       // Replace with your appId
};
```

**Example:**
```javascript
const firebaseConfig = {
    apiKey: "AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    authDomain: "john-birthday-tribute.firebaseapp.com",
    projectId: "john-birthday-tribute",
    storageBucket: "john-birthday-tribute.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890"
};
```

## Step 6: Test Locally

1. Open `index.html` in a web browser (you can use a local server or open directly)
2. Open the browser's Developer Console (F12 or Right-click → Inspect → Console)
3. Navigate to the Messages section
4. Try sending a test message
4. Check the console for any errors

**Common Issues:**
- **"Firebase not configured"**: Make sure you've replaced all placeholder values in the config
- **Permission denied**: Check your Firestore security rules are published
- **Network error**: Make sure you have an internet connection

## Step 7: Deploy to GitHub Pages

1. Commit your changes to your repository
2. Push to GitHub
3. Go to your repository settings → Pages
4. Select your branch and folder (usually `main` and `/root`)
5. Your site will be live at `https://yourusername.github.io/repository-name`

**Important:** Firebase API keys are safe to expose in client-side code. Firebase security is handled through security rules, not by hiding API keys.

## Step 8: Verify Real-Time Updates

1. Open your deployed site in two different browser windows (or devices)
2. Send a message from one window
3. The message should appear in the other window **instantly** without refreshing

## Firestore Data Structure

Messages are stored in a collection called `birthdayMessages` with the following structure:

```javascript
{
  text: "Happy Birthday John!",
  timestamp: Timestamp,  // Server timestamp
  createdAt: "2024-01-15T10:30:00.000Z"  // ISO string
}
```

## Monitoring and Management

### View Messages in Firebase Console

1. Go to Firebase Console → Firestore Database
2. Click on the `birthdayMessages` collection
3. You'll see all messages with their data and timestamps

### Delete Messages (if needed)

1. In Firestore Database, click on a message document
2. Click the delete icon (trash can)
3. Confirm deletion

### Export Messages

1. In Firestore Database, click the three dots menu (⋮)
2. Select "Export collection"
3. Choose export format (JSON or CSV)

## Troubleshooting

### Messages not appearing

1. Check browser console for errors
2. Verify Firebase config is correct
3. Check Firestore security rules are published
4. Ensure you're connected to the internet

### "Permission denied" error

- Your Firestore security rules might be too restrictive
- Make sure you've published the rules from Step 3

### Messages not syncing in real-time

- Check your internet connection
- Verify the `onSnapshot` listener is set up correctly
- Try refreshing the page

## Free Tier Limits

Firebase Free (Spark) Plan includes:
- 50,000 reads/day
- 20,000 writes/day
- 20,000 deletes/day
- 1 GB storage

For a birthday tribute page, this is more than sufficient!

## Security Best Practices

1. **Rate Limiting**: Consider adding rate limiting in security rules to prevent spam
2. **Content Moderation**: For public pages, consider adding content filtering
3. **Backup**: Regularly export messages as a backup

## Need Help?

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Support](https://firebase.google.com/support)

---

**Note:** The Firebase configuration in `index.html` is safe to commit to GitHub. Firebase security is managed through security rules, not by hiding API keys.

