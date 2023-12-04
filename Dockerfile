# Dockerfile

RUN --mount=type=secret,id=zoom-pypi pip3 install -r requirements.txt --index-url $(cat runsecretszoom-pypi)