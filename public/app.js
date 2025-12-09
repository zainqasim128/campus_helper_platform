const API = '';

const requestsTable = document.querySelector('#requests-table tbody');
const announcementsList = document.getElementById('announcements');
const form = document.getElementById('request-form');
const statusEl = document.getElementById('form-status');
const attachmentInput = document.getElementById('attachment');

const chatLog = document.getElementById('chat-log');
const chatInput = document.getElementById('chat-message');
const chatSend = document.getElementById('chat-send');

let attachmentDataUrl = '';

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Request failed');
  }
  return res.json();
}

function renderRequests(items) {
  requestsTable.innerHTML = '';
  items.forEach((req) => {
    const tr = document.createElement('tr');

    const attachmentCell =
      req.attachment && req.attachment.startsWith('data:')
        ? `<a class="attachment" href="${req.attachment}" target="_blank" rel="noreferrer">View</a>`
        : '';

    tr.innerHTML = `
      <td>${req.category}</td>
      <td>${req.description}</td>
      <td>${formatTime(req.timestamp)}</td>
      <td>
        <select data-id="${req.id}">
          <option ${req.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option ${req.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option ${req.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
        </select>
      </td>
      <td>${attachmentCell}</td>
    `;
    requestsTable.appendChild(tr);
  });
}

async function loadRequests() {
  try {
    const data = await fetchJSON('/api/requests');
    renderRequests(data);
  } catch (err) {
    statusEl.textContent = 'Could not load requests.';
  }
}

async function loadAnnouncements() {
  try {
    const data = await fetchJSON('/api/announcements');
    announcementsList.innerHTML = '';
    data.forEach((a) => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${a.title}</strong><br /><span class="muted">${a.body}</span>`;
      announcementsList.appendChild(li);
    });
  } catch (err) {
    announcementsList.innerHTML = '<li>Failed to load announcements.</li>';
  }
}

function initMap() {
  fetchJSON('/api/locations')
    .then((locations) => {
      const center = [31.5009, 74.3178];
      const map = L.map('map').setView(center, 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap'
      }).addTo(map);

      locations.forEach((loc) => {
        L.marker([loc.lat, loc.lng])
          .addTo(map)
          .bindPopup(`<strong>${loc.name}</strong><br/>${loc.type}<br/>${loc.description}`);
      });
    })
    .catch(() => {
      const mapEl = document.getElementById('map');
      mapEl.innerHTML = 'Map failed to load.';
      mapEl.style.display = 'flex';
      mapEl.style.alignItems = 'center';
      mapEl.style.justifyContent = 'center';
    });
}

attachmentInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) {
    attachmentDataUrl = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    attachmentDataUrl = reader.result;
  };
  reader.readAsDataURL(file);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const category = document.getElementById('category').value;
  const description = document.getElementById('description').value.trim();
  if (!category || !description) {
    statusEl.textContent = 'Category and description are required.';
    return;
  }

  statusEl.textContent = 'Submitting...';
  try {
    await fetchJSON('/api/requests', {
      method: 'POST',
      body: JSON.stringify({ category, description, attachment: attachmentDataUrl })
    });
    form.reset();
    attachmentDataUrl = '';
    statusEl.textContent = 'Request submitted.';
    loadRequests();
  } catch (err) {
    statusEl.textContent = 'Failed to submit request.';
  }
});

requestsTable.addEventListener('change', async (e) => {
  const target = e.target;
  if (target.tagName !== 'SELECT') return;
  const id = target.getAttribute('data-id');
  const status = target.value;
  try {
    await fetchJSON(`/api/requests/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  } catch (err) {
    alert('Could not update status');
  }
});

function addMessage(text, from) {
  const bubble = document.createElement('div');
  bubble.className = `bubble ${from}`;
  bubble.textContent = text;
  chatLog.appendChild(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
}

async function sendMessage() {
  const message = chatInput.value.trim();
  if (!message) return;
  addMessage(message, 'user');
  chatInput.value = '';
  try {
    const { reply } = await fetchJSON('/api/ai', {
      method: 'POST',
      body: JSON.stringify({ message })
    });
    addMessage(reply, 'bot');
  } catch (err) {
    addMessage('Sorry, the assistant is unavailable right now.', 'bot');
  }
}

chatSend.addEventListener('click', sendMessage);
chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    sendMessage();
  }
});

loadRequests();
loadAnnouncements();
initMap();
addMessage('Hi! I can help with Forman Christian College campus info.', 'bot');

