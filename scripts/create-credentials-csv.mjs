import 'dotenv/config';
import { chmodSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const credentialsCsv = process.env.CREDENTIALS_CSV;
if (!credentialsCsv?.trim()) {
  throw new Error('Missing required environment variable: CREDENTIALS_CSV');
}

const credentialsPath = resolve(
  process.cwd(),
  'test-data/credentials.csv',
);

const csvContents = credentialsCsv.endsWith('\n')
  ? credentialsCsv
  : `${credentialsCsv}\n`;
writeFileSync(credentialsPath, csvContents, { mode: 0o600 });
chmodSync(credentialsPath, 0o600);
console.log('Created credentials CSV.');
