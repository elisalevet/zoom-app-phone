#!/usr/bin/env bash
echo "Before ..."
DOCKER_BUILDKIT=1 docker build --tag "za-zcc-integration-app" --secret "id=zoom-pypi,src=$DOCKER_SECRET_PYTHON" -f  $WORKDIR/ci/Dockerfile .
echo "After ..."
