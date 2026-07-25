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
import whatsappRoutes from './routes/whatsapp.routes.js';
import whatsappSessionRoutes from './routes/whatsapp.session.routes.js';
import aiRoutes from './routes/ai.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import webhookRoutes from './routes/webhook.routes.js';
import { errorHandler, notFound } from './middleware/errorHandler.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/prospects', prospectRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/scraping', scrapingRoutes);
app.use('/api/whatsapp/session', whatsappSessionRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/settings', settingsRoutes);

app.use('/api/webhooks/whatsapp', webhookRoutes);
app.use('/webhooks/whatsapp', webhookRoutes);

app.use(notFound);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[Server] ProspectAI running on port ${PORT}`);
    console.log(`[Server] Health: http://localhost:${PORT}/api/health`);
  });
}

export default app;
