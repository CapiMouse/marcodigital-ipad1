> 🇪🇸 [Leer en español](README.es.md)

# Digital Frame — iPad 1 Photo Slideshow

Project to repurpose an **iPad 1 (2010, iOS 5.1.1)** as a digital photo frame with automatic slideshow. Photos are served from a **Linux server** via a Docker container, and the iPad displays them fullscreen with smooth transitions every 5 seconds.

---

## Why this project

The iPad 1 is around 14 years old, no longer receives updates, and most apps stopped working long ago. However, its 9.7-inch screen is still perfect for displaying photos. Connected to a charger and loading a simple web page, it becomes a digital photo frame at no extra cost.

The main challenge is compatibility: Safari on iOS 5.1.1 only supports **JavaScript ES5** — no `fetch`, no `Promises`, no `async/await`, no arrow functions, no full `classList` support. All the code in this project is written with these limitations in mind.

---

## How it works

1. The Linux server serves a static HTML page inside a Docker container.
2. When the page loads, JavaScript makes an XHR request to `api/photos.json` to get the list of photos.
3. Every 5 seconds, the photo changes with a fade transition using `style.opacity` and `-webkit-transition`.
4. The next photo is preloaded in memory to avoid flickering.
5. The iPad, connected to the charger and on the same WiFi network, displays the slideshow continuously.

---

## Project structure

```
dashboard-ipad-fotos/
├── docker/
│   ├── Dockerfile              # Image based on nginx:alpine
│   ├── docker-compose.yml      # Container orchestration
│   ├── entrypoint.sh           # Generates photos.json on startup
├── www/
│   ├── index.html              # Main slideshow page
│   ├── css/
│   │   └── styles.css          # Styles (fullscreen, transitions)
│   ├── js/
│   │   └── slideshow.js        # Slideshow logic (pure ES5)
│   └── api/
│       └── photos.json         # Photo list (auto-generated)
├── photos/
│   └── tools/
│       └── resize.py           # Script to resize photos
├── scripts/
│   └── generate-photos.sh      # Generates photos.json from bash
└── README.md
```

---

## Requirements

- Any Linux server with Docker installed
- iPad 1 with iOS 5.1.1 (or any device with an older browser)
- Both devices connected to the same WiFi network
- Python 3 with Pillow installed (only for resizing photos)

---

## Installation

### 1. Clone the repository on your Linux server

```bash
git clone https://github.com/your-username/dashboard-ipad-fotos.git
cd dashboard-ipad-fotos
```

### 2. Create the photos folder on the server (choose any path you want)

```bash
mkdir -p ~/Desktop/data-photos/photos-ipad
```

Copy your photos into that folder. It's recommended to resize them first (see the section below with the explained code).

### 3. Start the container

```bash
cd docker
docker compose up -d --build
```

The container starts on port 8081. On startup, `entrypoint.sh` automatically generates the `photos.json` file with the list of available photos.

### 4. Access from the iPad

Open Safari on the iPad and go to:

```
http://[LINUX-SERVER-IP]:8081
```

---

## Fullscreen on the iPad

To remove Safari's bars and use the entire screen:

1. Open the page in Safari: `http://[SERVER-IP]:8081`
2. Tap the share button (square with arrow)
3. Select **"Add to Home Screen"**
4. Give it a name (e.g. "Digital Frame") and confirm
5. Open the app from the home screen icon

The site will open fullscreen without navigation bars thanks to the meta tag:

```html
<meta name="apple-mobile-web-app-capable" content="yes" />
```

---

## Resizing photos

The iPad 1 has only 256 MB of RAM. Large photos can cause Safari to crash. That's why the project includes a Python script that resizes photos to 800×600 pixels and compresses them to JPEG at 80% quality.

### Usage

```bash
pip install Pillow
```

1. Copy the original photos into `photos/tools/`
2. Run the script:

```bash
cd photos/tools
python3 resize.py
```

3. The resized photos are saved in the parent folder (`01.photos-ipad/`) with sequential names: `photo-001.jpg`, `photo-002.jpg`, etc.

The script detects existing photos and continues the numbering. If you already have `photo-015.jpg`, new ones will start from `photo-016.jpg`.

### Recommended size

| Property       | Value      |
| -------------- | ---------- |
| Resolution     | 800×600 px |
| Format         | JPEG       |
| Quality        | 80%        |
| Size per photo | 100-300 KB |

---

## Adding new photos

1. Copy the original photos into `photos/tools/`
2. Run `python3 resize.py` to resize them
3. Move the resized photos to `~/Desktop/data-photos/01.photos-ipad/` (the volume/directory you created as your photo storage)
4. Restart the container:

```bash
cd docker
docker compose down
docker compose up -d
```

The `entrypoint.sh` regenerates `photos.json` automatically on startup.

---

## Safari iOS 5.1.1 compatibility

All the code is written to work on a 2012 browser. Applied restrictions:

**JavaScript — ES5 only:**

- `var` instead of `const`/`let`
- Regular functions instead of arrow functions
- `XMLHttpRequest` instead of `fetch`
- `style.opacity` instead of `classList` (partial support on iOS 5)
- `setInterval` for the timer
- No Promises, async/await, or ES6 modules

**CSS — old WebKit compatible:**

- `-webkit-transition` for transitions
- No flexbox, no grid, no `object-fit`
- CSS 2.1 properties + basic transitions

**HTML:**

- iOS-specific meta tags (`apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`)
- Viewport configured with `user-scalable=no` to prevent accidental zooming

---

## Docker

The project uses two Docker files:

**Dockerfile** — Extends `nginx:alpine` by adding a custom entry script that generates the photo list before starting Nginx.

**docker-compose.yml** — Mounts two volumes: the `www/` folder as the web root and the photo folder on the Linux server into `/usr/share/nginx/html/photos`. The container listens on port 8081.

If you already have an Nginx Proxy Manager on your Linux server, you can set up a reverse proxy pointing to `localhost:8081`.

**entrypoint.sh** — Bash script that runs automatically every time the container starts. It scans the photo folder mounted as a volume, generates the `photos.json` file with the list of available images, and then starts Nginx. This ensures that when restarting the container, new photos are detected without manual intervention.

---

## Note about CLAUDE.md

This project includes a `CLAUDE.md` file designed for use with [Claude Code](https://docs.anthropic.com/en/docs/claude-code). This file provides Claude with the technical context and project constraints (especially Safari iOS 5.1.1 compatibility) so it can generate code consistent with the existing architecture. It doesn't guarantee a perfect result, but it's a good starting point for further developing and improving the project as you see fit.

## Tech stack

| Component  | Technology                   |
| ---------- | ---------------------------- |
| Server     | Docker + nginx:alpine        |
| HTML       | Basic HTML5                  |
| CSS        | CSS 2.1 + webkit transitions |
| JavaScript | Pure ES5                     |
| Photos     | JPEG 800×600                 |
| Resizing   | Python 3 + Pillow            |

---

## License

Personal project — Free to use.
