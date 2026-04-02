import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

const SECRET = process.env.JWT_SECRET || 'my-super-secret-key-123';

export function generateToken(user) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expireAt = issuedAt + (60 * 60 * 24 * 7);

  const payload = {
    iss: 'plabcoach',
    iat: issuedAt,
    exp: expireAt,
    jti: uuidv4(),
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    contact_number: user.contact_number,
  };

  return jwt.sign(payload, SECRET, { noTimestamp: true });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}