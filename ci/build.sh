#!/usr/bin/env bash
echo "Before ..."
export COMPOSE_DOCKER_CLI_BUILD=0
export AUTH0_CLIENT_ID="acid"
export WORKDIR=$(pwd)

echo "WORKDIR:" $WORKDIR
echo "DOCKER_SECRET_PYTHON:" $DOCKER_SECRET_PYTHON
echo "AUTH0_CLIENT_ID:" $AUTH0_CLIENT_ID

echo "Buildkit disabled ..."
#docker build --tag "za-zcc-integration-app" -f  Dockerfile .
docker build -f  $WORKDIR/frontend/Dockerfile .
#docker build -f  Dockerfile .

echo "Docker build end ..."

echo "After ..."
