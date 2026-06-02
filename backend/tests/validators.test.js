const { validateRegister, validateLogin, validateTask } = require('../utils/validators');

describe('validateRegister', () => {
  test('should return error if fields are missing', () => {
    const errors = validateRegister('', '', '');
    expect(errors).toContain('All fields are required.');
  });

  test('should return error if password is too short', () => {
    const errors = validateRegister('user', 'user@test.com', '123');
    expect(errors).toContain('Password must be at least 6 characters.');
  });

  test('should return error if email is invalid', () => {
    const errors = validateRegister('user', 'invalidemail', '123456');
    expect(errors).toContain('Invalid email format.');
  });

  test('should return no errors for valid input', () => {
    const errors = validateRegister('user', 'user@test.com', '123456');
    expect(errors).toHaveLength(0);
  });
});

describe('validateLogin', () => {
  test('should return error if fields are missing', () => {
    const errors = validateLogin('', '');
    expect(errors).toContain('Email and password are required.');
  });

  test('should return no errors for valid input', () => {
    const errors = validateLogin('user@test.com', '123456');
    expect(errors).toHaveLength(0);
  });
});

describe('validateTask', () => {
  test('should return error if title is missing', () => {
    const errors = validateTask('', 'high', 'pending');
    expect(errors).toContain('Title is required.');
  });

  test('should return error for invalid priority', () => {
    const errors = validateTask('Task', 'urgent', 'pending');
    expect(errors).toContain('Invalid priority.');
  });

  test('should return error for invalid status', () => {
    const errors = validateTask('Task', 'high', 'in-progress');
    expect(errors).toContain('Invalid status.');
  });

  test('should return no errors for valid input', () => {
    const errors = validateTask('Task', 'high', 'pending');
    expect(errors).toHaveLength(0);
  });

  test('should return no errors when priority and status are undefined', () => {
    const errors = validateTask('Task', undefined, undefined);
    expect(errors).toHaveLength(0);
  });
});