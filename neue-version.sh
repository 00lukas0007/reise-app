#!/bin/sh
# Vor jedem Hochladen ausführen: erhöht die Nummer, an der offene Geräte eine neue Fassung erkennen.
cd "$(dirname "$0")" && n=$(( $(cat version.txt) + 1 )) && echo $n > version.txt && sed -i -E "s/\?v=[0-9]+/?v=$n/g; s/data-v=\"[0-9]+\"/data-v=\"$n\"/" index.html && echo "Version $n"
