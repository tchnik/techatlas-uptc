# TechAtlas UPTC

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-TechAtlas-245a83)](https://tchnik.github.io/techatlas-uptc/)

**Autor:** Jhonatan Giraldo · Universidad Pedagógica y Tecnológica de Colombia.

Proyecto académico independiente de aprendizaje de sistemas informáticos. No es un sitio oficial de la UPTC.

## Funcionalidades
- Biblioteca de 12 conceptos con búsqueda, categorías y favoritos.
- Seguimiento del avance y cuestionario de cinco preguntas con retroalimentación.
- Modo claro/oscuro persistente, pestañas accesibles, FAQ y progreso de lectura.
- Formulario con validación, autoguardado, restauración, envío POST a Formspree y confirmación tras respuesta exitosa.

## Arquitectura
- `index.html`: HTML5 semántico y estructura de los componentes.
- `assets/base.css`: estilos base y tokens.
- `assets/core.js`: navegación y formulario.
- `assets/enhancements.css`: extensión de tokens, accesibilidad y responsive.
- `assets/learning.js`: lógica educativa ES6+ encapsulada en IIFE.

No requiere frameworks ni dependencias de ejecución. La integración externa requiere conectividad y una cuenta Formspree activa.

## Ejecución
Clonar el repositorio y ejecutar `python -m http.server 8000` desde su raíz. Abrir http://localhost:8000. GitHub Pages publica desde main, carpeta raíz.

## Persistencia
- `ta_learning_theme`: tema visual.
- `ta_learning_saved`: identificadores de favoritos.
- `ta_learning_studied`: identificadores estudiados.
- `ta_learning_best`: mejor puntuación.
- `ta_u3_*`: borrador de contacto y estado de conversión.

El formulario permite borrar sus datos y el panel educativo permite restablecer el avance. No introducir secretos ni datos sensibles. El formulario utiliza `https://formspree.io/f/mbggpbjg` como action HTML y destino AJAX. Se requiere consentimiento nuevo en cada envío; tras éxito se elimina el borrador y se conserva únicamente el indicador de conversión. Se puede iniciar otra solicitud. La recepción real debe comprobarse en Formspree.

## Proceso y verificación
1. Definir público y propuesta educativa.
2. Diseñar estructura semántica y tokens.
3. Integrar componentes interactivos y persistencia.
4. Auditar validación, accesibilidad y fallos de red.
5. Verificar y publicar.

Auditorías del 30/11/2026, previas al último ajuste de Formspree: Lighthouse 100 en rendimiento, accesibilidad, buenas prácticas y SEO en móvil y escritorio; consola sin errores observados. Repetir tras el nuevo despliegue.

Pruebas pendientes de ejecución en navegador: resoluciones 375, 768 y 1280 px; consola; búsqueda y filtros; persistencia tras recarga; cuestionario; envío exitoso y fallido; Lighthouse Performance >= 70. Registrar capturas reales, no simuladas. Los escenarios de uso son ilustrativos, no testimonios reales.

## Créditos
Jhonatan Giraldo. Desarrollo académico asistido por IA; verificar y documentar por separado las sesiones reales de Google AI Studio requeridas por la asignatura.

## Personalización y gestión
Editar los tokens de `assets/base.css`, las extensiones de `assets/enhancements.css` y los conceptos de `assets/learning.js`. El endpoint se modifica en el atributo action de `index.html`.

[Incidencias y tareas del proyecto](https://github.com/tchnik/techatlas-uptc/issues).
