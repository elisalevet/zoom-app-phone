#!/usr/bin/env bash
echo "Before ..."
export COMPOSE_DOCKER_CLI_BUILD=0
export AUTH0_CLIENT_ID="acid"
echo "WORKDIR: $WORKDIR"
echo "DOCKER_SECRET_PYTHON:" $DOCKER_SECRET_PYTHON
echo "Buildkit disabled ..."
#docker build --tag "za-zcc-integration-app" -f  Dockerfile .
docker-compose build
echo "Docker build end ..."

echo "After ..."
