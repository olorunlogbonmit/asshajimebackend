const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

let server, base;
before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
});

async function request(method, path, body) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }
  const response = await fetch(base + path, options);
  const data = response.status === 204 ? null : await response.json();
  return { status: response.status, data, headers: response.headers };
}

test('complete product lifecycle', async () => {
  let r = await request('GET', '/products');
  assert.equal(r.status, 200);
  assert.deepEqual(r.data, []);
  r = await request('POST', '/products', { name: 'Keyboard', price: 25000, description: 'USB keyboard' });
  assert.equal(r.status, 201);
  const id = r.data.id;
  assert.ok(id);
  assert.equal(r.headers.get('location'), `/products/${id}`);
  r = await request('GET', `/products/${id}`);
  assert.equal(r.status, 200);
  assert.equal(r.data.name, 'Keyboard');
  r = await request('GET', '/products');
  assert.equal(r.data.length, 1);
  r = await request('PUT', `/products/${id}`, { name: 'Mouse', price: 12000 });
  assert.equal(r.status, 200);
  assert.equal(r.data.id, id);
  assert.equal(r.data.name, 'Mouse');
  r = await request('PATCH', `/products/${id}`, { price: 13000 });
  assert.equal(r.status, 200);
  assert.equal(r.data.price, 13000);
  assert.equal(r.data.name, 'Mouse');
  r = await request('DELETE', `/products/${id}`);
  assert.equal(r.status, 204);
  r = await request('GET', `/products/${id}`);
  assert.equal(r.status, 404);
  r = await request('DELETE', `/products/${id}`);
  assert.equal(r.status, 404);
});

test('reject invalid input and missing products', async () => {
  assert.equal((await request('POST', '/products', { name: '', price: 1 })).status, 400);
  assert.equal((await request('POST', '/products', { name: 'Item', price: -1 })).status, 400);
  assert.equal((await request('POST', '/products', { name: 'Item', price: '10' })).status, 400);
  assert.equal((await request('POST', '/products', { name: 'Item', price: 10, id: 'x' })).status, 400);
  assert.equal((await request('GET', '/products/missing')).status, 404);
  assert.equal((await request('PUT', '/products/missing', { name: 'Item', price: 10 })).status, 404);
  assert.equal((await request('PATCH', '/products/missing', { price: 10 })).status, 404);
  const r = await fetch(base + '/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(r.status, 400);
});
