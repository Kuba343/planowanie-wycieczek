import './database-env';

const jwtSecret = process.env.JWT_SECRET ?? '';
if (!jwtSecret?.trim()) {
  throw new Error('Ustaw JWT_SECRET w środowisku lub w pliku backend/.env.');
}

export { jwtSecret };
