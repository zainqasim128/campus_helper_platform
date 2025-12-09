# FCC Campus Service Desk

A simple full-stack web app for Forman Christian College (Lahore) that centralizes campus service requests, announcements, a campus map, and a lightweight AI campus assistant.

## Features
- Submit service requests with category, description, optional attachment, and auto timestamp.
- Service dashboard to view and update request status (Pending, In Progress, Resolved).
- Leaflet-based campus map with markers for key locations (academic blocks, hostels, cafeteria, library).
- Announcements board with mock updates (read-only).
- AI campus assistant that answers FCC campus questions and refuses personal/unrelated queries.

## Tech Stack
- Backend: Node.js, Express
- Frontend: Vanilla JS, HTML, CSS
- Data: JSON files for requests, announcements, locations
- Map: Leaflet + OpenStreetMap tiles

## Setup Instructions
1) Install Node.js (includes npm).  
2) Install dependencies:
   ```bash
   npm install
   ```

## How to Run Locally
- Default port (3000):
  ```bash
  node server.js
  ```
- Custom port:
  ```bash
  PORT=4000 node server.js
  ```
- Open in browser: `http://localhost:3000` (or your chosen port).

## API Keys
- None required (Leaflet uses public OpenStreetMap tiles; no key needed).

## Team Members
  - Name – M. Zain Qasim 
  - Name – Fizzah Nasir 
  - Name – Yashaal Tariq 

