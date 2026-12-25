# Commons forum

1. Firebase: create a project, add a web app, enable Email/Password and Google sign-in, create a Firestore database.
2. Project settings > Service accounts: generate a private key.
3. Cloudinary: copy the cloud name, API key and secret.
4. `cp .env.example .env.local` and fill it in.
5. `npx firebase-tools login`, then `npx firebase-tools deploy --only firestore --project YOUR_ID`
6. `npm install && npm run dev`

Admin panel: set `ADMIN_UIDS` to your user ID (Firebase console > Authentication), restart, then open `/admin`. Admins can grant the moderator or admin role to others.

Posts: members add images (JPG, PNG, WebP or GIF, up to 5 MB) and videos (MP4, WebM or MOV, up to 40 MB) with the editor’s Media button, or by pasting or dropping them. Files are uploaded to Cloudinary.

Site identity: under `/admin/settings`, admins can set the description, favicon (PNG, 256×256 or 512×512) and Open Graph image (PNG or JPG, 1200×630). Images are uploaded to Cloudinary; press “Save settings” to apply them.

Appearance: admins can change colors, typeface, thread layout, card style and the home banner under `/admin/appearance`, with a live preview. Typefaces other than “Device fonts” load from Google Fonts.

When deploying, set the same variables on your host and add the domain to Firebase Auth's authorized domains.
