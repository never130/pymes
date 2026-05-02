# Arquitectura Y Pipeline

## Arquitectura General

El sistema se compone de siete bloques:

1. `Discovery`: encuentra negocios desde fuentes publicas.
2. `Ingestion`: guarda resultados crudos y eventos de captura.
3. `Normalization`: limpia y estandariza datos.
4. `Deduplication`: unifica negocios repetidos.
5. `Enrichment`: extrae redes, telefonos y metadatos.
6. `Scoring`: calcula confianza y repercusion.
7. `Serving`: expone API, panel y exportaciones.

## Stack Propuesto

- `Node.js + TypeScript`: backend principal.
- `PostgreSQL`: almacenamiento central.
- `Prisma`: ORM y migraciones.
- `Playwright`: crawling de sitios web.
- `Fastify`: API HTTP.
- `Next.js`: panel administrativo.
- `BullMQ + Redis`: jobs y colas, opcional pero recomendado.

## Flujo De Extremo A Extremo

### Fase 1. Discovery

Fuentes iniciales:

- `Google Places API`;
- directorios institucionales;
- listados o catalogos locales;
- busqueda web publica.

Proceso:

1. Generar una grilla de coordenadas que cubra Rio Grande.
2. Ejecutar busquedas por categoria y por texto libre en cada celda.
3. Guardar cada resultado como `source record`.
4. Crear o actualizar el negocio asociado.

### Fase 2. Ingestion

Todo dato bruto debe guardarse antes de transformarse.

Se registra:

- fuente;
- payload original;
- fecha de captura;
- identificador externo;
- URL de origen.

### Fase 3. Normalization

Se normalizan:

- nombres;
- direcciones;
- telefonos;
- dominios web;
- plataformas sociales;
- categorias.

Objetivo:

- mejorar deduplicacion;
- evitar registros inconsistentes;
- facilitar consultas y filtros.

### Fase 4. Deduplication

Reglas iniciales:

- unir por `google_place_id`;
- unir por `telefono normalizado` cuando coincide el nombre;
- unir por `dominio web`;
- unir por `coordenadas cercanas + similitud de nombre`.

Los casos ambiguos no se fusionan automaticamente:

- pasan a `review_queue`.

### Fase 5. Enrichment

Orden recomendado:

1. visitar el sitio web oficial;
2. extraer enlaces sociales y telefono;
3. detectar botones de WhatsApp;
4. leer `meta tags`, `JSON-LD` y enlaces `href`;
5. si falta informacion, ejecutar busqueda web secundaria.

Busquedas secundarias:

- `"nombre negocio" "Rio Grande" site:instagram.com`
- `"nombre negocio" "Rio Grande" site:facebook.com`
- `"nombre negocio" "Rio Grande" telefono`

### Fase 6. Scoring

Se calculan dos scores distintos:

- `confidence_score`: cuan confiable es la informacion encontrada;
- `popularity_score`: cuanta presencia o repercusion aparenta tener el negocio.

### Fase 7. Serving

Se exponen:

- panel interno;
- API de consulta;
- exportacion CSV;
- cola de revision manual.

## Diagrama Logico

```text
Google Places ------\
Directorios ---------\ 
Busqueda web ---------> Discovery -> Ingestion -> Normalization -> Deduplication
Web oficial ---------/                                        |
                                                            Enrichment
                                                                |
                                                        Scoring y Metrics
                                                                |
                                                  API / Panel / Exportaciones
                                                                |
                                                         Revision Manual
```

## Modulos Del Backend

### `places-service`

Responsable de:

- ejecutar consultas a Google Places;
- paginar resultados;
- convertir respuestas externas a formato interno.

### `grid-service`

Responsable de:

- definir las celdas de busqueda;
- evitar huecos geograficos;
- controlar cobertura de zonas.

### `crawler-service`

Responsable de:

- visitar sitios web;
- leer enlaces, telefonos y botones sociales;
- detectar contenido minimo de contacto.

### `search-service`

Responsable de:

- ejecutar busquedas secundarias;
- parsear resultados publicos;
- proponer redes posibles cuando no hay web oficial.

### `dedupe-service`

Responsable de:

- comparar registros;
- fusionar candidatos seguros;
- derivar casos dudosos a revision.

### `scoring-service`

Responsable de:

- calcular scores;
- reindexar popularidad;
- priorizar resultados.

### `review-service`

Responsable de:

- mostrar conflictos;
- permitir aprobacion o descarte;
- registrar la decision final.

## Arquitectura De Jobs

Jobs recomendados:

- `discovery-job`: encuentra negocios nuevos.
- `enrichment-job`: visita webs y extrae datos.
- `social-search-job`: busca redes faltantes.
- `rescore-job`: recalcula puntuaciones.
- `recheck-job`: revalida enlaces viejos o rotos.

## Secuencia Operativa Recomendada

1. Cargar celdas y categorias.
2. Ejecutar discovery.
3. Guardar resultados crudos.
4. Normalizar y deduplicar.
5. Enriquecer negocios con web.
6. Buscar redes faltantes.
7. Calcular scores.
8. Revisar ambiguedades.
9. Publicar y exportar.
10. Repetir periodicamente.

## Politica De Actualizacion

- `diario`: discovery y enrichment incremental;
- `semanal`: recalculo de scores;
- `mensual`: revalidacion mas profunda y limpieza.

## Decisiones Tecnicas Clave

- separar datos crudos de datos normalizados;
- nunca sobrescribir evidencia original;
- guardar cada enlace con su fuente;
- preferir `upsert` antes que insercion ciega;
- desacoplar jobs de la API de consulta;
- permitir revision manual desde el inicio.
