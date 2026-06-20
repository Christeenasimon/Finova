require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const rateLimit = require('express-rate-limit');

const apiRouter = require('./routes/api');

const app = express();

// Enable CORS for frontend
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup rate limiter (security)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { msg: 'Too many requests from this IP, please try again after 15 minutes.' }
});
app.use('/api/', limiter);

// Serve uploads statically
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Database connection flag
global.dbFallbackMode = false;

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/finova';
  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 4000 });
    console.log('MongoDB connected successfully!');
    global.dbFallbackMode = false;
  } catch (err) {
    console.warn('\n==================================================================');
    console.warn('WARNING: MongoDB connection failed. Error:');
    console.warn(err.message);
    console.warn('------------------------------------------------------------------');
    console.warn('FINOVA STATUS: Activating local JSON-file Database failover mode.');
    console.warn('All data will be read/written securely to: server/data/*.json');
    console.warn('==================================================================\n');
    global.dbFallbackMode = true;
  }
}

// Mount API routes
app.use('/api', apiRouter);

// Basic health check route
app.get('/', (req, res) => {
  res.json({
    name: 'Finova API Engine',
    version: '1.0.0',
    dbMode: global.dbFallbackMode ? 'JSON File Database (Failover)' : 'MongoDB Atlas (Connected)'
  });
});

module.exports = { app, connectDB };
