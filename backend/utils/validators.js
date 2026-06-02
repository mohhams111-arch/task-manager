const validateRegister = (username, email, password) => {
  const errors = [];
  if (!username || !email || !password) errors.push('All fields are required.');
  if (password && password.length < 6) errors.push('Password must be at least 6 characters.');
  if (email && !email.includes('@')) errors.push('Invalid email format.');
  return errors;
};

const validateLogin = (email, password) => {
  const errors = [];
  if (!email || !password) errors.push('Email and password are required.');
  return errors;
};

const validateTask = (title, priority, status) => {
  const errors = [];
  if (!title) errors.push('Title is required.');
  if (priority && !['low', 'medium', 'high'].includes(priority)) errors.push('Invalid priority.');
  if (status && !['pending', 'completed'].includes(status)) errors.push('Invalid status.');
  return errors;
};

module.exports = { validateRegister, validateLogin, validateTask };