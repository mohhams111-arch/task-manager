const { hashPassword, comparePassword, generateToken, verifyToken } = require('../utils/authHelpers');

describe('Password Helpers', () => {
  test('should hash password correctly', () => {
    const hash = hashPassword('123456');
    expect(hash).not.toBe('123456');
    expect(hash.length).toBeGreaterThan(0);
  });

  test('should return true for correct password', () => {
    const hash = hashPassword('123456');
    expect(comparePassword('123456', hash)).toBe(true);
  });

  test('should return false for wrong password', () => {
    const hash = hashPassword('123456');
    expect(comparePassword('wrongpass', hash)).toBe(false);
  });
});

describe('Token Helpers', () => {
  const SECRET = 'test_secret';

  test('should generate a valid token', () => {
    const token = generateToken({ id: 1, email: 'test@test.com' }, SECRET, { expiresIn: '1h' });
    expect(token).toBeTruthy();
  });

  test('should verify token and return correct payload', () => {
    const token = generateToken({ id: 1, email: 'test@test.com' }, SECRET, { expiresIn: '1h' });
    const decoded = verifyToken(token, SECRET);
    expect(decoded.id).toBe(1);
    expect(decoded.email).toBe('test@test.com');
  });

  test('should throw error for invalid token', () => {
    expect(() => verifyToken('invalidtoken', SECRET)).toThrow();
  });
});