#!/bin/bash

# Falls du Proxy Probleme hast, kannst du mit diesem Skript die Proxy-Umgebungsvariablen für die aktuelle Shell-Session entfernen.
# Betrifft vor allem Swisscom Lernende

unset NO_PROXY HTTP_PROXY HTTPS_PROXY ALL_PROXY
unset no_proxy http_proxy https_proxy all_proxy
