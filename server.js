const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.join(__dirname, 'data');
const requestsPath = path.join(dataDir, 'requests.json');
const announcementsPath = path.join(dataDir, 'announcements.json');
const locationsPath = path.join(dataDir, 'locations.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function loadJson(filePath, fallback) {
  try {
    const file = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(file);
  } catch (err) {
    console.error(`Failed to read ${filePath}`, err);
    return fallback;
  }
}

function saveJson(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Failed to write ${filePath}`, err);
  }
}

let requests = loadJson(requestsPath, []);
const announcements = loadJson(announcementsPath, []);
const locations = loadJson(locationsPath, []);

app.get('/api/requests', (req, res) => {
  res.json(requests);
});

app.post('/api/requests', (req, res) => {
  const { category, description, attachment } = req.body || {};
  if (!category || !description) {
    return res.status(400).json({ error: 'Category and description are required.' });
  }

  const now = new Date().toISOString();
  const newRequest = {
    id: `req-${Date.now()}`,
    category,
    description,
    status: 'Pending',
    timestamp: now,
    attachment: attachment || ''
  };

  requests.unshift(newRequest);
  saveJson(requestsPath, requests);
  res.status(201).json(newRequest);
});

app.put('/api/requests/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const allowed = ['Pending', 'In Progress', 'Resolved'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const idx = requests.findIndex((r) => r.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Request not found.' });
  }

  requests[idx].status = status;
  saveJson(requestsPath, requests);
  res.json(requests[idx]);
});

app.get('/api/announcements', (req, res) => {
  res.json(announcements);
});

app.get('/api/locations', (req, res) => {
  res.json(locations);
});

const campusResponses = {
  hours: 'Most offices operate 9:00 AM–5:00 PM. Library is 8:00 AM–10:00 PM.',
  library: 'Ewing Memorial Library is near E Block. Silent study rooms on 2nd floor.',
  cafeteria: 'Central Cafeteria is beside S Block. Breakfast deal 8:00–9:00 AM.',
  hostel: 'Hostel quiet hours after 11:00 PM. Visitor entry closes at 9:00 PM.',
  helpdesk: 'For IT issues email helpdesk@fccollege.edu.pk or visit E Block ground floor.',
  directions: 'From main gate: E Block straight ahead, S Block left near auditorium, Library right of main quad.'
};

function isCampusQuestion(message) {
  const text = message.toLowerCase();
  const campusKeywords = ['campus', 'fcc', 'forman', 'college', 'hostel', 'library', 'cafeteria', 'class', 'building', 'block', 'gate', 'admission', 'advisor', 'registrar', 'fee', 'tuition', 'map', 'direction', 'labs', 'wifi', 'parking'];
  return campusKeywords.some((k) => text.includes(k));
}

app.post('/api/ai', (req, res) => {
  const { message } = req.body || {};
  if (!message) {
    return res.status(400).json({ reply: 'Please send a campus-related question.' });
  }

  const text = message.toLowerCase();
  const refuses = ['personal', 'phone', 'address', 'gossip', 'grades', 'transcript', 'cgpa', 'social security', 'credit card'];
  if (!isCampusQuestion(text) || refuses.some((k) => text.includes(k))) {
    return res.json({ reply: 'I only answer Forman Christian College Lahore campus questions and cannot handle personal data.' });
  }

  let reply = campusResponses.directions;
  if (text.includes('time') || text.includes('hour')) reply = campusResponses.hours;
  else if (text.includes('library')) reply = campusResponses.library;
  else if (text.includes('cafeteria') || text.includes('canteen') || text.includes('food')) reply = campusResponses.cafeteria;
  else if (text.includes('hostel') || text.includes('dorm')) reply = campusResponses.hostel;
  else if (text.includes('it') || text.includes('wifi') || text.includes('password') || text.includes('account')) reply = campusResponses.helpdesk;

  res.json({ reply });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', requests: requests.length });
});

app.listen(PORT, () => {
  console.log(`Campus app running on http://localhost:${PORT}`);
});

