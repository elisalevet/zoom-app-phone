#!/usr/bin/env bash
echo "Before ..."
docker build --tag "za-zcc-integration-app" --secret "id=zoom-pypi,src=$DOCKER_SECRET_PYTHON" -f  $WORKDIR/Dockerfile .
echo "After ..."
