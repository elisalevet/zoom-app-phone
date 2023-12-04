#!/usr/bin/env bash
echo "Before ..."
export DOCKER_BUILDKIT=0
export COMPOSE_DOCKER_CLI_BUILD=0
echo "Buildkit disabled ..."
docker build --tag "za-zcc-integration-app" --secret "id=zoom-pypi,src=$DOCKER_SECRET_PYTHON" -f  $WORKDIR/ci/Dockerfile .
echo "Docker build end ..."

echo "After ..."
