#!/usr/bin/env bash
echo "Before ..."
export COMPOSE_DOCKER_CLI_BUILD=0
echo "WORKDIR: $WORKDIR"
echo "Buildkit disabled ..."
docker build --tag "za-zcc-integration-app" --secret "id=zoom-pypi,src=$DOCKER_SECRET_PYTHON" -f  Dockerfile .
echo "Docker build end ..."

echo "After ..."
