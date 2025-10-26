import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { initializeDatabase } from './models/database';

// Import routes
import stakeholdersRouter from './routes/stakeholders';
import proposalsRouter from './routes/proposals';
import marketsRouter from './routes/markets';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'govmarket_hub',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password'
};

initializeDatabase(dbConfig);

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API routes
app.use('/api/stakeholders', stakeholdersRouter);
app.use('/api/proposals', proposalsRouter);
app.use('/api/markets', marketsRouter);

// QV/QF Engine endpoints
app.post('/api/qv/calculate', (req, res) => {
  // Mock QV calculation endpoint
  res.json({
    success: true,
    data: {
      message: 'QV calculation endpoint - implementation needed'
    }
  });
});

app.post('/api/qf/distribute', (req, res) => {
  // Mock QF distribution endpoint
  res.json({
    success: true,
    data: {
      message: 'QF distribution endpoint - implementation needed'
    }
  });
});

// AI/ML endpoints
app.post('/api/ai/analyze-proposal', (req, res) => {
  // Mock AI analysis endpoint
  res.json({
    success: true,
    data: {
      message: 'AI proposal analysis endpoint - implementation needed'
    }
  });
});

app.post('/api/ai/match-stakeholders', (req, res) => {
  // Mock stakeholder matching endpoint
  res.json({
    success: true,
    data: {
      message: 'AI stakeholder matching endpoint - implementation needed'
    }
  });
});

app.post('/api/ai/generate-recommendations', (req, res) => {
  // Mock recommendations endpoint
  res.json({
    success: true,
    data: {
      message: 'AI recommendations endpoint - implementation needed'
    }
  });
});

app.get('/api/ai/explain-decision/:id', (req, res) => {
  // Mock decision explanation endpoint
  res.json({
    success: true,
    data: {
      message: `AI decision explanation for ${req.params.id} - implementation needed`
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 GovMarket Hub API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api`);
  console.log(`🔗 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
