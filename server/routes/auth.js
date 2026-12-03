const { Router } = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { JWT_SECRET, requireAuth } = require('../middleware/auth');
const { db, newId, save, presentUser, seedCompanyCategories } = require('../data/store');
const { USERNAME, rules, pick, badRequest, conflict } = require('../lib/validate');

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.isTest ? 1000 : 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts, try again later' },
});

const registerSchema = {
  companyName: { rule: rules.text(100), required: true },
  username: { rule: rules.pattern(USERNAME), required: true },
  name: { rule: rules.text(100), required: true },
  password: { rule: rules.password(), required: true },
};

// Compared against when the username is unknown so response time does not reveal valid usernames.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

function issueToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: config.jwtExpiresIn,
  });
}

router.post('/login', authLimiter, (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }

  const user = db.users.find((item) => item.username === username.trim());
  const valid = bcrypt.compareSync(password, user ? user.passwordHash : DUMMY_HASH);

  if (!user || !valid || user.disabled) {
    return res.status(401).json({
      success: false,
      message: 'Invalid username or password',
    });
  }

  return res.json({ success: true, token: issueToken(user), user: presentUser(user) });
});

router.post('/register', authLimiter, (req, res) => {
  const { data, error } = pick(req.body, registerSchema);
  if (error) {
    return badRequest(res, error);
  }

  const taken = db.users.some(
    (user) => user.username.toLowerCase() === data.username.toLowerCase(),
  );
  if (taken) {
    return conflict(res, 'Username already exists');
  }

  const companyTaken = db.companies.some(
    (company) => company.name.toLowerCase() === data.companyName.toLowerCase(),
  );
  if (companyTaken) {
    return conflict(res, 'Company name already exists');
  }

  // Registering creates a new company; the registrant becomes its owner and first admin.
  const user = {
    id: newId('usr'),
    username: data.username,
    name: data.name,
    role: 'admin',
    passwordHash: bcrypt.hashSync(data.password, 10),
    disabled: false,
  };
  const company = {
    id: newId('cmp'),
    name: data.companyName,
    ownerId: user.id,
    createdAt: new Date().toISOString(),
  };
  user.companyId = company.id;

  db.companies.push(company);
  db.users.push(user);
  db.categories.push(...seedCompanyCategories(company.id));
  save();

  return res.status(201).json({
    success: true,
    token: issueToken(user),
    user: presentUser(user),
  });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ success: true, user: presentUser(req.user) });
});

module.exports = router;
