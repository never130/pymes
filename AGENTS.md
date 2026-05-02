# AGENTS.md

## Proposito

Este repositorio implementa un sistema para descubrir pymes y emprendimientos de `Rio Grande, Tierra del Fuego`, con foco en:

- presencia digital;
- enlaces a redes sociales;
- telefonos;
- scoring de confianza;
- scoring de repercusion.

## Estado Actual

La base inicial del proyecto contiene:

- documentacion completa en `docs/`;
- backend `Node.js + TypeScript + Fastify`;
- configuracion de entorno centralizada;
- esquema inicial de `Prisma`;
- modulos de dominio iniciales: `businesses`, `sources`, `phones`, `social-profiles`, `metrics`, `review` y `jobs`;
- servicios iniciales del pipeline: `places`, `normalization`, `dedupe`, `crawler` y `scoring`;
- rutas iniciales de discovery, enrichment, jobs operativos y deduplicacion con merge seguro;
- worker basado en base de datos para procesar jobs pendientes fuera del request HTTP;
- retries, backoff y recuperacion de jobs stale en la cola operativa;
- script base de seed para `businesses`;
- migraciones SQL versionadas desde el schema.

## Objetivo Del Agente

Cuando trabajes en este repositorio:

- prioriza cambios pequenos y verificables;
- mantene coherencia con la arquitectura documentada en `docs/`;
- no agregues modulos nuevos sin definir primero su responsabilidad;
- conserva la separacion entre dominio, integraciones y workers.

## Regla De Arquitectura

- `src/modules`: dominio del producto.
- `src/services`: integraciones externas y pipeline.
- `src/workers`: jobs asincronicos.
- `src/shared`: utilidades comunes y adaptadores.
- `prisma/`: modelo de datos y migraciones.
- `docs/`: blueprint, roadmap y decisiones funcionales.

## Orden Recomendado De Implementacion

1. `businesses`
2. `sources`
3. `phones`
4. `social-profiles`
5. `metrics`
6. `review`
7. `jobs`
8. `services/places`
9. `services/normalization`
10. `services/dedupe`
11. `services/crawler`
12. `services/scoring`

## Reglas De Codigo

- usar TypeScript estricto;
- mantener nombres explicitos y consistentes;
- no acceder a Prisma directo desde controllers;
- validar requests con `zod`;
- encapsular acceso a datos en repositories;
- centralizar reglas de negocio en services;
- registrar evidencia y fuente para cada dato externo.

## Reglas De Datos

- no borrar evidencia cruda de fuentes externas;
- no mezclar `confidence_score` con `popularity_score`;
- guardar siempre `source_type`, `source_url` y fecha de captura cuando exista;
- preferir `upsert` y deduplicacion controlada antes que inserciones ciegas.

## Reglas De Trabajo

- antes de agregar funcionalidad nueva, revisar `docs/05-blueprint-tecnico.md`;
- si cambias estructura o contratos, actualizar `docs/`;
- si agregas tablas o enums, actualizar `prisma/schema.prisma`;
- despues de cambios importantes, correr chequeos de tipos y diagnosticos.

## Comandos Base

```bash
npm run dev
npm run worker
npm run worker:once
npm run build
npm run typecheck
npm run prisma:generate
npm run prisma:migrate
```

## Siguiente Prioridad Tecnica

La siguiente implementacion recomendada es:

1. incorporar `search-service` para hallazgos indirectos de redes;
2. agregar reglas de `review` mas ricas para conflictos complejos;
3. sumar coverage de enrichment sobre lotes de businesses;
4. exponer endpoints de lectura/exportacion para consulta operativa;
5. mejorar observabilidad y metricas del worker.
