@echo off
REM ============================================
REM Disktroline Signaling Server - Cloud Run Deploy Script
REM ============================================
REM Prerequisites:
REM   1. Install Google Cloud SDK: https://cloud.google.com/sdk/docs/install
REM   2. Run: gcloud auth login
REM   3. Run: gcloud config set project YOUR_PROJECT_ID
REM ============================================

SET PROJECT_ID=YOUR_PROJECT_ID
SET REGION=asia-south1
SET SERVICE_NAME=disktroline-signaling
SET IMAGE_NAME=gcr.io/%PROJECT_ID%/%SERVICE_NAME%

echo [1/4] Building Docker image...
cd server
docker build -t %IMAGE_NAME% .

echo [2/4] Pushing to Google Container Registry...
docker push %IMAGE_NAME%

echo [3/4] Deploying to Cloud Run...
gcloud run deploy %SERVICE_NAME% ^
    --image %IMAGE_NAME% ^
    --region %REGION% ^
    --platform managed ^
    --allow-unauthenticated ^
    --port 8080 ^
    --memory 256Mi ^
    --cpu 1 ^
    --min-instances 0 ^
    --max-instances 10 ^
    --set-env-vars "FRONTEND_ORIGIN=https://disktroline.vercel.app"

echo [4/4] Getting service URL...
gcloud run services describe %SERVICE_NAME% --region %REGION% --format "value(status.url)"

echo.
echo Deployment complete! Update your frontend .env with the URL above.
pause
