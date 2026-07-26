const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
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

const server = app.listen(PORT, () => {
  console.log(`Connected Care Demo API is running on internal HTTP port ${PORT}`);
});

function shutdown(signal) {
  console.log(`${signal} received. Closing the HTTP server.`);
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
