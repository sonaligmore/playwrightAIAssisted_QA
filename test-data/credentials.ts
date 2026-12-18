import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type Credentials = {
  username: string;
  password: string;
};

export type CredentialAccount =
  | 'saucedemo.standard'
  | 'saucedemo.lockedOut'
  | 'saucedemo.problem'
  | 'saucedemo.performanceGlitch'
  | 'saucedemo.error'
  | 'saucedemo.visual'
  | 'restfulBooker';

const credentialAccounts: readonly CredentialAccount[] = [
  'saucedemo.standard',
  'saucedemo.lockedOut',
  'saucedemo.problem',
  'saucedemo.performanceGlitch',
  'saucedemo.error',
  'saucedemo.visual',
  'restfulBooker',
];
const knownAccounts = new Set<string>(credentialAccounts);
const credentialsPath = resolve(process.cwd(), 'test-data/credentials.csv');

let cachedCredentials: Map<CredentialAccount, Credentials> | undefined;

export function getCredentials(account: CredentialAccount): Credentials {
  const credentials = loadCredentials().get(account);
  if (!credentials) {
    throw new Error(`Credentials CSV has no row for account "${account}".`);
  }
  return { ...credentials };
}

function loadCredentials(): Map<CredentialAccount, Credentials> {
  if (cachedCredentials) {
    return cachedCredentials;
  }
  if (!existsSync(credentialsPath)) {
    throw new Error(
      'Missing test-data/credentials.csv. Copy test-data/credentials.example.csv and fill in the account values.',
    );
  }

  const lines = readFileSync(credentialsPath, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  const header = lines.shift();
  if (
    header === undefined ||
    parseCsvRow(header).join(',') !== 'account,username,password'
  ) {
    throw new Error(
      'Credentials CSV must start with the header: account,username,password.',
    );
  }

  const credentials = new Map<CredentialAccount, Credentials>();
  for (const [index, line] of lines.entries()) {
    const row = parseCsvRow(line);
    if (row.length !== 3) {
      throw new Error(`Credentials CSV row ${index + 2} must have 3 columns.`);
    }

    const [account, username, password] = row;
    if (!isCredentialAccount(account)) {
      throw new Error(
        `Credentials CSV row ${index + 2} has an unsupported account type.`,
      );
    }
    if (!username || !password) {
      throw new Error(
        `Credentials CSV row ${index + 2} is missing a username or password.`,
      );
    }
    if (credentials.has(account)) {
      throw new Error(
        `Credentials CSV contains duplicate rows for account "${account}".`,
      );
    }

    credentials.set(account, { username, password });
  }

  const missingAccounts = credentialAccounts.filter(
    (account) => !credentials.has(account),
  );
  if (missingAccounts.length > 0) {
    throw new Error(
      `Credentials CSV is missing account rows: ${missingAccounts.join(', ')}.`,
    );
  }

  cachedCredentials = credentials;
  return credentials;
}

function isCredentialAccount(value: string): value is CredentialAccount {
  return knownAccounts.has(value);
}

function parseCsvRow(line: string): string[] {
  const fields: string[] = [];
  let field = '';
  let insideQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (insideQuotes) {
      if (character === '"' && line[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        insideQuotes = false;
      } else {
        field += character;
      }
    } else if (character === ',' ) {
      fields.push(field.trim());
      field = '';
    } else if (character === '"' && field.trim().length === 0) {
      field = '';
      insideQuotes = true;
    } else {
      field += character;
    }
  }

  if (insideQuotes) {
    throw new Error('Credentials CSV contains an unterminated quoted field.');
  }

  fields.push(field.trim());
  return fields;
}
