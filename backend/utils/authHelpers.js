const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const hashPassword = (password) => bcrypt.hashSync(password, 10);
const comparePassword = (plain, hashed) => bcrypt.compareSync(plain, hashed);
const generateToken = (payload, secret, options) => jwt.sign(payload, secret, options);
const verifyToken = (token, secret) => jwt.verify(token, secret);

module.exports = { hashPassword, comparePassword, generateToken, verifyToken };