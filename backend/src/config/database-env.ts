import { config } from 'dotenv';

const { parsed } = config();

function isPostgresUrl(value: string | undefined): value is string {
  return /^postgres(?:ql)?:\/\//.test(value ?? '');
}

if (!isPostgresUrl(process.env.DATABASE_URL)) {
  const fileUrl = parsed?.DATABASE_URL;
  if (!isPostgresUrl(fileUrl)) {
    throw new Error('Ustaw DATABASE_URL z prefiksem postgresql:// w backend/.env lub w środowisku.');
  }
  process.env.DATABASE_URL = fileUrl;
}
