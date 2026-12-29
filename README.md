# birthdayOS · insideIOS

![Panel de birthdayOS y widget de agenda con tres contactos ficticios](assets/birthdayOS.jpg)

Recuerda cumpleaños y aniversarios desde la pantalla de inicio de tu iPhone. Elige cuándo quieres el aviso y abre la ficha para llamar o felicitar por WhatsApp.

**[Abrir el código para copiar](https://raw.githubusercontent.com/insideiosofficial/insideios-birthdayos/main/birthdayOS.js)** · [Descargas y versiones](https://github.com/insideiosofficial/insideios-birthdayos/releases) · [Informar de un problema](https://github.com/insideiosofficial/insideios-birthdayos/issues/new)

## Instalar en el iPhone

Solo necesitas [Scriptable en la App Store](https://apps.apple.com/es/app/scriptable/id1405459188). Puedes empezar sin dar acceso a Contactos.

1. Abre el [código de birthdayOS](https://raw.githubusercontent.com/insideiosofficial/insideios-birthdayos/main/birthdayOS.js) en Safari. Mantén pulsado el texto, toca **Seleccionar todo** y luego **Copiar**. Si Safari descarga el archivo, abre [birthdayOS.js en GitHub](birthdayOS.js) y usa el botón de copiar el código.
2. En **Scriptable**, pulsa **+** y pega todo el contenido en el editor vacío. Ponle el nombre `birthdayOS`.
3. Pulsa **▶︎**. Verás el panel de birthdayOS. Al cerrar el panel, guarda el script con **Done** o **Listo**.

No necesitas descargar el ZIP del repositorio. El panel y los widgets están incluidos en el mismo script.

## Tu primer aviso

1. En **Inicio**, toca **+**, escribe un nombre y elige una categoría, el día y el mes. El año es opcional para los cumpleaños. Si lo añades, podrás ver la edad que cumple.
2. Activa **Repetir cada año** si corresponde. En **Avisar con antelación**, escribe `0` para recibir el aviso ese día, `1` para el día anterior o `1, 0` para ambos. Guarda la fecha.
3. En **Ajustes → Avisos**, activa las notificaciones, elige la hora y toca **Guardar ajustes**. Permite las notificaciones de Scriptable cuando el iPhone lo solicite.
4. Comprueba el **próximo aviso** en Ajustes. Si la hora de hoy ya ha pasado, se programará la siguiente fecha disponible.

Los avisos que coinciden a la misma hora se agrupan. Abre birthdayOS de vez en cuando para renovar los avisos futuros, especialmente si aparece una advertencia de espacio.

## Añadir el widget

1. Mantén pulsada una zona vacía de la pantalla de inicio. Entra en **Editar → Añadir widget** y busca **Scriptable**.
2. Elige el tamaño y añade el widget. Mantenlo pulsado, toca **Editar widget** y selecciona **birthdayOS** en **Script**. Deja el parámetro vacío.
3. Abre birthdayOS y ve a **Ajustes → Widgets**. Selecciona el mismo tamaño, prueba las vistas y pulsa **Usar esta vista**. Si ya pone **Vista actual**, está guardada.

| Vista | Qué muestra | Tamaños |
| --- | --- | --- |
| Cuenta atrás | La fecha más próxima o una que elijas | Todos |
| Agenda | Los próximos eventos en orden | Todos |
| Calendario | El mes con puntos en los días con eventos | Grande y XL |

El tamaño XL depende del dispositivo. Los widgets del mismo tamaño comparten la vista. Si el cambio tarda en aparecer, pulsa **↻** cuando esté disponible. La actualización también depende de iOS.

## Contactos, calendario y favoritos

- En **Eventos → Importar cumpleaños de Contactos**, concede acceso y selecciona las personas que quieras añadir. Deben tener un cumpleaños guardado. Se copia la foto y el teléfono cuando están disponibles. Revisa el prefijo internacional antes de llamar.
- Toca una ficha que tenga teléfono para abrir WhatsApp o iniciar una llamada. Tú decides qué enviar. Al terminar puedes marcar el cumpleaños como felicitado.
- Desliza la semana en **Inicio** y toca un día para consultar sus tarjetas. Si hoy coinciden varias celebraciones, desliza la tarjeta principal para verlas.
- En **Eventos**, busca por nombre, filtra por categoría o marca tus favoritos con una estrella para que aparezcan primero cuando coincidan varias fechas en la agenda. También puedes guardar ideas de regalos y notas.

## Actualizar y conservar tus datos

En **Ajustes → Datos locales**, toca **Exportar copia JSON** y guarda la copia en un lugar privado. Para actualizar, sustituye el código del script existente por el nuevo y ejecútalo otra vez. Si vienes de insideIOS Moments, cambia su nombre a `birthdayOS` y vuelve a seleccionarlo en el widget si hace falta. Se conserva el archivo de datos anterior.

**Añadir eventos de una copia** incorpora los eventos con identificadores nuevos y mantiene tus ajustes actuales.

## Privacidad y ayuda

El script guarda los datos en el almacenamiento local de Scriptable. La copia JSON contiene datos personales sin cifrar. Los nombres pueden aparecer en las notificaciones de la pantalla bloqueada. Al abrir WhatsApp, el teléfono se incluye en el enlace de WhatsApp.

- **No aparece el panel.** Comprueba que has pegado el archivo completo, desde el comentario de birthdayOS hasta `Script.complete()`.
- **No llega el aviso.** Revisa los permisos de Scriptable en los ajustes de notificaciones del iPhone, la hora y los días configurados en la ficha. Abre el panel para renovar la programación.
- **El widget aparece vacío.** Guarda una fecha futura y comprueba el nombre del script asignado al widget. La vista previa puede enseñar ejemplos cuando aún no hay fechas.

Si necesitas ayuda, [abre una incidencia](https://github.com/insideiosofficial/insideios-birthdayos/issues/new) indicando el modelo, la versión de iOS y Scriptable, el tamaño del widget y los pasos para reproducir el fallo. Oculta nombres, fotos y teléfonos. Nunca adjuntes tu copia JSON.

---

**insideIOS** · [Historial de cambios](CHANGELOG.md) · [Más proyectos](https://github.com/insideiosofficial)
