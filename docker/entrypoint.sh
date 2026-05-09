#!/bin/sh

cd /usr/share/nginx/html/api

echo "[" > photos.json

first=true
for file in /usr/share/nginx/html/photos/*.jpg /usr/share/nginx/html/photos/*.jpeg /usr/share/nginx/html/photos/*.png; do
    if [ -f "$file" ]; then
        if [ "$first" = true ]; then
            first=false
        else
            echo "," >> photos.json
        fi
        filename=$(basename "$file")
        printf '"%s"' "$filename" >> photos.json
    fi
done

echo "" >> photos.json
echo "]" >> photos.json

echo "✓ photos.json generado"

nginx -g "daemon off;"