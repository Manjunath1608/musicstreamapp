const jwt = require('jsonwebtoken');
const config = require('../config/env');

const JWT_SECRET = config.jwt.secret;
const JWT_EXPIRES_IN = '7d'; // Token expires in 7 days

exports.generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

exports.decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return null;
  }
};