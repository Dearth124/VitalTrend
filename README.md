# VitalTrend

A simple blood sugar and blood pressure tracker for older adults.
Big text, big buttons, no account, and all data stays on the phone.
Built with **React Native + Expo + TypeScript**, for **iPhone and Android** from one codebase.

> VitalTrend is for tracking and education only. It does not diagnose, treat, or replace your doctor.

This guide assumes you're new to all of this. Do the parts in order. Commands go in **PowerShell**
(or the terminal in VS Code), opened **in this project folder**.

---

## Contents

1. [Install the tools (one time)](#1-install-the-tools-one-time)
2. [Run it on your phone with Expo Go](#2-run-it-on-your-phone-with-expo-go)
3. [Run the automatic tests](#3-run-the-automatic-tests)
4. [Test like a real user](#4-test-like-a-real-user)
5. [Put the privacy policy online](#5-put-the-privacy-policy-online-github-pages)
6. [Create the developer accounts](#6-create-the-developer-accounts)
7. [Build the app with EAS](#7-build-the-app-with-eas)
8. [Submit to the stores](#8-submit-to-the-stores)
9. [Releasing an update later](#9-releasing-an-update-later)
10. [Where things live in the code](#10-where-things-live-in-the-code)
11. [If something goes wrong](#11-if-something-goes-wrong)

---

## 1. Install the tools (one time)

1. **Node.js** runs the developer tools:
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
2. **Git** saves versions of your code and is needed for GitHub:
   ```powershell
   winget install Git.Git
   ```
3. **Close and reopen** PowerShell, then check that both worked:
   ```powershell
   node --version
   git --version
   ```
4. In this project folder, download the libraries the app uses. This takes a few minutes the first time:
   ```powershell
   npm install
   ```
5. Line up library versions with your Expo version (safe to run any time):
   ```powershell
   npx expo install --fix
   ```

Optional but nice: [VS Code](https://code.visualstudio.com/) for reading and editing the code.

---

## 2. Run it on your phone with Expo Go

**Expo Go** is a free app that runs your project on a real phone without building anything.

1. Install **Expo Go** from the App Store (iPhone) or Play Store (Android).
2. Make sure your **phone and computer are on the same Wi-Fi**.
3. Start the project:
   ```powershell
   npx expo start
   ```
4. A QR code appears.
   - **iPhone:** open the **Camera** app, point it at the QR code and tap the banner.
   - **Android:** open **Expo Go** and tap **Scan QR code**.
5. The app opens. When you save a code change, the phone updates by itself.

**Run it in a web browser instead** (quick look on your computer):
```powershell
npm run web
```
Then open http://localhost:8081. On the web, the date and time pickers are the browser's own, the PDF opens in a
new tab for printing, and daily reminders aren't available (they need the phone app). Readings are saved in that browser.

**Update the public website:** https://dearth124.github.io/VitalTrend/ opens the web version of the app, built into `docs/`.
The information and support page is `docs/about.html`.
After changing the app, run this, then commit and push:
```powershell
npm run build:site
```

**Tips**
- If the phone can't connect (office or school Wi-Fi often blocks it), stop with `Ctrl+C` and run `npx expo start --tunnel`.
- If Expo Go says the project's **SDK is incompatible**, upgrade the project to match your Expo Go:
  ```powershell
  npx expo install expo@latest
  ```
  ```powershell
  npx expo install --fix
  ```
- To see the welcome screens again, remove the project from Expo Go (long-press it) and open it again.
- To fill the app with demo data: **Settings → tap "Version" 5 times → Add sample readings**.

---

## 3. Run the automatic tests

The tests check every medical rule (including boundary numbers like 99/100/125/126 and 119/80, 130/79, 181/90),
the input checks, the charts, the PDF report and more.

```powershell
npm test
```

You want to see every line say **PASS**. Run this after any change to `src/config/thresholds.ts` or `src/logic/`.

To check the TypeScript types too:
```powershell
npm run typecheck
```

---

## 4. Test like a real user

Do these on at least **one small Android phone** and **one iPhone**:

- [ ] **Largest text:** iPhone: Settings → Accessibility → Display & Text Size → Larger Text (slide all the way). Android: Settings → Display → Font size (largest). Also try the app's own **Extra large** setting. Nothing should be cut off; screens should scroll.
- [ ] **Screen reader:** turn on **VoiceOver** (iPhone) or **TalkBack** (Android). Every button should say what it does, and charts should read a sentence.
- [ ] **Offline:** turn on airplane mode. Everything should still work.
- [ ] **Empty app:** a fresh install shows friendly "no readings yet" messages and doesn't crash.
- [ ] **Safety alerts:** BP 185/95 → full-screen "call emergency services" message. Sugar 60 → low sugar screen. Sugar 320 → "contact your doctor today".
- [ ] **Mistakes:** BP 80/120 → "Did you switch them?" Sugar 700 → error.
- [ ] **Delete + Undo** in History, **Edit** a reading.
- [ ] **PDF:** Settings → Share with my doctor → open the PDF and check it.
- [ ] **Reminder:** turn it on for 2 minutes from now and lock the phone.

---

## 5. Put the privacy policy online (GitHub Pages)

Both stores require a privacy policy **web link**. The page is ready in `docs/privacy.html`.

1. The contact email (vitaltrend.privatepolicy@gmail.com) is already filled in `docs/privacy.html`, `docs/index.html` and `store/privacy-policy.md`.
2. Create a free account at [github.com](https://github.com), then click **New repository** and name it **`vitaltrend`**. Choose Public.
3. In this project folder, upload your code (GitHub shows these same commands after you create the repository):
   ```powershell
   git init
   ```
   ```powershell
   git add .
   ```
   ```powershell
   git commit -m "VitalTrend 1.0.0"
   ```
   ```powershell
   git branch -M main
   ```
   ```powershell
   git remote add origin https://github.com/Dearth124/VitalTrend.git
   ```
   ```powershell
   git push -u origin main
   ```
4. On GitHub: your repository → **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main**, folder **/docs** → **Save**.
5. After a minute, your policy is at `https://dearth124.github.io/VitalTrend/privacy.html`. Open it to check.
6. Put that address in **`src/config/app.ts`** (`PRIVACY_POLICY_URL`) and in `store/listing.md` and `store/privacy-forms.md`.

---

## 6. Create the developer accounts

### Apple Developer Program ($99 per year)
1. You need an **Apple ID with two-factor authentication** turned on.
2. Go to [developer.apple.com/programs/enroll](https://developer.apple.com/programs/enroll) and enroll as an **Individual** (simplest). Enrolling as a company needs a free D-U-N-S number and takes longer.
3. Pay the fee. Approval usually takes from a few hours to 2 days.
4. You don't need a Mac: EAS builds the iPhone app in the cloud.

### Google Play Console ($25, one time)
1. Go to [play.google.com/console/signup](https://play.google.com/console/signup) and sign in with a Google account.
2. Choose a **Personal** account (or Organization if you have a company), pay the fee and complete **identity verification**.
3. **Important for new personal accounts:** before you can publish to everyone, Google requires a **closed test with at least 12 testers for 14 days in a row**. Line up friends and family early (they need Android phones and a Google account). Check the Play Console for the current rule, as it changes from time to time.

### Expo account (free)
Sign up at [expo.dev/signup](https://expo.dev/signup). EAS uses it to run your builds.

---

## 7. Build the app with EAS

**EAS Build** turns your code into real store files in the cloud:
an **`.aab`** for Google Play and an **`.ipa`** for Apple.

1. Install the EAS tool and log in:
   ```powershell
   npm install -g eas-cli
   ```
   ```powershell
   eas login
   ```
2. Link this project to your Expo account (one time):
   ```powershell
   eas init
   ```
   Because this project uses `app.config.ts`, EAS can't save the **project ID** by itself. It prints the ID instead.
   Open `app.config.ts`, find the comment that mentions `eas init`, and add this line in its place (with your ID):
   ```ts
   extra: { eas: { projectId: 'your-project-id-here' } },
   ```
3. **(Optional) A test build for Android phones:** gives you an `.apk` you can install directly:
   ```powershell
   eas build -p android --profile preview
   ```
4. **The real Android build (for Google Play):**
   ```powershell
   eas build -p android
   ```
   The first time, say **Yes** when it offers to create a **keystore** (your app's signing key). EAS keeps it safe for you. **Never lose it.**
5. **The real iPhone build (for the App Store):**
   ```powershell
   eas build -p ios
   ```
   Log in with your Apple Developer account when asked, and let EAS create the **certificates and provisioning profile** for you.
6. Each build takes about 10–30 minutes. Watch progress at [expo.dev](https://expo.dev) → your project → Builds. When it finishes, there's a download link.

Build numbers go up automatically each time (`"autoIncrement": true` in `eas.json`).

---

## 8. Submit to the stores

Have these ready first:
- Store text: **`store/listing.md`**
- Privacy form answers: **`store/privacy-forms.md`**
- Health rules and Apple review notes: **`store/health-and-review-notes.md`**
- Store graphics: **`assets/store/`** (Google feature graphic and 512px icon)
- Screenshots: follow the checklist in `store/listing.md`

### Google Play
1. In Play Console: **Create app** → name **VitalTrend**, App, Free.
2. Fill in **Policy → App content**: privacy policy, ads (none), app access (no login), target audience (18+), content rating, **Data safety** and **Health apps**. The answers are in `store/`.
3. Fill in the **Main store listing**: text, icon, feature graphic and screenshots.
4. **Your first upload has to be done by hand** (Google's rule): download the `.aab` from your EAS build, then go to **Testing → Closed testing → Create release** and upload it. Add your testers' emails.
5. After the 14-day test with 12+ testers, apply for **Production access** in the Dashboard, then create a production release.
6. **Later uploads can use EAS:**
   ```powershell
   eas submit -p android
   ```
   The first time, it asks for a **Google service account key** (a JSON file). Expo's guide shows how to create one: [docs.expo.dev/submit/android](https://docs.expo.dev/submit/android/).

### Apple App Store
1. Upload your latest iOS build:
   ```powershell
   eas submit -p ios
   ```
   It logs into App Store Connect, creates the app record if needed, and uploads the build to **TestFlight**.
2. Wait for the "processing" email (about 10–30 minutes). Install **TestFlight** on your iPhone and test the real build.
3. In [App Store Connect](https://appstoreconnect.apple.com) → your app:
   - **App Information:** category **Health & Fitness**, age rating questionnaire
   - **App Privacy:** privacy policy URL and **"Data Not Collected"**
   - **Version page:** screenshots (6.9-inch iPhone), description, keywords, support URL, then choose your build
   - **App Review Information:** paste the notes from `store/health-and-review-notes.md`
4. Click **Add for Review → Submit**. Review usually takes 1–3 days. If Apple asks a question, answer politely in App Store Connect.

---

## 9. Releasing an update later

1. Make your changes and run `npm test`.
2. Raise **`version`** in `app.config.ts` (for example `1.0.0` → `1.0.1`).
3. Build and submit again:
   ```powershell
   eas build -p all
   ```
   ```powershell
   eas submit -p android
   ```
   ```powershell
   eas submit -p ios
   ```
4. If you add **anything** that sends data off the phone (analytics, crash reporting, accounts, cloud sync), **update the privacy policy and both store privacy forms first**.

---

## 10. Where things live in the code

| Path | What's in it |
|---|---|
| `app/` | Screens. Each file is one screen. `(tabs)/` holds the 4 bottom tabs (Home, Add, History, Settings). |
| `app/onboarding.tsx` | The 3 welcome screens on first launch |
| `app/alert.tsx` | Full-screen safety alert ("call emergency services") |
| `src/config/thresholds.ts` | **Every medical number**, with ADA/AHA sources. Change numbers **only** here. |
| `src/config/app.ts` | Privacy policy link and disclaimer text |
| `src/logic/` | The math: classify readings, risk cards, input checks, BMI, charts, profile |
| `src/content/` | Every sentence shown on risk cards, alerts and chart summaries |
| `src/components/` | Building blocks: big buttons, number fields, cards, charts |
| `src/db/` | The on-phone SQLite database |
| `src/pdf/` | The doctor report |
| `src/notifications/` | The daily reminder |
| `__tests__/` | Automatic tests (`npm test`) |
| `assets/` | Icons and splash screen (drawn by `scripts/make-icons.ps1`) |
| `store/` | Store listing, privacy form answers, health declaration notes |
| `docs/` | The privacy policy web page (for GitHub Pages) |

---

## 11. If something goes wrong

| Problem | Try this |
|---|---|
| `npm` or `node` "not recognized" | Close and reopen PowerShell after installing Node. |
| Expo Go: "SDK incompatible" | `npx expo install expo@latest`, then `npx expo install --fix` |
| Red error screen about a library version | `npx expo install --fix`, then restart with `npx expo start -c` (the `-c` clears the cache) |
| Something just seems wrong with the setup | `npx expo-doctor` checks for common problems |
| Phone can't find the computer | Same Wi-Fi? Try `npx expo start --tunnel` |
| EAS build failed | Open the build on expo.dev and read the red lines in the log. Usually it's a version mismatch: run `npx expo install --fix` and build again. |
| Reminder doesn't show | Check the phone's Settings → Notifications → VitalTrend (or Expo Go while testing) is allowed. |
