import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes.js';
import campaignRoutes from './routes/campaign.routes.js';
import prospectRoutes from './routes/prospect.routes.js';
import messageRoutes from './routes/message.routes.js';
import scrapingRoutes from './routes/scraping.routes.js';
import whatsappSessionRoutes from './routes/whatsapp.session.routes.js';
import aiRoutes from './routes/ai.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import placesRoutes from './routes/places.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import { errorHandler, notFound } from './middleware/errorHandler.middleware.js';
import { rateLimiter } from './middleware/rateLimiter.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/auth', rateLimiter({ windowMs: 60000, max: 40 }), authRoutes);
app.use('/api/campaigns', rateLimiter({ windowMs: 60000, max: 60 }), campaignRoutes);
app.use('/api/prospects', rateLimiter({ windowMs: 60000, max: 60 }), prospectRoutes);
app.use('/api/messages', rateLimiter({ windowMs: 60000, max: 60 }), messageRoutes);
app.use('/api/scraping', rateLimiter({ windowMs: 60000, max: 20 }), scrapingRoutes);
app.use('/api/whatsapp/session', rateLimiter({ windowMs: 60000, max: 40 }), whatsappSessionRoutes);
app.use('/api/ai', rateLimiter({ windowMs: 60000, max: 60 }), aiRoutes);
app.use('/api/settings', rateLimiter({ windowMs: 60000, max: 40 }), settingsRoutes);
app.use('/api/places', rateLimiter({ windowMs: 60000, max: 30 }), placesRoutes);
app.use('/api/upload', rateLimiter({ windowMs: 60000, max: 30 }), uploadRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(notFound);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[Server] ProspectAI running on port ${PORT}`);
    console.log(`[Server] Health: http://localhost:${PORT}/api/health`);
    import('./workers/index.js')
      .catch(err => console.error('[Workers] Failed to start:', err.message));
  });
}

export default app;
