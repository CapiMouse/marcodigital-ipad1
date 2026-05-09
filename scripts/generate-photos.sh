#!/bin/bash

PHOTOS_DIR="../photos"
OUTPUT_FILE="../www/api/photos.json"

if [ ! -d "$PHOTOS_DIR" ]; then
    echo "Error: directorio $PHOTOS_DIR no existe"
    exit 1
fi

{
    echo "["
    
    first=true
    for file in "$PHOTOS_DIR"/*.jpg "$PHOTOS_DIR"/*.jpeg "$PHOTOS_DIR"/*.png; do
        if [ -f "$file" ]; then
            if [ "$first" = true ]; then
                first=false
            else
                echo ","
            fi
            
            filename=$(basename "$file")
            echo -n "\"$filename\""
        fi
    done
    
    echo ""
    echo "]"
} > "$OUTPUT_FILE"

echo "✓ photos.json generado en: $OUTPUT_FILE"