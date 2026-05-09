> 🇬🇧 [Read in English](README.md)

# Marco Digital — iPad 1 Photo Slideshow

Proyecto para reutilizar un **iPad 1 (2010, iOS 5.1.1)** como marco de fotos digital con slideshow automático. Las fotos se sirven desde un **servidor-LINUX** mediante un contenedor Docker, y el iPad las muestra a pantalla completa con transiciones suaves cada 5 segundos.

---

## Por qué este proyecto

El iPad 1 tiene alrededor de 14 años, no recibe actualizaciones y la mayoría de apps dejaron de funcionar hace tiempo. Sin embargo, su pantalla de 9.7 pulgadas sigue siendo perfecta para mostrar fotos. Conectado a un cargador y con una página web sencilla, se convierte en un marco digital sin coste adicional.

El reto principal es la compatibilidad: Safari en iOS 5.1.1 solo soporta **JavaScript ES5**, no tiene `fetch`, ni `Promises`, ni `async/await`, ni arrow functions, ni `classList` completo. Todo el código del proyecto está escrito teniendo en cuenta estas limitaciones.

---

## Cómo funciona

1. El servidor-LINUX sirve una página HTML estática dentro de un contenedor Docker.
2. Al cargar la página, el JavaScript hace una petición XHR a `api/photos.json` para obtener la lista de fotos.
3. Cada 5 segundos cambia la foto con una transición fade usando `style.opacity` y `-webkit-transition`.
4. La siguiente foto se precarga en memoria para evitar parpadeos.
5. El iPad, conectado al cargador y a la misma red WiFi, muestra el slideshow de forma continua.

---

## Estructura del proyecto

```
dashboard-ipad-fotos/
├── docker/
│   ├── Dockerfile              # Imagen basada en nginx:alpine
│   ├── docker-compose.yml      # Orquestación del contenedor
│   ├── entrypoint.sh           # Genera photos.json al arrancar
├── www/
│   ├── index.html              # Página principal del slideshow
│   ├── css/
│   │   └── styles.css          # Estilos (pantalla completa, transiciones)
│   ├── js/
│   │   └── slideshow.js        # Lógica del slideshow (ES5 puro)
│   └── api/
│       └── photos.json         # Lista de fotos (generado automáticamente)
├── photos/
│   └── tools/
│       └── resize.py           # Script para redimensionar fotos
├── scripts/
│   └── generate-photos.sh      # Genera photos.json desde bash
└── README.md
```

---

## Requisitos

- Cualquier servidor Linux con Docker instalado
- iPad 1 con iOS 5.1.1 (o cualquier dispositivo con navegador antiguo)
- Ambos dispositivos conectados a la misma red WiFi
- Python 3 con Pillow instalado (solo para redimensionar fotos)

---

## Instalación

### 1. Clonar el repositorio en el servidor-LINUX

```bash
git clone https://github.com/tu-usuario/dashboard-ipad-fotos.git
cd 02.dashboard-ipad-fotos
```

### 2. Crear la carpeta de fotos en el servidor (escoge la ruta que quieras)

```bash
mkdir -p ~/Desktop/data-photos/photos-ipad
```

Copia tus fotos en esa carpeta. Se recomienda redimensionarlas primero (ver sección siguiente con el código explicado).

### 3. Levantar el contenedor

```bash
cd docker
docker compose up -d --build
```

El contenedor arranca en el puerto 8081. Al iniciarse, el `entrypoint.sh` genera automáticamente el archivo `photos.json` con la lista de fotos disponibles.

### 4. Acceder desde el iPad

Abre Safari en el iPad y ve a:

```
http://[IP-SERVIDOR-LINUX]:8081
```

---

## Pantalla completa en el iPad

Para eliminar las barras de Safari y usar toda la pantalla:

1. Abre la página en Safari: `http://[IP-SERVIDOR]:8081`
2. Pulsa el botón de compartir (cuadrado con flecha)
3. Selecciona **"Añadir a pantalla de inicio"**
4. Ponle un nombre (por ejemplo "Marco Digital") y confirma
5. Abre la app desde el icono del escritorio

El sitio se abrirá a pantalla completa sin barras de navegación gracias al meta tag:

```html
<meta name="apple-mobile-web-app-capable" content="yes" />
```

---

## Redimensionar fotos

El iPad 1 tiene solo 256 MB de RAM. Las fotos grandes pueden hacer que Safari se cierre. Por eso el proyecto incluye un script en Python que redimensiona las fotos a 800×600 píxeles y las comprime a JPEG con calidad del 80%.

### Uso

```bash
pip install Pillow
```

1. Copia las fotos originales en `photos/tools/`
2. Ejecuta el script:

```bash
cd photos/tools
python3 resize.py
```

3. Las fotos redimensionadas se guardan en la carpeta padre (`01.photos-ipad/`) con nombres secuenciales: `photo-001.jpg`, `photo-002.jpg`, etc.

El script detecta las fotos ya existentes y continúa la numeración. Si ya tienes `photo-015.jpg`, las nuevas empezarán desde `photo-016.jpg`.

### Tamaño recomendado

| Propiedad     | Valor      |
| ------------- | ---------- |
| Resolución    | 800×600 px |
| Formato       | JPEG       |
| Calidad       | 80%        |
| Peso por foto | 100-300 KB |

---

## Añadir fotos nuevas

1. Copia las fotos originales en `photos/tools/`
2. Ejecuta `python3 resize.py` para redimensionarlas
3. Mueve las fotos redimensionadas a `~/Desktop/data-photos/01.photos-ipad/` (al volumen / directorio que has creado como almacén de fotos)
4. Reinicia el contenedor:

```bash
cd docker
docker compose down
docker compose up -d
```

El `entrypoint.sh` regenera `photos.json` automáticamente al arrancar.

---

## Compatibilidad con Safari iOS 5.1.1

Todo el código está escrito para funcionar en un navegador de 2012. Restricciones aplicadas:

**JavaScript — solo ES5:**

- `var` en lugar de `const`/`let`
- Funciones normales en lugar de arrow functions
- `XMLHttpRequest` en lugar de `fetch`
- `style.opacity` en lugar de `classList` (soporte parcial en iOS 5)
- `setInterval` para el temporizador
- Sin Promises, async/await ni módulos ES6

**CSS — compatible con WebKit antiguo:**

- `-webkit-transition` para las transiciones
- Sin flexbox, sin grid, sin `object-fit`
- Propiedades CSS 2.1 + transiciones básicas

**HTML:**

- Meta tags específicos para iOS (`apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`)
- Viewport configurado con `user-scalable=no` para evitar zoom accidental

---

## Docker

El proyecto usa dos archivos Docker:

**Dockerfile** — Extiende `nginx:alpine` añadiendo un script de entrada personalizado que genera la lista de fotos antes de arrancar Nginx.

**docker-compose.yml** — Monta dos volúmenes: la carpeta `www/` como raíz web y la carpeta de fotos dentro del servidor-LINUX dentro de `/usr/share/nginx/html/photos`. El contenedor escucha en el puerto 8081.

Si ya tienes un Nginx Proxy Manager en el servidor-LINUX, puedes configurar un reverse proxy apuntando a `localhost:8081`.

**entrypoint.sh** — Script bash que se ejecuta automáticamente cada vez que el contenedor arranca. Recorre la carpeta de fotos montada como volumen, genera el archivo `photos.json` con la lista de imágenes disponibles y luego inicia Nginx. Esto garantiza que al reiniciar el contenedor, las fotos nuevas se detecten sin intervención manual.

---

## Nota sobre CLAUDE.md

Este proyecto incluye un archivo `CLAUDE.md` pensado para trabajar con [Claude Code](https://docs.anthropic.com/en/docs/claude-code). Este archivo proporciona a Claude el contexto técnico y las restricciones del proyecto (especialmente la compatibilidad con Safari iOS 5.1.1) para que pueda generar código coherente con la arquitectura existente. No garantiza un resultado perfecto, pero es un buen punto de partida para seguir desarrollando el proyecto y mejorarlo en la medida que lo creas posible.

## Stack técnico

| Componente     | Tecnología                   |
| -------------- | ---------------------------- |
| Servidor       | Docker + nginx:alpine        |
| HTML           | HTML5 básico                 |
| CSS            | CSS 2.1 + webkit transitions |
| JavaScript     | ES5 puro                     |
| Fotos          | JPEG 800×600                 |
| Redimensionado | Python 3 + Pillow            |

---

## Licencia

Proyecto personal — Uso libre.
