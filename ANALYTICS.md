# Google Analytics 4

Measurement ID: `G-VEPY05EEQX`. Integración gtag.js en el layout compartido de Astro.

## Consentimiento

- Consent Mode básico: ningún script de Google ni solicitud de Analytics antes de aceptar.
- `analytics_storage`, `ad_storage`, `ad_user_data` y `ad_personalization` comienzan denegados.
- Aceptar concede únicamente `analytics_storage`. Google Signals y personalización publicitaria quedan desactivados.
- Preferencia guardada localmente en `asterisk-analytics-consent-v1`. El enlace del footer permite modificarla.
- Retirar el permiso desactiva GA, elimina sus cookies y recarga la página para descargar el runtime de Google.
- La preferencia local es necesaria para recordar la elección, no un identificador analítico.

## Medición

Una configuración por documento, con `send_page_view: true`. No hay envío manual adicional de `page_view`, `click`, `scroll`, `form_start` o `form_submit`.

La URL de medición conserva solo el pathname canónico y los parámetros `utm_source`, `utm_medium`, `utm_campaign`, `utm_id`, `utm_term` y `utm_content`, con valores de hasta 100 caracteres alfanuméricos, guiones o guiones bajos. Usar códigos de campaña, nunca datos personales. Se omiten otras queries y fragmentos. El referente se limita al origen.

| Evento | Disparador |
| --- | --- |
| `whatsapp_click` | Enlaces hacia wa.me, api.whatsapp.com o web.whatsapp.com |
| `asterisksuite_click` | CTA marcado `data-analytics-erp="true"`, enlace interno a /asterisksuite/ o enlace heredado a #asterisksuite. Una sola emisión aunque coincidan varios criterios. |
| `documentation_click` | Enlace al dominio docs.asterisksuite.cloud |
| `generate_lead` | Confirmación HTTP exitosa y `success: true` del proveedor del formulario |

Los eventos llevan `source_page` y `button_location`. No se envían textos del botón, mensajes, nombres, emails, tokens de solicitud ni contenido de formularios.

El CTA de ERP que abre WhatsApp genera un `whatsapp_click` y un `asterisksuite_click`: son dos clasificaciones distintas del mismo clic, no dos leads. No sumar ambos eventos como solicitudes.

`Formulario.astro` actualmente no se renderiza en ninguna ruta pública. Su integración de éxito queda preparada; visitar `/gracias/`, enviar sin confirmación o hacer clic en WhatsApp no genera `generate_lead`.

## Configuración en la propiedad GA4

El repositorio no tiene acceso administrativo a la propiedad. Tras publicar:

1. Verificar el flujo existente G-VEPY05EEQX en Tiempo real o Tag Assistant, aceptando analítica.
2. Crear dimensiones personalizadas de alcance evento para `button_location` y `source_page` si se necesitan en informes.
3. Marcar `generate_lead` como evento clave cuando exista el formulario activo; no convertir clics en leads confirmados.
4. Mantener Signals/funciones publicitarias y recopilación de datos proporcionados por usuarios desactivados en la propiedad. No agregar otra instalación de GA desde Netlify o Tag Manager.
5. Revisar medición mejorada en el flujo. Los eventos automáticos son distintos de los eventos comerciales y no deben sumarse como conversiones duplicadas.

## Verificación realizada

- Build Astro y comprobación de JSON-LD, sitemap y canonical existentes.
- Chromium sobre `dist/`: primera visita, rechazo persistido, aceptación repetida, revocación y limpieza de cookies.
- Una etiqueta/configuración por documento; un evento de cada tipo por clic.
- UTM conservadas y query/fragmento ajenos eliminados de `page_location`.
- Formulario en fixture con respuestas simuladas: errores sin lead, éxito único y doble envío bloqueado.
- Etiqueta Google interceptada durante las pruebas para evitar contaminar la propiedad real. La recepción en GA4 debe verificarse tras el despliegue.
