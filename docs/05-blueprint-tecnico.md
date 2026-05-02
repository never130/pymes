# Blueprint Tecnico

## Objetivo Del Documento

Este documento define la estructura exacta del proyecto antes de escribir codigo productivo. Su objetivo es eliminar ambiguedades sobre:

- organizacion de carpetas;
- responsabilidades por modulo;
- contratos internos;
- variables de entorno;
- configuracion operativa;
- secuencia de arranque del sistema.

## Estructura De Carpetas Propuesta

```txt
buscador_de_pymes/
  docs/
  apps/
    admin/
  packages/
    config/
    types/
    utils/
  prisma/
    schema.prisma
    migrations/
    seeds/
  src/
    app.ts
    server.ts
    config/
      env.ts
      logger.ts
      constants.ts
    shared/
      db/
        prisma.ts
      errors/
        app-error.ts
      http/
        pagination.ts
        response.ts
      validation/
        common.ts
      utils/
        text.ts
        url.ts
        phone.ts
        date.ts
        geo.ts
    modules/
      businesses/
        businesses.controller.ts
        businesses.service.ts
        businesses.repository.ts
        businesses.types.ts
        businesses.schemas.ts
      social-profiles/
        social-profiles.service.ts
        social-profiles.repository.ts
        social-profiles.types.ts
      phones/
        phones.service.ts
        phones.repository.ts
        phones.types.ts
      sources/
        sources.service.ts
        sources.repository.ts
        sources.types.ts
      metrics/
        metrics.service.ts
        metrics.repository.ts
        metrics.types.ts
      review/
        review.controller.ts
        review.service.ts
        review.repository.ts
        review.types.ts
      jobs/
        jobs.controller.ts
        jobs.service.ts
        jobs.repository.ts
        jobs.types.ts
    services/
      places/
        places.client.ts
        places.mapper.ts
        places.types.ts
      crawler/
        crawler.client.ts
        crawler.extractor.ts
        crawler.types.ts
      search/
        search.client.ts
        search.parser.ts
        search.types.ts
      dedupe/
        dedupe.service.ts
        dedupe.rules.ts
        dedupe.types.ts
      scoring/
        scoring.service.ts
        scoring.formulas.ts
        scoring.types.ts
      normalization/
        normalization.service.ts
        normalization.types.ts
      grid/
        grid.service.ts
        grid.types.ts
    workers/
      discovery.worker.ts
      enrichment.worker.ts
      social-search.worker.ts
      rescore.worker.ts
      recheck.worker.ts
    routes/
      index.ts
      businesses.routes.ts
      review.routes.ts
      jobs.routes.ts
  scripts/
    run-discovery.ts
    run-enrichment.ts
    run-rescore.ts
  tests/
    unit/
    integration/
```

## Criterios De Organizacion

- `src/modules`: logica del dominio y acceso a datos del producto.
- `src/services`: integraciones y servicios transversales del pipeline.
- `src/workers`: ejecucion asincronica de jobs.
- `src/shared`: utilidades comunes, errores y adaptadores reutilizables.
- `apps/admin`: interfaz interna de operacion.
- `packages`: codigo compartido reutilizable si luego separas monorepo real.

## Responsabilidades Por Capa

### `controller`

Responsable de:

- recibir requests HTTP;
- validar entrada;
- delegar al servicio;
- devolver respuesta serializada.

No debe:

- acceder directo a la base;
- ejecutar scraping;
- contener logica de negocio compleja.

### `service`

Responsable de:

- coordinar casos de uso;
- aplicar reglas de negocio;
- llamar repositorios y servicios externos;
- manejar flujos y decisiones.

### `repository`

Responsable de:

- encapsular acceso a base de datos;
- exponer queries reutilizables;
- aislar Prisma del resto del dominio.

### `types`

Responsable de:

- declarar DTOs;
- definir tipos de entrada y salida;
- unificar contratos internos.

### `schemas`

Responsable de:

- validar requests;
- validar payloads internos cuando convenga;
- centralizar reglas de shape.

## Modulos Del Dominio

### `businesses`

Responsabilidad:

- entidad principal del negocio;
- lectura y consulta para panel y API;
- filtros, paginacion y detalle.

Contratos minimos:

- `listBusinesses(filters, pagination)`
- `getBusinessById(id)`
- `upsertBusiness(input)`
- `mergeBusinesses(primaryId, duplicateId)`

### `social-profiles`

Responsabilidad:

- persistir perfiles detectados;
- deduplicar por plataforma y URL;
- marcar nivel de oficialidad y confianza.

Contratos minimos:

- `saveSocialProfile(input)`
- `listProfilesByBusiness(businessId)`
- `findProfileByUrl(url)`
- `markProfileVerification(id, status)`

### `phones`

Responsabilidad:

- guardar telefonos crudos y normalizados;
- detectar si son WhatsApp;
- evitar duplicados por formato.

Contratos minimos:

- `savePhone(input)`
- `listPhonesByBusiness(businessId)`
- `normalizePhone(rawPhone)`

### `sources`

Responsabilidad:

- registrar evidencia cruda;
- permitir auditoria del origen;
- conservar payloads externos.

Contratos minimos:

- `saveSourceRecord(input)`
- `listSourcesByBusiness(businessId)`
- `findSourceByExternalId(sourceType, externalId)`

### `metrics`

Responsabilidad:

- persistir metricas derivadas;
- recalcular scores;
- devolver datos para ranking.

Contratos minimos:

- `recalculateMetrics(businessId)`
- `saveBusinessMetrics(input)`
- `getBusinessMetrics(businessId)`

### `review`

Responsabilidad:

- gestionar conflictos y ambiguedades;
- permitir decision manual;
- registrar estado de revision.

Contratos minimos:

- `createReviewItem(input)`
- `listPendingReviewItems(filters)`
- `resolveReviewItem(id, resolution)`

### `jobs`

Responsabilidad:

- registrar y disparar ejecuciones;
- consultar estado de jobs;
- coordinar workers.

Contratos minimos:

- `enqueueDiscovery(input)`
- `enqueueEnrichment(input)`
- `enqueueRescore(input)`
- `getJobStatus(jobId)`

## Servicios De Integracion

### `places-service`

Entrada:

- ciudad;
- coordenadas o celda;
- categoria o termino;
- pagina o token de paginacion.

Salida:

- resultados estandarizados de lugares;
- metadatos de consulta;
- indicadores de siguiente pagina.

Contrato sugerido:

```ts
type PlacesSearchInput = {
  city: string;
  query: string;
  lat: number;
  lng: number;
  radiusMeters?: number;
  pageToken?: string;
};

type PlacesSearchResult = {
  items: ExternalPlaceRecord[];
  nextPageToken?: string;
  rawCount: number;
};
```

### `crawler-service`

Entrada:

- URL del sitio a visitar;
- timeout;
- estrategia de extraccion.

Salida:

- enlaces detectados;
- telefonos;
- emails opcionales;
- metadata de la pagina.

Contrato sugerido:

```ts
type CrawlWebsiteInput = {
  url: string;
  timeoutMs?: number;
};

type CrawlWebsiteResult = {
  finalUrl: string;
  socialLinks: DetectedSocialLink[];
  phoneNumbers: string[];
  whatsappLinks: string[];
  pageTitle?: string;
  ok: boolean;
};
```

### `search-service`

Entrada:

- nombre del negocio;
- ciudad;
- plataforma buscada;
- sitio objetivo opcional.

Salida:

- candidatos ordenados;
- snippets y URL publica;
- score preliminar de coincidencia.

Contrato sugerido:

```ts
type SocialSearchInput = {
  businessName: string;
  city: string;
  platform: "instagram" | "facebook" | "tiktok" | "linkedin";
};

type SocialSearchCandidate = {
  platform: string;
  url: string;
  title?: string;
  snippet?: string;
  matchScore: number;
};
```

### `normalization-service`

Responsabilidad:

- unificar strings;
- limpiar dominios;
- normalizar telefonos;
- convertir nombres a formato comparable.

Contratos minimos:

- `normalizeBusinessName(name)`
- `normalizePhone(phone)`
- `normalizeWebsite(url)`
- `normalizeSocialUrl(url)`

### `dedupe-service`

Responsabilidad:

- detectar duplicados seguros;
- detectar posibles duplicados;
- proponer fusion o review.

Contrato sugerido:

```ts
type DuplicateCandidate = {
  businessId: string;
  candidateBusinessId: string;
  reason: string;
  score: number;
};
```

Metodos minimos:

- `findDuplicateCandidates(businessId)`
- `mergeSafeDuplicates()`
- `sendAmbiguousToReview()`

### `scoring-service`

Responsabilidad:

- calcular score de confianza;
- calcular score de repercusion;
- actualizar ranking interno.

Metodos minimos:

- `calculateConfidenceScore(input)`
- `calculatePopularityScore(input)`
- `recalculateBusinessScores(businessId)`

## Tipos Base Compartidos

```ts
type SourceType =
  | "google_places"
  | "website"
  | "search_engine"
  | "directory"
  | "manual";

type SocialPlatform =
  | "instagram"
  | "facebook"
  | "whatsapp"
  | "tiktok"
  | "linkedin"
  | "youtube"
  | "other";

type JobStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";
```

## Variables De Entorno

Archivo sugerido: `.env`

Variables base:

```env
NODE_ENV=development
PORT=3000
LOG_LEVEL=info
APP_NAME=buscador-de-pymes

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/buscador_pymes

GOOGLE_PLACES_API_KEY=
GOOGLE_PLACES_DEFAULT_RADIUS_METERS=2500
GOOGLE_PLACES_MAX_PAGES=3

SEARCH_PROVIDER=google
SEARCH_API_KEY=
SEARCH_ENGINE_ID=

CRAWLER_TIMEOUT_MS=20000
CRAWLER_MAX_REDIRECTS=5
CRAWLER_CONCURRENCY=4
CRAWLER_USER_AGENT=BuscadorPymesBot/1.0

QUEUE_PROVIDER=database
REDIS_URL=redis://localhost:6379

DISCOVERY_BATCH_SIZE=50
ENRICHMENT_BATCH_SIZE=25
RESCORE_BATCH_SIZE=100
WORKER_POLL_INTERVAL_MS=3000
WORKER_STALE_JOB_THRESHOLD_MS=300000
WORKER_RETRY_BACKOFF_MS=15000

DEFAULT_CITY=Rio Grande
DEFAULT_PROVINCE=Tierra del Fuego
DEFAULT_COUNTRY=Argentina

ADMIN_APP_URL=http://localhost:3001
API_BASE_URL=http://localhost:3000
```

## Variables Obligatorias Por Fase

### Minimo para arrancar backend

- `DATABASE_URL`
- `PORT`
- `NODE_ENV`

### Minimo para discovery

- `GOOGLE_PLACES_API_KEY`
- `DEFAULT_CITY`
- `DEFAULT_PROVINCE`

### Minimo para enrichment

- `CRAWLER_TIMEOUT_MS`
- `CRAWLER_CONCURRENCY`

### Minimo para worker

- `WORKER_POLL_INTERVAL_MS`
- `WORKER_STALE_JOB_THRESHOLD_MS`
- `WORKER_RETRY_BACKOFF_MS`

### Minimo para busqueda secundaria

- `SEARCH_PROVIDER`
- `SEARCH_API_KEY`
- `SEARCH_ENGINE_ID`

## Configuracion Centralizada

Archivo sugerido: `src/config/env.ts`

Responsabilidad:

- leer `.env`;
- validar variables requeridas;
- exponer configuracion tipada;
- definir defaults seguros.

Contrato sugerido:

```ts
export type AppEnv = {
  nodeEnv: "development" | "test" | "production";
  port: number;
  databaseUrl: string;
  googlePlacesApiKey?: string;
  crawlerTimeoutMs: number;
  crawlerConcurrency: number;
  defaultCity: string;
};
```

## Convenciones De Nombres

- archivos en `kebab-case` o por modulo consistente;
- tipos y clases en `PascalCase`;
- funciones en `camelCase`;
- constantes en `UPPER_SNAKE_CASE`;
- tablas en plural;
- columnas en `snake_case`;
- payloads internos con nombres explicitos.

## Contratos HTTP

### `GET /businesses`

Query params esperados:

- `page`
- `pageSize`
- `search`
- `category`
- `hasInstagram`
- `hasWhatsapp`
- `hasPhone`
- `sortBy`
- `sortOrder`

Respuesta sugerida:

```ts
type ListBusinessesResponse = {
  items: BusinessListItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};
```

### `GET /businesses/:id`

Respuesta sugerida:

```ts
type BusinessDetailResponse = {
  business: BusinessRecord;
  socialProfiles: SocialProfileRecord[];
  phones: PhoneRecord[];
  metrics?: BusinessMetricsRecord;
  sources: SourceRecord[];
};
```

### `POST /jobs/discovery`

Body sugerido:

```ts
type StartDiscoveryJobRequest = {
  city?: string;
  categories?: string[];
  dryRun?: boolean;
};
```

### `PATCH /review-queue/:id`

Body sugerido:

```ts
type ResolveReviewRequest = {
  action: "approve" | "reject" | "merge";
  notes?: string;
  targetBusinessId?: string;
};
```

## Contratos De Jobs

### `discovery-job`

Input:

- ciudad;
- categorias;
- celdas a procesar;
- modo incremental o completo.

Output:

- cantidad descubierta;
- cantidad insertada;
- cantidad actualizada;
- errores por celda.

### `enrichment-job`

Input:

- lote de negocios con website;
- prioridad opcional;
- limite de concurrencia.

Output:

- cantidad de webs visitadas;
- perfiles detectados;
- telefonos detectados;
- errores de crawling.

### `social-search-job`

Input:

- lote de negocios sin redes;
- plataformas objetivo.

Output:

- candidatos encontrados;
- candidatos aceptados;
- items enviados a revision.

### `rescore-job`

Input:

- lista de businesses o rango de fechas.

Output:

- cantidad recalculada;
- score promedio;
- fallos de procesamiento.

## Worker Operativo

Implementacion actual sugerida:

- los endpoints `POST /jobs/...` crean registros `pending` en `crawl_jobs`;
- un worker separado consulta jobs pendientes;
- solo reclama jobs con `availableAt <= now`;
- tambien puede recuperar jobs `running` que quedaron stale;
- al tomar un job, incrementa `attemptCount` y lo deja en `running`;
- si falla y aun tiene intentos, vuelve a `pending` con backoff;
- al agotar intentos, lo marca `failed`;
- al finalizar correctamente, lo marca `completed`;
- el procesamiento no debe ocurrir dentro del request HTTP del usuario.

Scripts base:

- `npm run worker`
- `npm run worker:once`

## Orden De Arranque Tecnico

1. Crear `.env` local.
2. Levantar PostgreSQL.
3. Definir `schema.prisma`.
4. Ejecutar migraciones.
5. Crear `src/config/env.ts`.
6. Levantar servidor base con health check.
7. Crear modulo `businesses`.
8. Integrar `places-service`.
9. Crear `discovery-job`.
10. Validar primera carga de datos.
11. Implementar normalizacion y dedupe.
12. Implementar crawler y enrichment.
13. Implementar scoring.
14. Exponer API.
15. Construir panel admin.

## Secuencia De Desarrollo Recomendada

### Paso 1

Implementar solo:

- base de datos;
- modulo `businesses`;
- modulo `sources`;
- discovery desde Google Places.

### Paso 2

Agregar:

- normalizacion;
- telefonos;
- dedupe basico.

### Paso 3

Agregar:

- crawler;
- `social-profiles`;
- enrichment desde website.

### Paso 4

Agregar:

- scoring;
- review queue;
- jobs recurrentes.

### Paso 5

Agregar:

- panel admin;
- exportacion CSV;
- mejoras operativas.

## Reglas De Calidad

- cada servicio externo debe tener mapper propio;
- cada modulo debe exponer tipos claros;
- ningun controller accede a Prisma directo;
- todo dato derivado debe poder recalcularse;
- toda fuente externa debe guardar evidencia;
- todo job debe registrar estado, intentos y errores.

## Reglas De Errores

- errores recuperables se registran y no frenan el lote completo;
- errores de API externa deben incluir contexto minimo;
- errores de validacion deben responder `400`;
- errores internos no deben exponer secretos;
- los workers deben soportar retry controlado y recuperacion de jobs stale.

## Reglas De Observabilidad

Registrar como minimo:

- job iniciado;
- job completado;
- job fallido;
- job reintentado;
- cantidad de records procesados;
- tiempos por lote;
- errores por proveedor externo.

## Entregables Previos A Empezar El Codigo

Antes de construir logica productiva deberia existir:

- este blueprint aprobado;
- estructura inicial del repositorio creada;
- variables de entorno definidas;
- contratos de modulos acordados;
- orden de implementacion aceptado.
