const express = require('express');
const cookieSession = require('cookie-session');
const bcrypt = require('bcrypt');
const { randomUUID } = require('node:crypto');
const { createApp } = require('../src/app');
const { initializeDatabase } = require('../src/database/database');
const { seedDemoJobs } = require('../src/database/seedJobs');

async function start() {
  const port = Number(process.argv[2] || 3048);
  if (port === 3047) {
    const redirect = express();
    redirect.use((_request, response) => {
      response.set('Cache-Control', 'no-store').redirect('http://localhost:3048/preview');
    });
    redirect.listen(port, '127.0.0.1', () => console.log('Old preview redirects to the live review'));
    return;
  }
  const db = await initializeDatabase(':memory:');
  await seedDemoJobs(db);
  const row = await db.run(
    'INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)',
    'Preview Recruiter', 'recruiter@preview.example', await bcrypt.hash(randomUUID(), 10), 'recruiter'
  );
  const sessionSecret = randomUUID();
  const app = express();
  const session = cookieSession({ name: 'careerconnect_session', keys: [sessionSecret], sameSite: 'lax' });
  app.get('/preview', session, (request, response) => {
    request.session.userId = row.lastID;
    response.set('Cache-Control', 'no-store').redirect('/recruiter/dashboard');
  });
  app.use(createApp(db, { sessionSecret }));
  app.listen(port, '127.0.0.1', () => console.log('Recruiter review available on localhost port', port));
}
start().catch((error) => { console.error(error); process.exitCode = 1; });
