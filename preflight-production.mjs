#!/usr/bin/env node
import process from 'node:process';
import 'dotenv/config';
const isBuild = process.argv.includes('--build');
const required = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

const missing = required.filter((name) => {
  const value = (process.env[name] || '').trim();
  return !value || /^MY_|^YOUR_|CHANGE_ME|PLACEHOLDER/i.test(value);
});

const projectId = (process.env.VITE_FIREBASE_PROJECT_ID || '').trim();
if (projectId && projectId !== 'eai-ai') {
  console.error('Production preflight failed: VITE_FIREBASE_PROJECT_ID must be exactly "eai-ai".');
  process.exit(1);
}

if (missing.length) {
  console.error('Production preflight failed. Missing or placeholder Firebase web configuration:');
  for (const name of missing) console.error(` - ${name}`);
  console.error('Set these values in the hosting provider build environment. Do not put private server secrets in VITE_* variables.');
  process.exit(1);
}

if (isBuild) {
  console.log('Production Firebase build preflight passed for project eai-ai.');
} else {
  console.log('Production Firebase configuration preflight passed for project eai-ai.');
}
