const request = require('supertest');
const app = require('../src/index');

describe('Catalog Service API', () => {
  it('should return 200 OK on health check', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('UP');
    expect(res.body.service).toEqual('catalog-service');
  });

  it('should list all products', async () => {
    const res = await request(app).get('/api/v1/products');
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body.products)).toBe(true);
    expect(res.body.products.length).toBeGreaterThan(0);
  });

  it('should search products by query', async () => {
    const res = await request(app).get('/api/v1/products/search?q=Observability');
    expect(res.statusCode).toEqual(200);
    expect(res.body.results.length).toBeGreaterThan(0);
    expect(res.body.results[0].name).toContain('Observability');
  });

  it('should create a new product', async () => {
    const res = await request(app)
      .post('/api/v1/products')
      .send({
        name: 'Test Microservice Module',
        category: 'DevOps Tools',
        price: 49.99,
        description: 'Automated helm chart deployment framework'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.product).toHaveProperty('id');
    expect(res.body.product.name).toEqual('Test Microservice Module');
  });

  it('should return 404 for non-existent product ID', async () => {
    const res = await request(app).get('/api/v1/products/non_existent_id');
    expect(res.statusCode).toEqual(404);
  });
});
