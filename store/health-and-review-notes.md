# Health app rules: Google Play and Apple

Health apps get extra attention from both stores. This page covers what each one asks and how VitalTrend meets it.
**This isn't legal advice.** If you ever market the app as diagnosing or predicting disease, get advice from someone
who knows medical device rules (for example, the US FDA), because that can turn an app into a regulated medical device.

---

## What keeps VitalTrend on the safe side

- **Manual entry only.** The user types numbers from their own meter or cuff. The app does **not** claim to measure anything with the phone's camera or sensors (both stores reject that).
- **Published categories, not predictions.** Readings are sorted using ADA and AHA categories. There's no "% chance of a heart attack" and no "you have diabetes".
- **Disclaimers:** on first launch (must tap "I understand"), in Settings, at the bottom of Home and in the PDF.
- **Emergencies:** very high or low readings show a full-screen message that says to call emergency services (no number is shown, so it is correct in every country).
- **No data leaves the phone.**

In the US, the FDA generally treats apps that only help people **log, track and trend** their own health numbers as low risk
(see FDA guidance on "Policy for Device Software Functions and Mobile Medical Applications").
Keep the store listing worded the same way: **track, see trends, learn, share with your doctor**.
**Avoid** "diagnose", "detect", "predict", "treat" or "clinically proven".

---

## Google Play: Health apps declaration

Play Console → **Policy and programs → App content → Health apps**

Google shows a list of health features and asks you to tick the ones your app has. Tick only what matches. For VitalTrend:

| Feature on Google's list (wording may vary) | Tick? | Why |
|---|---|---|
| Disease and condition management (e.g., tracking blood pressure or blood sugar) | **Yes** | Core feature |
| Medical: clinical decision support / diagnosis | **No** | The app doesn't diagnose |
| Medication and treatment management | No | |
| Activity, fitness, sleep, nutrition, period tracking, mental health | No | |
| Health research | No | |
| Uses Health Connect | **No** | VitalTrend doesn't read or write Health Connect |
| Is the app a regulated medical device? | **No** | Tracking and education only |

Also:
- **Store listing:** the first lines of the full description should include the disclaimer (see `store/listing.md`).
- **Privacy policy** must be linked in the console **and** inside the app (Settings → About → Privacy policy). ✓
- Google may ask for a **developer contact email** and, for organizations, a D-U-N-S number. A personal account needs ID verification.

---

## Apple: App Review Guidelines that apply

| Guideline | What it says (short) | How VitalTrend meets it |
|---|---|---|
| **1.4.1** Physical harm: medical apps | Medical apps must be clear about data and methods, and remind users to check with a doctor. Apps can't claim to measure BP or blood sugar with phone sensors. | Disclaimers everywhere. Sources cited in `src/config/thresholds.ts` and in the PDF. Manual entry only. |
| **5.1.1** Data collection and storage | A privacy policy link is required in App Store Connect and inside the app. | ✓ Both. |
| **5.1.3** Health and health research | Health data must not be used for ads or data mining, and must not be stored in iCloud by the app. | No ads and no data mining. The app doesn't use iCloud APIs; data is in the app's private storage. (The user's own device backup may include it, like any app.) |
| **2.1** App completeness | The reviewer must be able to use every feature. | No login needed. Sample data is behind tapping "Version" 5 times; explain this in the review notes below. |
| **4.2** Minimum functionality | Apps must be more than a website. | Native app with offline storage, charts, PDF and reminders. ✓ |

### Category and age rating
- **Primary category:** Health & Fitness. (You *can* pick Medical, but Health & Fitness matches a tracking app and invites fewer questions.)
- **Age rating questionnaire:** answer "None" to everything except any question about **medical or treatment information**. Answer that one honestly (the app shows general health education). Expect a 12+ or similar rating; that's fine.

### Review notes (paste into App Store Connect → App Review Information → Notes)

```
VitalTrend is a simple, offline tracker for blood sugar and blood pressure, designed for older adults.
- No account or login is needed.
- All data is stored only on the device. Nothing is sent to any server.
- Readings are typed in by the user from their own meter or BP cuff. The app does not measure anything.
- Categories follow published ADA (blood sugar) and AHA (blood pressure) ranges. The app does not diagnose.
- To see the app with data: Settings tab > tap "Version 1.0.0" 5 times > "Add sample readings".
- To see a safety alert: Add tab > type top number 185 and bottom number 95 > Save.
```
