# CLAUDE.md

## Qué es este proyecto

Marco de fotos digital que reutiliza un iPad 1 (2010, iOS 5.1.1). Una Raspberry Pi 4 sirve las fotos mediante un contenedor Docker con nginx:alpine. El iPad accede por WiFi local y muestra un slideshow automático cada 5 segundos.

## Restricción principal: Safari iOS 5.1.1

Todo el frontend debe ser compatible con Safari iOS 5.1.1. Esto es innegociable. Antes de escribir cualquier línea de HTML, CSS o JavaScript, ten en cuenta lo siguiente.

### JavaScript — Solo ES5

Permitido:

- `var` para declarar variables
- `function() {}` para funciones
- `XMLHttpRequest` para peticiones HTTP
- `setInterval`, `setTimeout`
- `document.getElementById`
- `JSON.parse`, `JSON.stringify`
- `style.opacity`, `style.display` y manipulación directa de estilos
- `new Image()` para precargar imágenes
- `document.addEventListener('DOMContentLoaded', fn)`

Prohibido:

- `const`, `let`
- Arrow functions `() => {}`
- Template literals `` `texto ${var}` ``
- `fetch()`
- `Promise`, `async`, `await`
- `classList.add()`, `classList.remove()` (soporte parcial, falla)
- Clases ES6 `class {}`
- Destructuring `var {a, b} = obj`
- `for...of`
- Módulos `import/export`
- `Array.from`, `Array.includes`, `Object.assign`
- Cualquier framework (React, Vue, jQuery, etc.)

### CSS — WebKit antiguo

Permitido:

- CSS 2.1 completo
- `-webkit-transition` (obligatorio el prefijo)
- `transition`
- `opacity`
- `width`, `height` en porcentajes
- `overflow: hidden`
- `background-color`

Prohibido:

- `display: flex` y flexbox
- `display: grid`
- `object-fit`
- `box-sizing: border-box` (soporte parcial)
- Variables CSS `var(--color)`
- `calc()`
- `@media` queries complejas

### HTML

- Usar meta tags de iOS: `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`
- Viewport: `width=device-width, initial-scale=1.0, user-scalable=no`
- No usar Web Components ni custom elements

## Estructura del proyecto

```
02.dashboard-ipad-fotos/
├── docker/
│   ├── Dockerfile              # Extiende nginx:alpine, copia entrypoint.sh
│   ├── docker-compose.yml      # Monta volúmenes: www/ y carpeta de fotos
│   └── entrypoint.sh           # Bash: genera photos.json y arranca nginx
├── www/                        # Raíz web servida por nginx
│   ├── index.html              # Página principal
│   ├── css/styles.css          # Estilos pantalla completa
│   ├── js/slideshow.js         # Lógica del slideshow (ES5)
│   └── api/photos.json         # Lista de fotos (generado por entrypoint.sh)
├── photos/
│   └── tools/resize.py         # Python: redimensiona fotos a 800x600
└── scripts/
    └── generate-photos.sh      # Bash: genera photos.json desde terminal
```

## Cómo funciona el slideshow

1. `entrypoint.sh` genera `api/photos.json` al arrancar el contenedor
2. `index.html` carga `css/styles.css` y `js/slideshow.js`
3. `slideshow.js` hace XHR GET a `api/photos.json` y obtiene el array de nombres
4. Muestra la primera foto y precarga la siguiente
5. Cada 5 segundos: fade out (opacity 0) → cambiar src → fade in (opacity 1)
6. Loop infinito

## Volúmenes Docker

```yaml
volumes:
  - ../www:/usr/share/nginx/html
  - ~/Desktop/data-photos/01.photos-ipad:/usr/share/nginx/html/photos
```

- `www/` se monta como raíz web del contenedor
- La carpeta de fotos de la Raspberry se monta dentro de la raíz web como `photos/`
- `entrypoint.sh` lee `/usr/share/nginx/html/photos/` para generar el JSON

## Fotos

- Formato: JPEG
- Resolución: 800×600 px
- Peso: 100-300 KB por foto
- Nombres: `photo-001.jpg`, `photo-002.jpg`, etc.
- El iPad 1 tiene 256 MB de RAM. Fotos grandes hacen que Safari se cierre.

## Redimensionar fotos

```bash
cd photos/tools
python3 resize.py
```

Lee fotos originales de `tools/`, las redimensiona a 800×600 JPEG 80% y las guarda en la carpeta padre con nombres secuenciales. Detecta el último número existente y continúa desde ahí.

## Comandos útiles

```bash
# Levantar contenedor
cd docker
docker compose up -d --build

# Parar contenedor
docker compose down

# Ver logs
docker logs marco-digital

# Probar localmente sin Docker
cd www
python3 -m http.server 8000

# Generar photos.json manualmente
cd scripts
./generate-photos.sh
```

## Si modificas el código

- Testea primero en un navegador moderno con `python3 -m http.server`
- Verifica que no usas nada de ES6+ revisando la lista de arriba
- Las transiciones deben usar `style.opacity` directamente, no `classList`
- Siempre incluye `-webkit-transition` junto a `transition`
- Después de modificar, reinicia el contenedor: `docker compose down && docker compose up -d --build`
