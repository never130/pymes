# Documentacion del Sistema

Este directorio documenta el MVP completo del sistema para descubrir pymes y emprendimientos de `Rio Grande, Tierra del Fuego`, identificar sus `redes sociales`, `telefonos` y una `puntuacion de repercusion`, y publicar esos datos de forma consultable y mejorable en el tiempo.

## Objetivo

Construir un motor de datos que:

- descubra negocios y emprendimientos con presencia publica digital;
- extraiga telefono, sitio web y enlaces a redes sociales;
- calcule una prioridad o repercusion operativa;
- guarde evidencia y fuente de cada dato;
- permita revision manual y actualizacion periodica.

## Orden De Lectura

1. `01-vision-y-alcance.md`
2. `02-arquitectura-y-pipeline.md`
3. `03-datos-scoring-api.md`
4. `04-roadmap-operacion.md`
5. `05-blueprint-tecnico.md`

## Resultado Esperado Del MVP

Al finalizar la primera version, el sistema debe permitir:

- descubrir negocios de Rio Grande desde fuentes publicas;
- encontrar perfiles sociales y telefonos cuando existan;
- ordenar por relevancia y nivel de confianza;
- filtrar por rubro, red social y disponibilidad de contacto;
- exportar la base para usarla en un directorio o CRM.

## Principios Del Proyecto

- `Cobertura antes que perfeccion`: buscar la mayor cobertura posible sin exigir 100%.
- `Trazabilidad`: cada dato debe guardar su fuente.
- `Confianza separada de popularidad`: no mezclar evidencia con impacto.
- `Automatizacion con revision`: automatizar lo repetible y revisar lo ambiguo.
- `Mejora continua`: reejecutar el pipeline y enriquecer la base periodicamente.

## Resumen Del Flujo

1. Descubrir negocios desde Google Places y fuentes locales.
2. Normalizar nombres, telefonos, dominios y categorias.
3. Deduplicar negocios repetidos.
4. Enriquecer cada negocio visitando su web y buscando redes.
5. Buscar redes por web publica cuando falten enlaces directos.
6. Calcular `confidence_score` y `popularity_score`.
7. Mostrar resultados en panel interno y API.
8. Revisar casos dudosos y actualizar periodicamente.
