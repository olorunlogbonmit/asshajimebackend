const express = require('express');
const { randomUUID } = require('node:crypto');

function createApp() {
  const app = express();
  const products = new Map();
  app.use(express.json());

  function validateProduct(body, partial = false) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return 'Request body must be a JSON object.';
    }
    const allowed = ['name', 'price', 'description'];
    if (Object.keys(body).some(key => !allowed.includes(key))) {
      return 'Only name, price and description are allowed.';
    }
    if ((!partial || Object.hasOwn(body, 'name')) &&
        (typeof body.name !== 'string' || !body.name.trim())) {
      return 'Name must be a non-empty string.';
    }
    if ((!partial || Object.hasOwn(body, 'price')) &&
        (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0)) {
      return 'Price must be a non-negative number.';
    }
    if (Object.hasOwn(body, 'description') && typeof body.description !== 'string') {
      return 'Description must be a string.';
    }
    if (partial && Object.keys(body).length === 0) return 'Provide at least one field to update.';
    return null;
  }

  app.post('/products', (req, res) => {
    const error = validateProduct(req.body);
    if (error) return res.status(400).json({ error });
    const product = {
      id: randomUUID(),
      name: req.body.name.trim(),
      price: req.body.price,
      description: req.body.description ?? ''
    };
    products.set(product.id, product);
    return res.status(201).location(`/products/${product.id}`).json(product);
  });

  app.get('/products', (req, res) => res.json([...products.values()]));

  app.get('/products/:id', (req, res) => {
    const product = products.get(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    return res.json(product);
  });

  app.put('/products/:id', (req, res) => {
    if (!products.has(req.params.id)) return res.status(404).json({ error: 'Product not found.' });
    const error = validateProduct(req.body);
    if (error) return res.status(400).json({ error });
    const product = {
      id: req.params.id,
      name: req.body.name.trim(),
      price: req.body.price,
      description: req.body.description ?? ''
    };
    products.set(product.id, product);
    return res.json(product);
  });

  app.patch('/products/:id', (req, res) => {
    const existing = products.get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found.' });
    const error = validateProduct(req.body, true);
    if (error) return res.status(400).json({ error });
    const product = { ...existing, ...req.body };
    if (typeof product.name === 'string') product.name = product.name.trim();
    products.set(product.id, product);
    return res.json(product);
  });

  app.delete('/products/:id', (req, res) => {
    if (!products.delete(req.params.id)) return res.status(404).json({ error: 'Product not found.' });
    return res.status(204).end();
  });

  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body too large.' });
    console.error(err);
    return res.status(500).json({ error: 'Internal server error.' });
  });
  return app;
}

module.exports = { createApp };
