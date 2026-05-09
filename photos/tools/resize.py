import os
import re
from PIL import Image

INPUT_DIR = "../"
OUTPUT_DIR = "../resized"
WIDTH = 800
HEIGHT = 600
QUALITY = 80

if not os.path.exists(OUTPUT_DIR):
    os.makedirs(OUTPUT_DIR)

last_number = 0
for filename in os.listdir(OUTPUT_DIR):
    match = re.match(r'photo-(\d+)\.jpg', filename)
    if match:
        num = int(match.group(1))
        if num > last_number:
            last_number = num

extensions = ('.jpg', '.jpeg', '.png')
count = 0

for filename in sorted(os.listdir(INPUT_DIR)):
    if filename.lower().endswith(extensions):
        input_path = os.path.join(INPUT_DIR, filename)

        if not os.path.isfile(input_path):
            continue

        last_number = last_number + 1
        new_name = "photo-%03d.jpg" % last_number
        output_path = os.path.join(OUTPUT_DIR, new_name)

        img = Image.open(input_path)
        img = img.convert('RGB')
        img.thumbnail((WIDTH, HEIGHT), Image.LANCZOS)
        img.save(output_path, 'JPEG', quality=QUALITY)

        size_kb = os.path.getsize(output_path) / 1024
        print("OK: %s -> %s (%.0f KB)" % (filename, new_name, size_kb))
        count = count + 1

print("\n%d fotos procesadas. Ultimo numero: photo-%03d.jpg" % (count, last_number))