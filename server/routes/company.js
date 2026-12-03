const { Router } = require('express');
const { requireOwner } = require('../middleware/auth');
const { rules, pick, badRequest, conflict } = require('../lib/validate');
const { db, save, findCompany, presentCompany } = require('../data/store');

const router = Router();

const updateSchema = {
  name: { rule: rules.text(100) },
};

// The caller's own company (taken from the token, never from the URL).
router.get('/', (req, res) => {
  return res.json(presentCompany(findCompany(req.companyId)));
});

router.patch('/', requireOwner, (req, res) => {
  const { data, error } = pick(req.body, updateSchema, { partial: true });
  if (error) {
    return badRequest(res, error);
  }
  const company = findCompany(req.companyId);
  const taken = db.companies.some(
    (item) => item.id !== company.id && item.name.toLowerCase() === data.name.toLowerCase(),
  );
  if (taken) {
    return conflict(res, 'Company name already exists');
  }
  company.name = data.name;
  save();
  return res.json(presentCompany(company));
});

module.exports = router;
