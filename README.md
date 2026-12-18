# Vivero Huertos Urbanos PDC — Catálogo Web

Catálogo web estático para **Vivero Huertos Urbanos PDC** (Playa del Carmen, Quintana Roo) con 53 productos y servicios en 5 colecciones, imágenes optimizadas en formato **WebP**, búsqueda/ordenamiento en vivo, calculadora de m² y costales, y carrito de cotización para WhatsApp.

## Vista previa local

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Luego abre `http://127.0.0.1:4173/`.

## Despliegue en Render.com

El repositorio incluye [render.yaml](render.yaml) configurado como **Static Site** con encabezados de caché y seguridad:

1. **Blueprint en un clic**: [https://dashboard.render.com/blueprint/new?repo=https://github.com/gastonmorante/huertosurbanos](https://dashboard.render.com/blueprint/new?repo=https://github.com/gastonmorante/huertosurbanos)
2. O manualmente en Render: **New → Static Site**, conecta `gastonmorante/huertosurbanos`, rama `main`, *Build Command* vacío y *Publish Directory* `.`.

## Configuración

- **Número de WhatsApp**: constante `WHATSAPP_PHONE` al inicio de `data.js`.
- **Optimización de imágenes**: los respaldos locales (`images_originals/`, `images_editorial/`) y `convert_to_webp.py` se excluyen del repositorio mediante `.gitignore` para mantener el despliegue ligero (~5.8 MB).
