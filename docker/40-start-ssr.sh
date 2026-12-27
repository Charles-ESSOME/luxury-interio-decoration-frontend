#!/bin/sh
# Lancé par l'image nginx avant son démarrage : garde le rendu serveur en marche.
# S'il s'arrête, nginx sert la version navigateur en attendant la relance.
(
  while true; do
    PORT=4000 node /app/server/server.mjs
    echo "Rendu serveur arrêté, relance dans 2 s" >&2
    sleep 2
  done
) &
