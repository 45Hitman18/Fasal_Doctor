# Fasal Doctor Deployment Guide (Vercel)

This project is now prepared for deployment on Vercel. Follow these steps to get your AI-Powered Crop Diagnostic system live.

## 1. Prerequisites
- A [Vercel](https://vercel.com) account.
- A [Groq](https://console.groq.com) API Key (for AI Vision functionality).
- A Database (Vercel Postgres is recommended).

## 2. Prepare for Deployment
The project structure has been adjusted to support Vercel's Serverless Functions:
- **Backend**: Located in `/api` (powered by FastAPI).
- **Frontend**: Located in `/frontend` (powered by Next.js).
- **Configuration**: Managed by `vercel.json` in the project root.

## 3. Environment Variables
You MUST set the following environment variables in your Vercel Project Settings:

| Variable | Description | Example |
|----------|-------------|---------|
| `GROQ_API_KEY` | Your Groq API Key | `gsk_...` |
| `DATABASE_URL` | Your Postgres Connection String | `postgres://user:pass@host:port/db` |
| `NEXT_PUBLIC_API_URL` | Set to `/api` for internal routing | `/api` |
| `DEFAULT_ADMIN_EMAIL` | Admin login email | `admin@fasaldoctor.com` |
| `DEFAULT_ADMIN_PASSWORD`| Admin login password | `admin123` |
| `JWT_SECRET` | Secret key for auth | `your-secret-key` |

## 4. Deployment Steps
### Option A: Using Vercel CLI (Recommended)
1. Open your terminal in the `fasal-doctor` directory.
2. Run `vercel login` if you haven't already.
3. Run `vercel` to start the deployment process.
4. When prompted for the "Root Directory", select the **project root** (where `vercel.json` is located).
5. Add your Environment Variables when prompted or in the dashboard.
6. Run `vercel --prod` for the final production link.

### Option B: Using GitHub Integration
1. Push this project to a GitHub repository.
2. Connect the repository to Vercel.
3. In the project settings, ensure the **Root Directory** is set to `fasal-doctor`.
4. Add the Environment Variables listed above.
5. Deploy!

## 5. Important Notes
- **Persistence**: SQLite is NOT supported on Vercel. You **must** provide a `DATABASE_URL` for a Postgres database. Vercel provides a built-in Postgres service you can use.
- **WebSockets**: Real-time updates via WebSockets are currently disabled for Vercel compatibility. The app will function normally but without instant dashboard updates.
- **Image Uploads**: Images are temporarily saved to `/tmp`. For long-term storage, it is recommended to integrate Vercel Blob or AWS S3.
