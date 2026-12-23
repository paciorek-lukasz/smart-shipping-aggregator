#!/usr/bin/env bash
# Builds the API and web images for linux/amd64 and pushes them to ghcr.io/<account>.
#
#   publish-images.sh <github account> <tag>
#
# Run it from the repository root, logged in to the registry (docker login ghcr.io). The images are
# built for amd64 because the server is, whatever machine builds them (an Apple Silicon laptop is arm64).
# Make the packages public in GitHub (or give the cluster a pull secret), or the server cannot pull them.
set -euo pipefail

account="${1:?usage: publish-images.sh <github account> <tag>}"
tag="${2:?usage: publish-images.sh <github account> <tag>}"

docker buildx build --platform linux/amd64 --provenance=false --push -t "ghcr.io/${account}/shipping-api:${tag}" .
docker buildx build --platform linux/amd64 --provenance=false --push -t "ghcr.io/${account}/shipping-web:${tag}" web
echo "pushed ghcr.io/${account}/shipping-{api,web}:${tag}"
