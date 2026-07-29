# Control de Tareas

## Nuevas funcionalidad

## Por hacer
- [] quitar la columna del score en la seccion de leads, ya que no estamos usando score para nada
- [] ajusta contenedor al ancho del navegador, revisar todas las secciones

## En progreso
- [] adicionar boton de crear lead manualmente, antes lo teniamos en laseccion leads, pero como la quitamos se fue este boton, ahora este boton debe estar en la seccion de campaña, para crear un lead manualmente

## Finalizado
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
