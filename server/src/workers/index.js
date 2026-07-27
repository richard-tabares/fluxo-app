// NOTA: Workers corren en el mismo proceso que Express para compartir
// el socket de Baileys (no puede compartirse entre procesos).
// Para separar workers en el futuro:
//   1. Crear ruta interna POST /api/internal/send-message sin auth
//   2. Workers hacen HTTP a esa ruta (localhost:3001)
//   3. Restaurar scripts worker:* en package.json

import './message.worker.js';
import './scraping.worker.js';
import './ai.worker.js';
import './campaign.worker.js';

console.log('[Workers] All workers started');
