# Forum

1. Firebase console: create a project, enable Authentication (Email/Password and Google) and Firestore.
2. Copy `.env.example` to `.env.local`. Web config comes from Project settings > General;
   the client email and private key from Project settings > Service accounts > Generate new private key.
3. Add your Cloudinary cloud name, API key and secret.
4. Deploy rules and index: `npx firebase-tools deploy --only firestore --project YOUR_PROJECT_ID`
5. `npm install && npm run dev` (Node 20.9+), then open http://localhost:3000

To moderate, put your Firebase user UID in `ADMIN_UIDS` (comma-separated).
When deploying, add your domain under Authentication > Settings > Authorized domains.
