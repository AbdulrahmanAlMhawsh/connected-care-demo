const express = require('express');
const path = require('path');

const fs = require('fs');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 3000;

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
    dataSource: 'fictional-demo-data',
    timestamp: new Date().toISOString()
  });
});

app.get('/patients', (req, res) => {
  res.json({
    source: 'fictional-demo-data',
    data: mockPatients
  });
});

app.get('/appointments', (req, res) => {
  res.json({
    source: 'fictional-demo-data',
    data: mockAppointments
  });
});

const tlsOptions = {
  key: fs.readFileSync(TLS_KEY_PATH),
  cert: fs.readFileSync(TLS_CERT_PATH),
  minVersion: 'TLSv1.2'
};

const httpsServer = https.createServer(tlsOptions, app);

httpsServer.listen(PORT, () => {
  console.log(`Connected Care Demo API is running at https://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  httpsServer.close(() => process.exit(0));
});
