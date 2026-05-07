# Offline Expense Tracker

A fully offline, modern mobile application for tracking expenses using React Native (Expo), TypeScript, SQLite, Zustand, and React Native Paper.

## 📱 Features
- **Add Expense**: Easily track your expenses with a customized date, title, and amount.
- **Offline Storage**: All your data is securely stored on your device using `expo-sqlite`. No cloud backend required.
- **Dashboard**: Get an instant overview of your daily and monthly expenses.
- **Date Filters**: Filter and explore transactions for specific days.
- **PDF Export**: Generate detailed expense reports in PDF format and seamlessly share them using `expo-sharing` and `expo-print`.
- **Delete Expense**: Delete recorded expenses without a hassle.

## 📂 Architecture & Tech Stack
- Framework: React Native with Expo (SDK 51+)
- Language: TypeScript
- Local Database: SQLite (`expo-sqlite`)
- State Management: Zustand 
- UI Components: React Native Paper
- Navigation: React Navigation v6 Stack Navigator
- Utility: `date-fns` for robust date formatting and parsing
- PDF Generation: `expo-print` to render HTML templates into PDFs

---

## 🛠 Step-by-Step Setup Guide

### 1. Prerequisites
- Node.js installed (v18+)
- Expo CLI or Expo Go app installed on your physical mobile device.

### 2. Install Project Dependencies
Run from the root directory of the project:
```bash
npm install
```

### 3. Start the Development Server
```bash
npx expo start
```

## 🚀 How to run on Mobile (Expo Go)
1. Install the **Expo Go** app from the Google Play Store (Android) or App Store (iOS).
2. Start the development server as mentioned above.
3. Open the Expo Go app on your phone.
4. Scan the QR code displayed in your terminal (or log in with the same Expo account).
5. The application will build the JavaScript bundle and render on your device screen.

## 📦 APK Build Instructions
You can build the app for Android using Expo EAS (Expo Application Services).

1. Install EAS CLI globally:
```bash
npm install -g eas-cli
```
2. Log in using your Expo credentials:
```bash
eas login
```
3. Configure your project with EAS build:
```bash
eas build:configure
```
4. Run the build command for Android:
```bash
eas build -p android --profile production
```
5. Once the build finishes, EAS will provide a direct download link to your compiled `.apk` or `.aab` file!

*Alternatively, if you want to bypass EAS and build locally (requires Android Studio):*
```bash
npx expo prebuild
npx react-native run-android
```

---

## 🧪 Sample Test Data
Because this app runs offline and the database is built at runtime, you can populate it with sample data easily. Start using the app by adding a few mock expenses:
1. Tap on the floating `+` button securely pinned to the bottom right on your screen.
2. Enter values like:
   * **Title:** Groceries | **Amount:** $56.00 | **Date:** Select a past date
   * **Title:** Electricity Bill | **Amount:** $95.50 | **Date:** Select today
   * **Title:** Netflix Subscription | **Amount:** $15.99 | **Date:** Select last month
3. Use the **Export to PDF** button locally in the top right dashboard and print reports across different dates. 

## 🧠 Code Quality and Notes
- **Zustand Store (`src/store/index.ts`)**: Centralizes async logic to fetch datasets and sum daily/monthly metrics directly via SQLite standard SQL (`SUM()` overrides). 
- **Offline First**: All images and resources are bundled. `initDB` securely bootstraps WAL journal modes ensuring write ahead logs handle concurrent operations beautifully seamlessly. 

Enjoy your secure, simple, entirely offline personal finance mobile utility!
