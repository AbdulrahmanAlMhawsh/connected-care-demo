const express = require('express');
const path = require('path');

const fs = require('fs');
const https = require('https');

const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL || '';
const DATABASE_NAME = process.env.DATABASE_NAME || 'connected_care_demo';

const TLS_KEY_PATH =
  process.env.TLS_KEY_PATH ||
  path.join(__dirname, '..', 'certs', 'server', 'localhost.key.pem');

const TLS_CERT_PATH =
  process.env.TLS_CERT_PATH ||
  path.join(__dirname, '..', 'certs', 'server', 'localhost.cert.pem');

  
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const mockPatients = [
  { id: 1, name: 'Test Patient One', status: 'active', department: 'Connected Care' },
  { id: 2, name: 'Test Patient Two', status: 'inactive', department: 'Social Care' }
];

const mockAppointments = [
  { id: 1, patientId: 1, date: '2026-07-10', type: 'Video Consultation' },
  { id: 2, patientId: 2, date: '2026-07-11', type: 'Follow-up Appointment' }
];

let mongoClient;
let database;
let dbStatus = 'not configured';

async function connectToDatabase() {
  if (!DATABASE_URL) {
    console.log('DATABASE_URL is not set. The app will use mock data only.');
    return;
  }

  try {
    mongoClient = new MongoClient(DATABASE_URL);
    await mongoClient.connect();
    database = mongoClient.db(DATABASE_NAME);
    dbStatus = 'connected';
    console.log(`Connected to MongoDB database: ${DATABASE_NAME}`);
  } catch (error) {
    dbStatus = 'connection failed';
    console.error('MongoDB connection failed:', error.message);
  }
}

async function getCollectionData(collectionName, fallbackData) {
  if (!database) {
    return { source: 'mock-data', data: fallbackData };
  }

  const collection = database.collection(collectionName);
  const existingData = await collection.find({}, { projection: { _id: 0 } }).toArray();

  if (existingData.length === 0) {
    await collection.insertMany(fallbackData);
    return { source: 'mongodb-seeded-demo-data', data: fallbackData };
  }

  return { source: 'mongodb', data: existingData };
}

app.get('/api', (req, res) => {
  res.json({
    project: 'Connected Care Deployment Demo',
    message: 'Simple Healthcare IT demo API for Docker and Kubernetes practice.',
    note: 'Only fictional demo data is used. No real patient data.',
    endpoints: ['/health', '/patients', '/appointments']
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'connected-care-demo-api',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

app.get('/patients', async (req, res) => {
  try {
    const result = await getCollectionData('patients', mockPatients);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Could not load patients', details: error.message });
  }
});

app.get('/appointments', async (req, res) => {
  try {
    const result = await getCollectionData('appointments', mockAppointments);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Could not load appointments', details: error.message });
  }
});

const tlsOptions = {
  key: fs.readFileSync(TLS_KEY_PATH),
  cert: fs.readFileSync(TLS_CERT_PATH),
  minVersion: 'TLSv1.2'
};

const httpsServer = https.createServer(tlsOptions, app);

httpsServer.listen(PORT, async () => {
  console.log(`Connected Care Demo API is running at https://localhost:${PORT}`);
  await connectToDatabase();
});

process.on('SIGINT', async () => {
  if (mongoClient) {
    await mongoClient.close();
  }
  process.exit(0);
});


