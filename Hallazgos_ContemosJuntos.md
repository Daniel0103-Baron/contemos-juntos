**INFORME DE HALLAZGOS DE SEGURIDAD**

Contemos Juntos --- Sistema Avanzado de Gestión Humanitaria

**Herramientas utilizadas:**

ZAP by Checkmarx (v2.17.0) · Revisión manual

**Sitio analizado:**

https://contemos-juntos.onrender.com

**Fecha:**

4 de mayo de 2026

**Autores**:

Juan Gonzalez Padilla

Juan Diego Fuentes Paternina

Andrea Carolina Polo Carmona

Jose David Pertuz Ochoa

# 1. Resumen Ejecutivo

Se realizó una evaluación de seguridad sobre la aplicación web Contemos
Juntos, combinando el escaneo automatizado con ZAP by Checkmarx y una
revisión manual de los principales flujos de usuario. El análisis arrojó
un total de 9 hallazgos distribuidos en cuatro categorías: seguridad de
cabeceras HTTP, exposición de información, almacenamiento inseguro de
credenciales y errores de manejo de rutas.

No se detectaron vulnerabilidades de nivel Alto. Los hallazgos de mayor
prioridad son de nivel Medio y corresponden a configuraciones de
seguridad ausentes en las cabeceras HTTP, así como al almacenamiento de
credenciales en localStorage, lo cual expone al sistema ante ataques
XSS.

  ---------------------- ----------------- ------------------------- ------------
  **Categoría**          **Nivel**         **Hallazgo**              **Fuente**

  Seguridad de cabeceras **Medio**         CSP no configurada        ZAP
  HTTP                                                               

  Seguridad de cabeceras **Medio**         Falta cabecera            ZAP
  HTTP                                     Anti-Clickjacking         

  Seguridad de cabeceras **Bajo**          HSTS no establecido       ZAP
  HTTP                                                               

  Exposición de          **Bajo**          Divulgación de marcas de  ZAP
  información                              tiempo Unix               

  Almacenamiento         **Medio**         Credenciales guardadas en Manual
  inseguro                                 localStorage              

  Manejo de rutas        **Medio**         Error 404 al recargar     Manual
                                           rutas del frontend        

  Caché y configuración  **Informativo**   Respuesta recuperada de   ZAP
                                           caché                     

  Caché y configuración  **Informativo**   Directivas de control de  ZAP
                                           caché a revisar           

  Tecnología detectada   **Informativo**   Aplicación web moderna    ZAP
                                           identificada (SPA)        
  ---------------------- ----------------- ------------------------- ------------

# 2. Seguridad de Cabeceras HTTP

ZAP detectó la ausencia de tres cabeceras de seguridad en las respuestas
del servidor. Este tipo de hallazgo es común en aplicaciones desplegadas
sin una configuración explícita de seguridad HTTP.

## H-01 · Content Security Policy (CSP) no configurada --- Nivel Medio

**Fuente:** ZAP --- Risk: Medio, Confidence: Alta

**URL afectada:** GET https://contemos-juntos.onrender.com/

La aplicación no incluye la cabecera Content-Security-Policy en sus
respuestas HTTP. Esta cabecera define qué recursos (scripts, estilos,
imágenes) pueden cargarse en la página, y su ausencia deja abierta la
puerta a ataques de inyección de scripts (XSS) y carga de recursos
externos maliciosos.

Recomendación: definir una política CSP restrictiva en el servidor. Como
mínimo, configurar default-src \'self\' para restringir la carga de
recursos al mismo origen. La política puede refinarse según los dominios
externos que la aplicación usa legítimamente.

## H-02 · Falta de cabecera Anti-Clickjacking --- Nivel Medio

**Fuente:** ZAP --- Risk: Medio, Confidence: Media · OWASP 2021 A05 /
CWE-1021

**URL afectada:** GET https://contemos-juntos.onrender.com/

Las respuestas no incluyen ni la cabecera X-Frame-Options ni la
directiva frame-ancestors de la CSP. Esto permite que la aplicación sea
incrustada en un iframe por otro sitio, facilitando ataques de
Clickjacking donde el usuario interactúa con la interfaz sin saberlo.

Recomendación: agregar la cabecera X-Frame-Options: DENY en el servidor,
o incluir frame-ancestors \'none\' en la política CSP. Si se requiere
incrustar la app en algún contexto controlado, usar SAMEORIGIN.

## H-03 · Strict-Transport-Security (HSTS) no establecido --- Nivel Bajo

**Fuente:** ZAP --- Risk: Bajo, Confidence: Alta

**URL afectada:** GET https://contemos-juntos.onrender.com/robots.txt

La cabecera Strict-Transport-Security no está presente en las respuestas
del servidor. Sin ella, un navegador podría aceptar conexiones HTTP sin
cifrar hacia el sitio en ciertas circunstancias, permitiendo ataques de
degradación de protocolo (SSL stripping).

Recomendación: configurar la cabecera Strict-Transport-Security:
max-age=31536000; includeSubDomains. Onrender.com ya fuerza HTTPS, por
lo que esta cabecera puede agregarse desde el código del servidor
(Express middleware o configuración del hosting).

# 3. Hallazgos de Revisión Manual

Los siguientes hallazgos fueron identificados durante la inspección
manual de los flujos principales de la aplicación: inicio de sesión y
navegación en el panel de control.

## H-04 · Credenciales almacenadas en localStorage --- Nivel Medio

**Fuente:** Revisión manual --- inspección de DevTools \> Application \>
Local Storage

Al iniciar sesión y acceder al panel de control, se comprobó que el
token de autenticación (y posiblemente otras credenciales de sesión)
quedan almacenados en localStorage del navegador. Este mecanismo es
accesible desde cualquier script JavaScript que se ejecute en la página,
lo que lo convierte en un vector de exfiltración directo en caso de que
exista una vulnerabilidad XSS, incluso mínima.

La combinación de este hallazgo con la ausencia de CSP (H-01) eleva el
riesgo real: un ataque XSS exitoso podría robar el token de sesión sin
que el usuario lo perciba.

Recomendación: migrar el almacenamiento del token a una cookie HttpOnly
y Secure. Las cookies con el atributo HttpOnly no son accesibles desde
JavaScript, lo que elimina este vector de ataque. Complementar con el
atributo SameSite=Strict para proteger contra CSRF.

## H-05 · Error 404 al recargar rutas del frontend --- Nivel Medio

**Fuente:** Revisión manual --- recarga de página en rutas internas de
la SPA

Al recargar la página estando en una ruta interna de la aplicación (por
ejemplo, /dashboard), el servidor backend responde con un error 404,
indicando que no reconoce esa ruta. Esto ocurre porque la aplicación es
una SPA (Single Page Application) y el enrutamiento se maneja en el
cliente, pero el servidor no está configurado para redirigir todas las
rutas al index.html.

Aunque este hallazgo no representa una vulnerabilidad de seguridad, sí
es un defecto funcional que afecta la disponibilidad de la aplicación y
la experiencia del usuario. Adicionalmente, el mensaje de error puede
revelar información sobre la estructura del servidor.

Recomendación: configurar el servidor para que cualquier ruta no
reconocida retorne el archivo index.html de la SPA, permitiendo que el
router del cliente tome el control. En Express: app.get(\'\*\', (req,
res) =\> res.sendFile(path.join(\_\_dirname, \'public/index.html\'))).
En Onrender, verificar la configuración de Rewrite Rules.

# 4. Exposición de Información

## H-06 · Divulgación de marcas de tiempo Unix --- Nivel Bajo

**Fuente:** ZAP --- Risk: Bajo, Confidence: Baja · 5 instancias
detectadas

**URL afectada:** GET
https://contemos-juntos.onrender.com/assets/index-Bp5HflGc.js

ZAP identificó la presencia de marcas de tiempo en formato Unix
(timestamps numéricos) dentro de los archivos de assets de la
aplicación. Este tipo de información puede ser usada por un atacante
para inferir cuándo fue compilado el código, estimar el ciclo de
actualización del sistema y correlacionar con vulnerabilidades conocidas
de versiones específicas.

Recomendación: aunque el riesgo es bajo, se recomienda revisar si los
timestamps son parte del código fuente o fueron generados durante el
build. Considerar el uso de ofuscación en el proceso de compilación para
producción.

# 5. Caché y Configuración --- Nivel Informativo

## H-07 · Respuesta recuperada de caché

**Fuente:** ZAP --- Informativo, Confidence: Media

Se detectó que algunas respuestas son servidas directamente desde la
caché de Cloudflare (CF-Cache-Status: HIT) sin pasar por el servidor de
origen. Esto es generalmente correcto para recursos estáticos, pero debe
verificarse que no se estén cacheando respuestas que contengan
información sensible o dependiente del usuario autenticado.

Recomendación: revisar las reglas de caché configuradas en Cloudflare
para asegurar que solo se cachean recursos estáticos públicos. Las
respuestas de la API y cualquier contenido autenticado deben incluir
Cache-Control: no-store.

## H-08 · Directivas de control de caché a revisar

**Fuente:** ZAP --- Informativo, Confidence: Baja

La respuesta principal de la aplicación incluye Cache-Control: public,
max-age=0, s-maxage=300. La directiva public podría permitir que proxies
intermedios cacheen la respuesta, lo que puede no ser el comportamiento
deseado para la página principal de una aplicación autenticada.

Recomendación: para la ruta raíz de la SPA, considerar usar
Cache-Control: no-cache, no-store, must-revalidate para evitar que
proxies sirvan versiones antiguas del HTML.

# 6. Consolidado de Hallazgos

  -------- ------------------- ----------------- ------------ -------------------------------
  **ID**   **Hallazgo**        **Nivel**         **Fuente**   **Recomendación clave**

  H-01     CSP no configurada  **Medio**         ZAP          Definir Content-Security-Policy
                                                              con default-src \'self\'

  H-02     Falta cabecera      **Medio**         ZAP          Agregar X-Frame-Options: DENY o
           Anti-Clickjacking                                  frame-ancestors \'none\'

  H-03     HSTS no establecido **Bajo**          ZAP          Configurar
                                                              Strict-Transport-Security con
                                                              max-age mínimo de 1 año

  H-04     Credenciales en     **Medio**         Manual       Migrar token a cookie
           localStorage                                       HttpOnly + Secure +
                                                              SameSite=Strict

  H-05     Error 404 al        **Medio**         Manual       Configurar fallback a
           recargar rutas SPA                                 index.html para todas las rutas
                                                              no reconocidas

  H-06     Divulgación de      **Bajo**          ZAP          Revisar y ofuscar timestamps en
           timestamps Unix                                    el proceso de build de
                                                              producción

  H-07     Respuesta servida   **Informativo**   ZAP          Asegurar que rutas autenticadas
           desde caché                                        no sean cacheadas por proxies

  H-08     Directivas de caché **Informativo**   ZAP          Usar no-cache, no-store para la
           a revisar                                          ruta raíz de la SPA

  H-09     Tecnología SPA      **Informativo**   ZAP          Sin acción requerida. Asegurar
           identificada                                       que el CSP mitigue los riesgos
                                                              propios de SPAs
  -------- ------------------- ----------------- ------------ -------------------------------
