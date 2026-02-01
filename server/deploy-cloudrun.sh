#!/bin/bash
# ============================================
# Disktroline Signaling Server - Cloud Run Deploy Script
# ============================================
# Prerequisites:
#   1. Install Google Cloud SDK
#   2. Run: gcloud auth login
#   3. Run: gcloud config set project YOUR_PROJECT_ID
# ============================================

PROJECT_ID="YOUR_PROJECT_ID"
REGION="asia-south1"
SERVICE_NAME="disktroline-signaling"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

echo "[1/4] Building Docker image..."
cd server
docker build -t $IMAGE_NAME .

echo "[2/4] Pushing to Google Container Registry..."
docker push $IMAGE_NAME

echo "[3/4] Deploying to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
    --image $IMAGE_NAME \
    --region $REGION \
    --platform managed \
    --allow-unauthenticated \
    --port 8080 \
    --memory 256Mi \
    --cpu 1 \
    --min-instances 0 \
    --max-instances 10 \
    --set-env-vars "FRONTEND_ORIGIN=https://disktroline.vercel.app"

echo "[4/4] Getting service URL..."
gcloud run services describe $SERVICE_NAME --region $REGION --format "value(status.url)"

echo ""
echo "Deployment complete! Update your frontend .env with the URL above."
