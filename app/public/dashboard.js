const serviceStatus = document.querySelector('#serviceStatus');
const serviceName = document.querySelector('#serviceName');
const dataSourceStatus = document.querySelector('#dataSourceStatus');
const patientCount = document.querySelector('#patientCount');
const appointmentCount = document.querySelector('#appointmentCount');
const patientSource = document.querySelector('#patientSource');
const lastUpdated = document.querySelector('#lastUpdated');
const patientsTable = document.querySelector('#patientsTable');
const appointmentsList = document.querySelector('#appointmentsList');
const refreshButton = document.querySelector('#refreshButton');

function statusBadge(value) {
  const normalized = String(value || 'unknown').toLowerCase();
  let className = 'warning';

  if (['active', 'ok', 'connected'].includes(normalized)) className = normalized;
  if (normalized.includes('mock') || normalized.includes('seeded') || normalized === 'inactive') className = normalized === 'inactive' ? 'inactive' : 'mock';
  if (normalized.includes('failed') || normalized.includes('error')) className = 'failed';

  return `<span class="status-badge ${className}">${value}</span>`;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(date);
}

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return response.json();
}

async function loadDashboard() {
  refreshButton.disabled = true;
  refreshButton.textContent = 'Refreshing';

  try {
    const [health, patients, appointments] = await Promise.all([
      fetchJson('/health'),
      fetchJson('/patients'),
      fetchJson('/appointments')
    ]);

    serviceStatus.innerHTML = statusBadge(health.status);
    serviceName.textContent = health.service;
    dataSourceStatus.innerHTML = statusBadge(health.dataSource);

    const patientData = patients.data || [];
    const appointmentData = appointments.data || [];

    patientCount.textContent = patientData.length;
    appointmentCount.textContent = appointmentData.length;
    patientSource.textContent = `Source: ${patients.source}`;
    lastUpdated.textContent = `Updated: ${new Date(health.timestamp).toLocaleTimeString()}`;

    patientsTable.innerHTML = patientData.map((patient) => `
      <tr>
        <td>${patient.id}</td>
        <td>${patient.name}</td>
        <td>${statusBadge(patient.status)}</td>
        <td>${patient.department}</td>
      </tr>
    `).join('') || '<tr><td colspan="4">No patients available</td></tr>';

    appointmentsList.innerHTML = appointmentData.map((appointment) => `
      <div class="appointment-item">
        <div class="date-box">${formatDate(appointment.date)}</div>
        <div>
          <strong>${appointment.type}</strong>
          <small>Patient ID ${appointment.patientId} · Appointment #${appointment.id}</small>
        </div>
      </div>
    `).join('') || '<p class="empty-state">No appointments available</p>';
  } catch (error) {
    serviceStatus.innerHTML = statusBadge('error');
    serviceName.textContent = error.message;
    dataSourceStatus.innerHTML = statusBadge('unknown');
    patientsTable.innerHTML = '<tr><td colspan="4">Could not load patient data</td></tr>';
    appointmentsList.innerHTML = '<p class="empty-state">Could not load appointment data</p>';
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = 'Refresh';
  }
}

refreshButton.addEventListener('click', loadDashboard);
loadDashboard();
