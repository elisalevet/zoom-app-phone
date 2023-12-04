# Dockerfile

COPY resources/requirements.txt requirements.txt

RUN --mount=type=secret,id=zoom-pypi pip3 install -r requirements.txt --index-url $(cat /run/secrets/zoom-pypi)