# Privacy form answers (Apple + Google)

Apple and Google both ask what data your app collects. For VitalTrend the honest answer is
**"No data collected"**. This page explains why, so you can answer confidently.
The exact wording in the consoles changes from time to time, so read each question as you go.

---

## Double-check: is "No data collected" really true?

Both stores define **"collected"** as data that leaves the phone and reaches **you, the developer**,
or a company working for you (analytics, ads, crash reporting, a server).

| Possible leak | VitalTrend | Why it's fine |
|---|---|---|
| Our own server or database online | None | Readings are saved in SQLite **on the phone only** (`src/db/database.ts`). |
| Analytics / crash-reporting SDK (Firebase, Sentry, etc.) | None installed | Check `package.json`: there are none. **Don't add any** without updating these forms. |
| Ads / tracking | None | No ad SDK, no advertising ID. |
| Over-the-air updates (`expo-updates`) | Not installed | It would contact Expo's servers. Left out on purpose. |
| Push notifications (which need a push token sent to a server) | Not used | The reminder is a **local** notification scheduled on the phone. No push token is requested. |
| PDF "Share with my doctor" | User-initiated | The app only hands the file to the phone's share sheet. **The user** picks where it goes. The app never transmits it. |
| Privacy policy link | Opens the browser | Opening a web page isn't the app collecting data. |
| Crash reports from Apple / Google themselves | Not by you | These are collected by the OS maker with the user's permission and shown in your console. They are not counted as data your app collects. |

**Rule to remember:** if you ever add analytics, crash reporting, a backend, accounts, cloud sync or
`expo-updates`, these answers change. Update both forms *before* releasing that version.

---

## Apple: App Privacy ("nutrition label")

App Store Connect → your app → **App Privacy**

1. **Privacy Policy URL:** `https://dearth124.github.io/vitaltrend/privacy.html`
2. **"Do you or your third-party partners collect data from this app?"** → **No, we do not collect data from this app.**
3. Result shown on the store: **"Data Not Collected."**

The app also ships an Apple **privacy manifest** (set in `app.config.ts` → `ios.privacyManifests`),
which says: no tracking, no collected data types, and lists the standard system APIs that React Native uses.

---

## Google Play: Data safety form

Play Console → your app → **Policy and programs → App content → Data safety**

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **No** |
| (If asked) Is all of the user data collected by your app encrypted in transit? | Not applicable: nothing is collected. |
| (If asked) Do you provide a way for users to request that their data is deleted? | Not required when nothing is collected. You can still mention in-app deletion: Settings → Delete all my data. |
| Privacy policy URL | `https://dearth124.github.io/vitaltrend/privacy.html` |

Result shown on the store: **"No data collected"** and **"No data shared with third parties."**

---

## Other Play Console "App content" items

| Item | Answer |
|---|---|
| Ads | **No, my app does not contain ads** |
| App access | **All functionality is available without special access** (no login) |
| Target audience | **18 and over** (only). Not designed for children. |
| Content rating (IARC questionnaire) | Category: Reference / Health. Answer **No** to violence, sexual content, gambling, drugs, user interaction and location sharing. |
| News app | No |
| Government app | No |
| Financial features | None |
| Health apps | See `store/health-and-review-notes.md` |
