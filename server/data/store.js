const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const config = require('../config');
const { orders: seedOrders } = require('./mockOrders');

const file = config.storeFile;

const seedCategories = [
  {
    id: 'plumbing',
    names: { en: 'Plumbing', ru: 'Сантехника', de: 'Sanitär' },
    color: '#1F6F8B',
  },
  {
    id: 'cleaning',
    names: { en: 'Cleaning', ru: 'Чистота', de: 'Reinigung' },
    color: '#2A9D8F',
  },
  {
    id: 'painting',
    names: { en: 'Painting', ru: 'Покраска', de: 'Malerarbeiten' },
    color: '#C17C3A',
  },
];

const LEGACY_CATEGORY_IDS = {
  Сантехника: 'plumbing',
  Чистота: 'cleaning',
  Покраска: 'painting',
};

const seedWorkers = [
  { id: 'wrk-aram', name: 'Арам Казарян', phone: '+374 91 200 101', category: 'plumbing' },
  { id: 'wrk-sona', name: 'Сона Петросян', phone: '+374 93 200 102', category: 'plumbing' },
  { id: 'wrk-nune', name: 'Нуне Мелконян', phone: '+374 77 200 201', category: 'cleaning' },
  { id: 'wrk-ani', name: 'Ани Саргсян', phone: '+374 98 200 202', category: 'cleaning' },
  { id: 'wrk-gevorg', name: 'Геворг Арутюнян', phone: '+374 94 200 301', category: 'painting' },
  { id: 'wrk-mariam', name: 'Мариам Оганесян', phone: '+374 55 200 302', category: 'painting' },
];

function newId(prefix) {
  return `${prefix}-${crypto.randomBytes(5).toString('hex')}`;
}

function legacyCategoryId(value) {
  return LEGACY_CATEGORY_IDS[value] || value;
}

// Every company gets its own copy of the default categories, so each one can edit its trades.
function seedCompanyCategories(companyId) {
  return seedCategories.map((category) => ({
    ...category,
    names: { ...category.names },
    companyId,
  }));
}

const TENANT_COLLECTIONS = ['users', 'workers', 'orders', 'categories'];

/**
 * Adds the `companies` collection and gives records created before companies existed
 * to one default company. Its owner is the first active admin.
 */
function migrateCompanies(data) {
  let changed = false;
  if (!Array.isArray(data.companies)) {
    data.companies = [];
    changed = true;
  }
  const orphaned = TENANT_COLLECTIONS.some((key) => data[key].some((record) => !record.companyId));
  if (data.companies.length > 0 && !orphaned) {
    return changed;
  }

  let company = data.companies[0];
  if (!company) {
    const owner =
      data.users.find((user) => user.role === 'admin' && !user.disabled) ||
      data.users.find((user) => user.role === 'admin');
    company = {
      id: newId('cmp'),
      name: config.defaultCompanyName,
      ownerId: owner ? owner.id : null,
      createdAt: new Date().toISOString(),
    };
    data.companies.push(company);
  }
  for (const key of TENANT_COLLECTIONS) {
    for (const record of data[key]) {
      if (!record.companyId) {
        record.companyId = company.id;
      }
    }
  }
  return true;
}

function withWorkerIds(orders, workers) {
  return orders.map((order) => {
    const worker = workers.find((item) => item.name === order.assignedTo);
    return { ...order, workerId: worker ? worker.id : null };
  });
}

function seedAdmin() {
  let password = config.adminPassword;
  if (!password) {
    password = '123456';
    if (!config.isTest) {
      console.warn(
        `[store] ADMIN_PASSWORD is not set; seeded "${config.adminUsername}" with the demo password. Do not use this in production.`,
      );
    }
  }
  return {
    id: newId('usr'),
    username: config.adminUsername,
    name: 'Administrator',
    role: 'admin',
    passwordHash: bcrypt.hashSync(password, 10),
    disabled: false,
  };
}

function migrate(data) {
  let changed = false;
  if (!Array.isArray(data.categories)) {
    data.categories = seedCategories.map((category) => ({ ...category, names: { ...category.names } }));
    changed = true;
  }
  if (!Array.isArray(data.users) || data.users.length === 0) {
    data.users = [seedAdmin()];
    changed = true;
  }
  if (migrateCompanies(data)) {
    changed = true;
  }
  for (const record of [...data.workers, ...data.orders]) {
    const id = legacyCategoryId(record.category);
    if (id !== record.category) {
      record.category = id;
      changed = true;
    }
  }
  return changed;
}

function writeAtomic(data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(temp, file);
}

function load() {
  if (!fs.existsSync(file)) {
    const workers = seedWorkers.map((worker) => ({ ...worker }));
    const orders = withWorkerIds(seedOrders, workers).map((order) => ({
      ...order,
      category: legacyCategoryId(order.category),
    }));
    const data = { workers, orders };
    migrate(data);
    writeAtomic(data);
    return data;
  }
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(parsed.workers) || !Array.isArray(parsed.orders)) {
    throw new Error('Dispatch store is invalid');
  }
  if (migrate(parsed)) {
    writeAtomic(parsed);
  }
  return parsed;
}

const db = load();

function save() {
  writeAtomic(db);
}

function presentOrder(order) {
  const worker = db.workers.find((item) => item.id === order.workerId);
  return {
    ...order,
    workerPhone: worker ? worker.phone : null,
  };
}

function findCompany(id) {
  return db.companies.find((company) => company.id === id) || null;
}

function isCompanyOwner(user) {
  const company = findCompany(user.companyId);
  return Boolean(company && company.ownerId === user.id);
}

/** Records belonging to one company; every route reads data through this. */
function inCompany(list, companyId) {
  return list.filter((item) => item.companyId === companyId);
}

function presentCompany(company) {
  return { id: company.id, name: company.name, ownerId: company.ownerId };
}

function presentUser(user) {
  const company = findCompany(user.companyId);
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    disabled: Boolean(user.disabled),
    isOwner: isCompanyOwner(user),
    companyId: user.companyId,
    company: company ? { id: company.id, name: company.name } : null,
  };
}

module.exports = {
  db,
  save,
  newId,
  presentOrder,
  presentUser,
  presentCompany,
  findCompany,
  isCompanyOwner,
  inCompany,
  seedCompanyCategories,
  legacyCategoryId,
};
