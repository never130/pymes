# Vision Y Alcance

## Problema

No existe una fuente unica que liste todas las pymes y emprendimientos de `Rio Grande, Tierra del Fuego` con sus redes sociales, telefonos y nivel de repercusion.

Los datos estan dispersos entre:

- Google Maps;
- sitios web propios;
- perfiles sociales;
- directorios publicos;
- ferias y camaras empresarias;
- publicaciones y resultados de buscadores.

## Objetivo Del MVP

Construir un sistema que encuentre la `mayor cobertura posible` de pymes y emprendimientos locales con enfoque en:

- `nombre del negocio`;
- `rubro`;
- `direccion o zona`;
- `telefono`;
- `sitio web`;
- `Instagram`;
- `Facebook`;
- `WhatsApp`;
- `otras redes detectadas`;
- `repercusion estimada`;
- `nivel de confianza de los datos`.

## Lo Que Si Hace El MVP

- descubre negocios desde fuentes publicas;
- guarda evidencia y origen de los datos;
- extrae enlaces sociales desde sitios web;
- realiza busquedas secundarias cuando faltan redes;
- ordena los resultados por score;
- permite revisar registros ambiguos;
- se puede ejecutar periodicamente para mejorar la cobertura.

## Lo Que No Hace El MVP

- no garantiza encontrar el 100% de negocios;
- no depende de scraping agresivo de Instagram o Facebook;
- no intenta validar seguidores reales de todas las cuentas;
- no publica de entrada un portal comercial para usuarios finales;
- no reemplaza un trabajo humano de revision en casos dudosos.

## Usuario Principal

El usuario principal del MVP es el operador o administrador del sistema, que necesita:

- descubrir negocios locales;
- validar informacion;
- filtrar por rubro o canal digital;
- exportar datos a CSV o API;
- detectar negocios con mayor impacto digital.

## Criterios De Exito

El MVP se considera util si logra:

- una base consistente de negocios de Rio Grande;
- un porcentaje significativo con telefono o web;
- un subconjunto importante con al menos una red social;
- bajo nivel de duplicados visibles;
- trazabilidad de las fuentes;
- capacidad de reejecucion automatica.

## Principios De Diseno

### 1. Cobertura Incremental

Primero se construye una base util, luego se amplian fuentes y reglas.

### 2. Evidencia Primero

Cada telefono o red social debe guardar:

- fuente;
- fecha de captura;
- nivel de confianza.

### 3. Popularidad Separada De Confianza

Un negocio puede tener alta popularidad pero baja certeza del perfil detectado, o al reves.

### 4. Automatizar Lo Repetible

Se automatizan descubrimiento, normalizacion, busqueda y scoring.

### 5. Revisar Lo Ambiguo

Los casos dudosos van a cola de revision en lugar de descartarse o publicarse sin control.

## Alcance Geografico Inicial

El sistema se disena para una primera ciudad:

- `Rio Grande`
- `Tierra del Fuego`
- `Argentina`

Luego se podra replicar el mismo flujo en otras ciudades cambiando:

- celdas geograficas;
- categorias;
- fuentes institucionales;
- ajustes de scoring.
