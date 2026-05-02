# Datos, Scoring Y API

## Modelo De Datos

La base debe separar:

- entidad principal del negocio;
- canales de contacto;
- perfiles sociales;
- evidencias o fuentes;
- metricas derivadas;
- cola de revision.

## Tablas Principales

### `businesses`

Campos sugeridos:

- `id`
- `name`
- `normalized_name`
- `category`
- `description`
- `address`
- `city`
- `province`
- `lat`
- `lng`
- `website`
- `google_place_id`
- `google_maps_url`
- `status`
- `confidence_score`
- `popularity_score`
- `last_seen_at`
- `created_at`
- `updated_at`

### `social_profiles`

Campos sugeridos:

- `id`
- `business_id`
- `platform`
- `url`
- `username`
- `is_official`
- `confidence_score`
- `source_type`
- `source_url`
- `last_checked_at`
- `created_at`
- `updated_at`

### `phones`

Campos sugeridos:

- `id`
- `business_id`
- `phone_raw`
- `phone_normalized`
- `is_whatsapp`
- `confidence_score`
- `source_type`
- `source_url`
- `created_at`
- `updated_at`

### `sources`

Campos sugeridos:

- `id`
- `business_id`
- `source_type`
- `external_id`
- `source_url`
- `raw_payload`
- `captured_at`

### `business_metrics`

Campos sugeridos:

- `id`
- `business_id`
- `google_rating`
- `google_reviews_count`
- `has_website`
- `has_instagram`
- `has_facebook`
- `has_whatsapp`
- `estimated_social_presence_score`
- `popularity_score`
- `updated_at`

### `review_queue`

Campos sugeridos:

- `id`
- `business_id`
- `issue_type`
- `details`
- `status`
- `created_at`
- `updated_at`

## Reglas De Persistencia

- un negocio puede tener varios telefonos;
- un negocio puede tener varios perfiles sociales;
- cada dato debe poder rastrearse a una fuente;
- una correccion manual nunca debe borrar evidencia previa;
- los scores se recalculan, no se editan a mano.

## Normalizacion De Telefonos

Se debe almacenar:

- version cruda encontrada;
- version normalizada para comparar;
- marca de WhatsApp si corresponde.

Reglas:

- quitar espacios y simbolos;
- unificar prefijo de pais;
- mantener extension si existiera;
- evitar duplicados con distinto formato.

## Normalizacion De Redes

Se recomienda guardar:

- `platform`;
- `url`;
- `username`;
- `is_official`;
- `confidence_score`.

Se deben reconocer como minimo:

- `instagram`;
- `facebook`;
- `whatsapp`;
- `tiktok`;
- `linkedin`;
- `youtube`.

## Confidence Score

El score de confianza mide cuan creible es el dato hallado.

Ejemplo de jerarquia:

- `100`: enlace detectado en el sitio oficial y coincide con el negocio.
- `85`: enlace detectado en Google Maps o fuente primaria.
- `70`: resultado de busqueda publica con coincidencia fuerte.
- `50`: coincidencia parcial con evidencia incompleta.
- `0-30`: dato ambiguo o sospechoso.

## Popularity Score

El score de popularidad busca ordenar negocios por repercusion operativa.

Señales sugeridas:

- cantidad de reseñas Google;
- rating Google;
- presencia de web propia;
- cantidad de redes detectadas;
- cantidad de fuentes donde aparece;
- disponibilidad de telefono y WhatsApp.

Formula inicial orientativa:

```text
popularity_score =
  (google_reviews_count * 0.45) +
  (google_rating * 10 * 0.20) +
  (has_website ? 10 : 0) +
  (has_instagram ? 8 : 0) +
  (has_facebook ? 6 : 0) +
  (has_whatsapp ? 5 : 0) +
  (source_count * 2)
```

Notas:

- luego se normaliza a `0-100`;
- la formula se ajusta con uso real;
- no representa fama exacta, solo prioridad operativa.

## Filtros Del Producto

El panel y la API deben permitir:

- filtrar por rubro;
- filtrar por ciudad o zona;
- filtrar solo con telefono;
- filtrar solo con Instagram;
- filtrar solo con WhatsApp;
- ordenar por `popularity_score`;
- ordenar por `confidence_score`;
- buscar por nombre o palabra clave.

## Endpoints MVP

### `GET /businesses`

Lista paginada con filtros.

### `GET /businesses/:id`

Detalle completo del negocio.

### `GET /businesses/export.csv`

Exporta resultados filtrados.

### `POST /jobs/discovery`

Lanza el proceso de descubrimiento.

### `POST /jobs/enrichment`

Lanza enriquecimiento de negocios sin datos suficientes.

### `POST /jobs/rescore`

Recalcula metrics y scores.

### `POST /jobs/enrichment`

Ejecuta enriquecimiento de un negocio por `businessId`.

### `POST /jobs/enrichment/batch`

Ejecuta enriquecimiento en lote sobre negocios con `website`.

### `POST /jobs/dedupe-scan`

Escanea duplicados globales, mergea casos seguros y deriva ambiguos a revision.

### `GET /review-queue`

Lista registros ambiguos.

### `PATCH /review-queue/:id`

Permite aprobar, corregir o descartar.

## Vista Del Panel Administrativo

Componentes minimos:

- tabla principal de negocios;
- filtros laterales;
- ficha detalle del negocio;
- vista de evidencias;
- cola de revision;
- exportacion CSV.

Campos visibles recomendados:

- nombre;
- rubro;
- direccion;
- telefono;
- Instagram;
- Facebook;
- WhatsApp;
- web;
- rating;
- reseñas;
- score de repercusion;
- score de confianza;
- ultima actualizacion.

## Estado Implementado Del Scoring

En la implementacion actual:

- `business_metrics.popularity_score` guarda el score derivado para ranking;
- `businesses.popularity_score` replica el score principal para ordenamiento rapido;
- `businesses.confidence_score` guarda la confianza agregada del registro;
- el recalculo toma en cuenta `sources`, `phones`, `social_profiles`, `website` y datos previos de Google.
