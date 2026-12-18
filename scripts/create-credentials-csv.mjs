import 'dotenv/config';
import { chmodSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const accounts = [
  {
    account: 'saucedemo.standard',
    username: 'SAUCEDEMO_USERNAME',
    password: 'SAUCEDEMO_PASSWORD',
  },
  {
    account: 'saucedemo.lockedOut',
    username: 'SAUCEDEMO_LOCKED_OUT_USERNAME',
    password: 'SAUCEDEMO_PASSWORD',
  },
  {
    account: 'saucedemo.problem',
    username: 'SAUCEDEMO_PROBLEM_USERNAME',
    password: 'SAUCEDEMO_PASSWORD',
  },
  {
    account: 'saucedemo.performanceGlitch',
    username: 'SAUCEDEMO_PERFORMANCE_USER',
    password: 'SAUCEDEMO_PASSWORD',
  },
  {
    account: 'saucedemo.error',
    username: 'SAUCEDEMO_ERROR_USER',
    password: 'SAUCEDEMO_PASSWORD',
  },
  {
    account: 'saucedemo.visual',
    username: 'SAUCEDEMO_VISUAL_USER',
    password: 'SAUCEDEMO_PASSWORD',
  },
  {
    account: 'restfulBooker',
    username: 'RESTFUL_BOOKER_USERNAME',
    password: 'RESTFUL_BOOKER_PASSWORD',
  },
];

function requiredEnvironmentValue(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function escapeCsvField(value) {
  return `"${value.replaceAll('"', '""')}"`;
}

const csvRows = [
  'account,username,password',
  ...accounts.map(({ account, username, password }) =>
    [account, requiredEnvironmentValue(username), requiredEnvironmentValue(password)]
      .map(escapeCsvField)
      .join(','),
  ),
];
const credentialsPath = resolve(
  process.cwd(),
  'test-data/credentials.csv',
);

writeFileSync(credentialsPath, `${csvRows.join('\n')}\n`, { mode: 0o600 });
chmodSync(credentialsPath, 0o600);
console.log(`Created credentials CSV with ${accounts.length} account rows.`);
