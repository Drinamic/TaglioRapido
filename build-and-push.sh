#!/bin/bash
set -e

APP=$1

if [ -z "$APP" ]; then
  echo "Usage: $0 <backend|frontend>"
  exit 1
fi

# Legge la versione dal package.json corretto
VERSION=$(node -e "console.log(require('./$APP/package.json').version)")

echo "Building $APP version $VERSION..."

docker build \
  --platform linux/arm64 \
  -t drinamic/taglio-rapido-$APP:$VERSION-arm64 \
  -t drinamic/taglio-rapido-$APP:latest-arm64 \
  ./$APP

docker push drinamic/taglio-rapido-$APP:$VERSION-arm64
docker push drinamic/taglio-rapido-$APP:latest-arm64

echo "$APP build & push done."
