const { test, after, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { setupApp, login } = require('./helpers');

const { app, cleanup } = setupApp();
const agent = request(app);

let demo; // seeded company ("Home Services") with demo workers and orders
let acme; // freshly registered company
let acmeToken;

const worker = { name: 'Acme Plumber', phone: '+374 91 555 000', category: 'plumbing' };
const order = {
  title: 'Fix Acme sink',
  category: 'plumbing',
  address: 'Acme st 1',
  clientName: 'Acme Client',
  clientPhone: '+374 91 000 111',
  date: '2026-12-01',
  timeSlot: '10:00 - 12:00',
};

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

before(async () => {
  demo = bearer(await login(agent));

  const registered = await agent.post('/api/auth/register').send({
    companyName: 'Acme Repairs',
    username: 'acme.owner',
    name: 'Acme Owner',
    password: 'secret9',
  });
  assert.equal(registered.status, 201);
  acmeToken = registered.body.token;
  acme = bearer(acmeToken);
});

after(cleanup);

test('a new company starts empty with its own default categories', async () => {
  assert.deepEqual((await agent.get('/api/workers').set(acme)).body, []);
  assert.deepEqual((await agent.get('/api/orders').set(acme)).body, []);

  const categories = await agent.get('/api/categories').set(acme);
  assert.deepEqual(
    categories.body.map((category) => category.id),
    ['plumbing', 'cleaning', 'painting'],
  );

  const stats = await agent.get('/api/stats?date=2026-10-24').set(acme);
  assert.equal(stats.status, 200);
  assert.deepEqual(stats.body.totals, { orders: 0, workers: 0, users: 1, categories: 3 });

  const demoStats = await agent.get('/api/stats?date=2026-10-24').set(demo);
  assert.ok(demoStats.body.totals.workers > 0);
  assert.ok(demoStats.body.totals.orders > 0);
});

test('the owner can build their own workers and bookings', async () => {
  const createdWorker = await agent.post('/api/workers').set(acme).send(worker);
  assert.equal(createdWorker.status, 201);

  const created = await agent
    .post('/api/orders')
    .set(acme)
    .send({ ...order, workerId: createdWorker.body.id });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'assigned');
  assert.equal(created.body.assignedTo, 'Acme Plumber');

  const schedule = await agent.get('/api/schedule?date=2026-12-01').set(acme);
  assert.equal(schedule.body.workers.length, 1);
  assert.equal(schedule.body.workers[0].jobs.length, 1);

  const stats = await agent.get('/api/stats?date=2026-12-01').set(acme);
  assert.equal(stats.body.totals.orders, 1);
  assert.equal(stats.body.totals.workers, 1);
});

test('companies cannot read or change each other', async () => {
  const demoOrders = (await agent.get('/api/orders').set(demo)).body;
  const acmeOrders = (await agent.get('/api/orders').set(acme)).body;
  assert.ok(demoOrders.length > 0);
  assert.equal(acmeOrders.length, 1);
  assert.ok(!demoOrders.some((item) => item.id === acmeOrders[0].id));

  // Acme cannot touch a demo order or worker by id.
  const foreignOrder = demoOrders[0].id;
  assert.equal((await agent.get(`/api/orders/${foreignOrder}`).set(acme)).status, 404);
  assert.equal(
    (await agent.patch(`/api/orders/${foreignOrder}`).set(acme).send({ title: 'Hijacked' })).status,
    404,
  );
  assert.equal((await agent.delete(`/api/orders/${foreignOrder}`).set(acme)).status, 404);
  assert.equal(
    (
      await agent
        .post(`/api/orders/${foreignOrder}/assign`)
        .set(acme)
        .send({ workerId: 'wrk-aram', date: '2026-12-05', timeSlot: '10:00 - 12:00' })
    ).status,
    404,
  );
  assert.equal((await agent.patch('/api/workers/wrk-aram').set(acme).send({ name: 'X' })).status, 404);
  assert.equal((await agent.delete('/api/workers/wrk-aram').set(acme)).status, 404);

  // ...and cannot assign a demo worker to its own order.
  const ownOrder = acmeOrders[0].id;
  const stolen = await agent.patch(`/api/orders/${ownOrder}`).set(acme).send({ workerId: 'wrk-aram' });
  assert.equal(stolen.status, 400);
  assert.equal(stolen.body.message, 'Worker not found');

  // Demo data is untouched.
  const demoAfter = await agent.get('/api/orders').set(demo);
  assert.equal(demoAfter.body.find((item) => item.id === foreignOrder).title, demoOrders[0].title);
  const workers = await agent.get('/api/workers').set(acme);
  assert.deepEqual(workers.body.map((item) => item.name), ['Acme Plumber']);
});

test('categories and users are private to each company', async () => {
  const custom = await agent
    .post('/api/categories')
    .set(acme)
    .send({ names: { en: 'Roofing' }, color: '#AA3366' });
  assert.equal(custom.status, 201);
  const demoCategories = await agent.get('/api/categories').set(demo);
  assert.ok(!demoCategories.body.some((category) => category.id === 'roofing'));

  // The same trade name can exist in two companies, each with its own settings.
  const sameName = await agent
    .post('/api/categories')
    .set(demo)
    .send({ names: { en: 'Roofing' }, color: '#112233' });
  assert.equal(sameName.status, 201);
  const colorOf = async (auth) =>
    (await agent.get('/api/categories').set(auth)).body.find((category) => category.id === 'roofing').color;
  assert.equal(await colorOf(acme), '#AA3366');
  assert.equal(await colorOf(demo), '#112233');

  // A trade that only exists in one company cannot be used by another.
  const glazing = await agent
    .post('/api/categories')
    .set(demo)
    .send({ names: { en: 'Glazing' }, color: '#445566' });
  assert.equal(glazing.status, 201);
  const badTrade = await agent.post('/api/workers').set(acme).send({ ...worker, category: 'glazing' });
  assert.equal(badTrade.status, 400);
  assert.equal(badTrade.body.message, 'Category not found');
  assert.equal((await agent.patch('/api/categories/glazing').set(acme).send({ color: '#000000' })).status, 404);
  assert.equal((await agent.delete('/api/categories/glazing').set(acme)).status, 404);

  const acmeUsers = await agent.get('/api/users').set(acme);
  assert.deepEqual(acmeUsers.body.map((user) => user.username), ['acme.owner']);
  const demoUsers = await agent.get('/api/users').set(demo);
  assert.ok(!demoUsers.body.some((user) => user.username === 'acme.owner'));

  const acmeUserId = acmeUsers.body[0].id;
  assert.equal((await agent.patch(`/api/users/${acmeUserId}`).set(demo).send({ name: 'Nope' })).status, 404);
  assert.equal((await agent.delete(`/api/users/${acmeUserId}`).set(demo)).status, 404);
});

test('staff created by an owner join that company only', async () => {
  const created = await agent
    .post('/api/users')
    .set(acme)
    .send({ username: 'acme.disp', name: 'Acme Dispatcher', role: 'dispatcher', password: 'secret3' });
  assert.equal(created.status, 201);
  assert.equal(created.body.isOwner, false);

  const token = await login(agent, 'acme.disp', 'secret3');
  const orders = await agent.get('/api/orders').set(bearer(token));
  assert.equal(orders.body.length, 1);
  assert.equal(orders.body[0].title, 'Fix Acme sink');
  assert.equal((await agent.get('/api/users').set(bearer(token))).status, 403);
});

test('only the owner can change the owner account and the company name', async () => {
  const second = await agent
    .post('/api/users')
    .set(acme)
    .send({ username: 'acme.admin', name: 'Acme Admin', role: 'admin', password: 'secret4' });
  assert.equal(second.status, 201);
  const adminAuth = bearer(await login(agent, 'acme.admin', 'secret4'));

  const users = await agent.get('/api/users').set(acme);
  const owner = users.body.find((user) => user.isOwner);
  assert.equal(owner.username, 'acme.owner');

  // A second admin manages staff but cannot touch the owner.
  assert.equal((await agent.patch(`/api/users/${owner.id}`).set(adminAuth).send({ disabled: true })).status, 403);
  assert.equal((await agent.patch(`/api/users/${owner.id}`).set(adminAuth).send({ password: 'hijack1' })).status, 403);
  assert.equal((await agent.delete(`/api/users/${owner.id}`).set(adminAuth)).status, 403);

  // The owner cannot demote or delete themselves either.
  assert.equal((await agent.patch(`/api/users/${owner.id}`).set(acme).send({ role: 'dispatcher' })).status, 409);
  assert.equal((await agent.delete(`/api/users/${owner.id}`).set(acme)).status, 409);

  // Company profile: everyone can read, only the owner can rename.
  const read = await agent.get('/api/company').set(adminAuth);
  assert.equal(read.body.name, 'Acme Repairs');
  assert.equal((await agent.patch('/api/company').set(adminAuth).send({ name: 'Mine now' })).status, 403);

  const renamed = await agent.patch('/api/company').set(acme).send({ name: 'Acme Repairs Ltd' });
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.name, 'Acme Repairs Ltd');
  const me = await agent.get('/api/auth/me').set(acme);
  assert.equal(me.body.user.company.name, 'Acme Repairs Ltd');

  const clash = await agent.patch('/api/company').set(acme).send({ name: 'home SERVICES' });
  assert.equal(clash.status, 409);
  assert.equal((await agent.patch('/api/company').set(acme).send({})).status, 400);
  assert.equal((await agent.patch('/api/company').set(acme).send({ name: '   ' })).status, 400);
});

test('a client-supplied company id is ignored', async () => {
  const created = await agent
    .post('/api/workers')
    .set(acme)
    .send({ ...worker, name: 'Sneaky', companyId: 'cmp-other' });
  assert.equal(created.status, 201);
  assert.notEqual(created.body.companyId, 'cmp-other');

  const demoWorkers = await agent.get('/api/workers').set(demo);
  assert.ok(!demoWorkers.body.some((item) => item.name === 'Sneaky'));
});
