const { existsSync, copyFileSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const destination = path.join(root, 'apps/api/.env');
if (existsSync(destination)) {
  console.log('apps/api/.env already exists; kept your configuration.');
} else if (existsSync(path.join(root, '.env'))) {
  copyFileSync(path.join(root, '.env'), destination);
  console.log('Copied your existing root .env to apps/api/.env.');
} else {
  const example = readFileSync(path.join(root, 'apps/api/.env.example'), 'utf8');
  writeFileSync(
    destination,
    example.replace('replace-with-a-long-random-secret', randomBytes(48).toString('hex')),
    { mode: 0o600 },
  );
  console.log('Created apps/api/.env with a generated JWT secret. Set MONGO_URI if needed.');
}
console.log('Start MongoDB, then run npm run dev. Frontend: http://127.0.0.1:3000');
