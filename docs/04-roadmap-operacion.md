# Roadmap, Operacion Y Ejecucion

## Plan De Implementacion De Principio A Fin

El proyecto se implementa en etapas cortas, donde cada fase deja un resultado verificable.

## Etapa 0. Preparacion

Objetivo:

- crear repositorio base y convenciones.

Tareas:

- definir stack;
- configurar Node.js + TypeScript;
- agregar Prisma y PostgreSQL;
- definir variables de entorno;
- crear estructura de carpetas;
- documentar decisiones iniciales.

Entregables:

- proyecto inicial funcional;
- conexion a base de datos;
- esquema de configuracion.

## Etapa 1. Modelo De Datos

Objetivo:

- dejar lista la base para recibir y consultar informacion.

Tareas:

- crear tablas principales;
- crear relaciones;
- definir indices;
- agregar migraciones;
- preparar seeds basicos de categorias y ciudad.

Entregables:

- base lista para carga;
- migraciones versionadas;
- primera version del esquema ORM.

## Etapa 2. Discovery

Objetivo:

- poblar la base con negocios detectados.

Tareas:

- definir grilla geografica de Rio Grande;
- crear lista inicial de categorias;
- integrar Google Places;
- guardar resultados crudos;
- hacer `upsert` de negocios.

Entregables:

- primer dataset de negocios;
- fuente registrada por cada negocio;
- jobs de discovery reejecutables.

## Etapa 3. Normalizacion Y Deduplicacion

Objetivo:

- limpiar y unificar la base.

Tareas:

- normalizar nombres;
- normalizar telefonos;
- normalizar dominios;
- crear reglas de dedupe;
- generar cola de revision para conflictos.

Entregables:

- baja de duplicados visibles;
- reglas iniciales reutilizables;
- primera cola de revision.

## Etapa 4. Enriquecimiento Web

Objetivo:

- extraer telefonos, redes y señales de contacto.

Tareas:

- implementar crawler HTML con `fetch` + `cheerio`;
- visitar sitios oficiales;
- detectar enlaces sociales;
- detectar telefonos y WhatsApp;
- guardar fuente y fecha de captura.

Entregables:

- negocios con redes detectadas;
- telefonos consolidados;
- perfiles sociales vinculados.

## Etapa 5. Busqueda Secundaria

Objetivo:

- encontrar redes en negocios sin web o sin enlaces visibles.

Tareas:

- ejecutar consultas web por nombre + ciudad + plataforma;
- parsear resultados publicos;
- calcular coincidencia;
- registrar hallazgos con menor confianza.

Entregables:

- mayor cobertura social;
- base enriquecida con resultados indirectos;
- casos ambiguos listos para revisar.

## Etapa 6. Scores Y Ranking

Objetivo:

- ordenar negocios por utilidad y relevancia.

Tareas:

- calcular `confidence_score`;
- calcular `popularity_score`;
- guardar metricas derivadas;
- habilitar ordenamientos por score.

Entregables:

- ranking operativo de negocios;
- filtro de mayor repercusion;
- diferenciacion entre evidencia y relevancia.

## Etapa 7. API Y Panel

Objetivo:

- consultar, validar y exportar la informacion.

Tareas:

- crear endpoints de lectura;
- crear exportacion CSV;
- construir tabla administrativa;
- agregar filtros y detalle por negocio;
- mostrar evidencias y fuentes.

Entregables:

- panel usable internamente;
- API lista para integraciones;
- exportacion operativa.

## Etapa 8. Operacion Recurrente

Objetivo:

- convertir el MVP en un sistema mantenible.

Tareas:

- calendarizar jobs;
- monitorear errores;
- revalidar enlaces rotos;
- revisar registros ambiguos;
- recalibrar scoring.

Entregables:

- rutina operativa semanal y mensual;
- dataset mas limpio con el tiempo;
- pipeline sostenible.

## Cronograma Orientativo

### Semana 1

- bootstrap del proyecto;
- base de datos;
- migraciones;
- primeros modelos.

### Semana 2

- Google Places;
- discovery por celdas;
- carga inicial de negocios.

### Semana 3

- normalizacion;
- deduplicacion;
- review queue.

### Semana 4

- crawler web;
- extraccion de telefonos;
- extraccion de redes.

### Semana 5

- scoring;
- filtros;
- endpoints de consulta.

### Semana 6

- panel admin;
- exportacion;
- mejoras operativas.

## Operacion En Produccion

Rutina sugerida:

- `todos los dias`: discovery incremental y enrichment;
- `1 vez por semana`: rescore y limpieza de candidatos;
- `1 vez por mes`: verificacion mas profunda y mejoras de reglas.

## Estado Implementado Actual

Actualmente el repositorio ya incluye:

- discovery inicial por Google Places;
- enrichment de websites por crawler HTML;
- scoring centralizado;
- review de conflictos;
- jobs para discovery, enrichment, rescore y dedupe scan;
- worker que procesa jobs pendientes desde base de datos;
- retry con backoff configurable por job fallido;
- recuperacion de jobs `running` stale para evitar que queden colgados;
- deduplicacion basica con merge seguro y derivacion a revision.

## Politica Operativa Del Worker

El worker actual sigue esta politica:

- reclama jobs `pending` solo si `availableAt <= now`;
- puede recuperar jobs `running` que superaron el umbral de stale;
- incrementa `attemptCount` al reclamar el job;
- reencola fallos recuperables hasta `maxAttempts`;
- aplica backoff entre reintentos usando variables de entorno;
- deja trazabilidad por `status`, `error`, `startedAt` y `finishedAt`.

## Monitoreo Basico

Se recomienda registrar:

- cantidad de negocios descubiertos;
- cantidad con web;
- cantidad con telefono;
- cantidad con Instagram;
- cantidad con WhatsApp;
- cantidad de duplicados detectados;
- cantidad de casos en revision;
- porcentaje de enlaces rotos.

## Riesgos Principales

- cambios en fuentes externas;
- resultados ambiguos por nombres genericos;
- datos desactualizados;
- limites de cuota o costo de APIs;
- bloqueos o respuestas incompletas al hacer crawling.

## Mitigaciones

- guardar siempre evidencia y fecha;
- usar scoring de confianza;
- revisar manualmente casos dudosos;
- reintentar jobs con control de errores y backoff;
- trabajar por lotes y con limites de concurrencia.

## Definicion De Terminado Del MVP

El MVP esta terminado cuando:

- existe una base consultable de negocios de Rio Grande;
- el sistema descubre nuevos registros automaticamente;
- se detectan redes y telefonos en un subconjunto util;
- hay ranking por repercusion;
- existe API para revisar y exportar;
- el procesamiento asincronico corre fuera del request con retries basicos;
- se puede volver a correr sin romper datos previos.

## Siguiente Paso Despues Del MVP

Una vez validado el motor interno, se puede avanzar con:

- directorio publico;
- landing por rubro;
- recomendaciones comerciales;
- campañas de contacto;
- expansion a otras ciudades.
