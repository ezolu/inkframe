# The three browsers, with the same fonts and libraries on every computer. The
# version is the one tests/package.json has: a browser and Playwright must match.
ARG PLAYWRIGHT
FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT}-noble
ENV HOME=/tmp
WORKDIR /repo/tests
