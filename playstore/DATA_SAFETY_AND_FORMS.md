# Play Console answers (Spends)

Check each answer against the final app before you submit. You are the one who certifies them.

## Data safety
- Does the app collect or share any of the required user data types? **No** for data collected by Spends. Everything stays on the device and no server receives it.
- Voice entry (optional) uses the device's speech service. Spends never receives or stores the audio. If you want to be extra cautious, you can declare: Audio > Voice or sound recordings > Collected = No, because it is processed by the device's speech service and not sent to your servers. Declare it if Google Play review asks.
- Is all user data encrypted in transit? Not applicable (no data leaves the device).
- Can users request that data be deleted? Data is only on the device. Use **Erase all data** in the You screen, or clear app storage.
- Data deletion URL: not required because no data is collected by you.

## App content
- Privacy policy: https://YOUR-DOMAIN/privacy.html
- Ads: **No**
- App access: **All functionality is available without special access** (the in-app sign-in is optional and local)
- Target audience: **18 and over**
- News app: No. Government app: No. Health app: No.
- Content rating (IARC questionnaire): no violence, no sexual content, no user-generated content shared with others, no gambling, no location sharing. Expect "Everyone".
- Financial features declaration: choose the option that fits a personal finance **tracking** tool. Spends does not offer loans, payments, banking, investing or advice. Read each option in the form and pick the closest.
- Permissions the app asks for: Notifications (reminders and due alerts, optional). Microphone is requested by the browser engine only when you use voice entry.

## Testing requirement
Personal developer accounts created after November 2023 must run a **closed test with at least 12 testers for 14 days** before you can apply for production. Plan for this.
