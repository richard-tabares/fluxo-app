# Control de Tareas

## Nuevas funcionalidad

## Por hacer

## En progreso
- [] cambios en el cargue masivo de leads y cuando se ejecuta el actor desde el boton de ejecutar busqueda:
   - [] en ambos casos, solo debe cargar leads que tengan telefono valido o sitio web, si no tiene alguno de estos dos datos no debe cargarse el lead
   - [] tambien adicionamos una validacion para que no se cargue un leads que ya exista

## Finalizado
- [x] en la creacion de campaña vamos a agregar volver arriba y debe volver a listado campañas
- [x] cuando entro a editar la campaña y doy en cancelar o volver me esta llevando a lista de campañas, debe llevarme a la pagina de la campaña en la que estaba
- [x] la seccion de edicion de campaña tambien debe ocupar el ancho del navegador y al centro, revisa la seccion de listado de campañas para que tomes como referencia
- [x] en la seccion de mensaje hacemos los siguientes cambios:
   - [x] adicionar campos de busqueda en la seccion de mensajes
   - [x] debajo del campos de busque adiciones pildoras para filtrar por campañas
   - [x] ajustar el ancho del chat al espacio disponible del navegador en ancho y alto y quitar border rounded al chat, este solo aplica a esta seccion de mensajes, las demas se quedan como estan
   - [x] habiamos desarrollado una funcion para eliminar mensajes y foto de cada mensaje con un icono de tres puntos, que cuando clico debe abrir un menu con la opcin de eliminar, este menu no esta saliendo, revisa
- [x] modificar mensaje generado por IA para que sea mas largo y mas completo, que tenga mas informacion
   - [x] debe incluir nuestro sitio web — nuevo prompt con estructura 4 pasos, enlace bykor.co y saltos de línea
- [x] adicionar funcion para que se pueda eliminar imagenes en el chat, en cada mensaje cuando pase el mouse encima debe mostrar los tres punto de mas opciones para ir agregando funcionalidades, en este caso implementamos porder eliminar el mensaje junto con su imagen
   - [x] debe incluir nuestro sitio web — nuevo prompt con estructura 4 pasos, enlace bykor.co y saltos de línea
- [x] agregar imagen al mensaje de IA generado, para que se vea mas atractivo y no solo texto
   - [x] debe dar la opcion para cargar la imagen, esta se debe guardar en supabase y luego se debe mostrar en el mensaje generado por IA — múltiples imágenes, galería con upload/delete, Supabase Storage
   - [x] implementar un boton para eliminar la imagen del mensaje generado por IA — icono Trash2 en cada thumbnail
   - [x] esto solo es para el mensaje desde campaña, no para el mensaje de lead — integrado en CampaignWorker → MessageWorker → Baileys
   - [x] debe incluir nuestro sitio web — nuevo prompt con estructura 4 pasos, enlace bykor.co y saltos de línea
- [x] en la seccion de mensajes implementar que se pueda enviar imagenes
   - [x] upload genérico POST /api/upload con multer
   - [x] ChatView con botón Paperclip + menú adjuntar + previews + envío de imágenes
   - [x] render de imágenes en burbujas (outbound e inbound) con lightbox clicable
   - [x] manejo de imageMessage entrante (descarga + re-subida a Supabase)
- [x] verificar conexion a whatsapp, no esta arrogando qr para vincular whatsapp — fixed: .catch() roto, reorden loggedOut, deteccion 405, rotación browser, endpoint/boton reset
- [x] los boton de las modales deben ir a la derecha, siempre el boton de accion importante debe ir a la derecha, y el boton de cancelar a la izquierda
- [x] vamos a crear ua skill del diseño para que se use al momento de diseñar la aplicacion, para que se mantenga un estilo uniforme en toda la aplicacion
- [x] en la seccion de mensajes solo se esta mostrando los primeros negocios y esto es porque aplicamos paginacion en la seccion de lead
   - [x] debe estar separado
   - [x] en esta seccion de mensajes no debe haber paginacion, debe mostrar todos los leads de la campaña, pero solo los que tengan mensajes asociados
- [x] en la seccion de mensajes, debe salir el nombre del negocio y no el nombre del lead (name)
- [x] vamos a adicionar a todos los botones un icono relacionados con cada boton y ojo cuida el padding o margin entre el icono y el texto del boton, que se vea bien
- [x] ajusta contenedor al ancho del navegador, revisar todas las secciones
- [x] quitar la columna del score en la seccion de leads, ya que no estamos usando score para nada
- [x] adicionar boton de crear lead manualmente en la seccion de campaña, para crear un lead manualmente
- [x] opcion para editar lead dentro del lead
- [x] adicionar nombre de la campaña en la seccion de mensajes y asi poder identificar cada lead
- [x] al editar la campaña no carga pagina
- [x] modificar los mensajes de las campañas para que no incluyan el nombre del lead, solo el nombre del negocio
- [x] el boton de eliminar campaña dentro de cada campaña tambien debe eliminar todos los leads asociados a la campaña, y debe aparecer un modal de confirmacion antes de eliminar la campaña
- [x] verificar iconos de la aplicacion, que todo se usen con lucide-react, que no se utilice svg ni otras librerias de iconos, solo lucide-react
- [x] icono de eliminar de leads de toda la campaña con modal de confirmacion antes de eliminar
- [x] Agregar lead desde un archivo CSV
- [x] mejorar diseño frontend a la aplicacion
- [x] variar mensajes automaticos enviados al usuario desde el boton enviar mensajes a prospectos
- [x] nueva funcion que permita escoger la ubicacion en la campaña predefinido, ejemplo, Remedios, Antioquia, que cuando yo empiece a copiar vaya sugiriendo lugares disponibles
- [x] cuando se usa el boton de enviar mensaje a todos leads deberia aparecer un modal de confirmacion, para evitar que se envie por error
- [x] dentro del lead debeberia aparecer el historial de mensajes recientes enviados, recibidos
- [x] dentro de lead debe haber un boton para eliminar el lead
- [x] en la seccion de leads agregar filto de campaña
- [x] cambia estado de los mensajes por enviado, entregado, leido, respondido, error etc
- [x] los mensajes debe tener la hora de envio y la hora de respuesta
- [x] normalizar telefonos antes de guarda en db quitar espacios y + solo dejas numeros
- [x] hay delay al escribir mensaje en el campos de template con IA, revisar que puede estar pasando
- [x] papginacion en la seccion leads
- [x] cuando envio mensaje a usuario, a veces se queda en pending para que se vea el estado real de mensaje debo actualizar la pagina
- [x] en campaña tener opcioes para paremetrizar el envio de mensajes, como por ejemplo:
   - cantidad de mensajes a enviar por dia
   - tiempo entre cada mensaje
   - tiempo entre cada mensaje a un mismo lead
   - si el lead responde, la IA debe cambiar el estado del lead automaticamente dependiendo de la respuesta del lead
   - Solo se envia mensaje a los leads que esten en estado "nuevo"
- [x] En la seccion de mensajes:
   - agregar un boton para enviar mensaje a todos los leads que esten en estado "nuevo"
   - actualmente el scroll se queda pegado en la parte superior, se debe arreglar para que se quede en la parte inferior
- [x] cuando genero mensaje con IA no esta apareciendo, no genera error, pero no trae el mensaje generado
- [x] optimizar velocidad y carga, usar zustand
- [x] Agregar lead manualmente
- [x] Cambios a la seccion de campañas:
   - [x] agregar mas informacion de leads dentro de la informacion de la campaña, numero de leads, cuantos nuevos, contactados, respondidos, calificado y perdidos, debes inclurir estos en datos en forma de cards al inicio de la pagina de la campaña
   - [x] esto mismo tambien debemos aplicarlo donde se listan las campañas, pero con informacion general de las campañas existentes
   - [x] vamos a quitar la seccion leads del menu, ahora esos leads se muestran dentro de la campaña, solo sus leads asociados a la campaña
