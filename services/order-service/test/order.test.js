const request = require('supertest');
const app = require('../src/index');

describe('Order Service API', () => {
  let createdOrderId = '';

  it('should return 200 OK on health check', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('UP');
    expect(res.body.service).toEqual('order-service');
  });

  it('should create an order with microservice verification', async () => {
    const res = await request(app)
      .post('/api/v1/orders')
      .send({
        userId: 'usr_1',
        productId: 'prod_1',
        quantity: 2
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.order).toHaveProperty('id');
    expect(res.body.order.status).toEqual('CONFIRMED');
    expect(res.body.order.quantity).toEqual(2);
    createdOrderId = res.body.order.id;
  });

  it('should fetch order by ID', async () => {
    const res = await request(app).get(`/api/v1/orders/${createdOrderId}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body.order.id).toEqual(createdOrderId);
  });

  it('should fetch user orders', async () => {
    const res = await request(app).get('/api/v1/orders/user/usr_1');
    expect(res.statusCode).toEqual(200);
    expect(res.body.orders.length).toBeGreaterThan(0);
  });

  it('should update order status', async () => {
    const res = await request(app)
      .patch(`/api/v1/orders/${createdOrderId}/status`)
      .send({ status: 'DELIVERED' });

    expect(res.statusCode).toEqual(200);
    expect(res.body.order.status).toEqual('DELIVERED');
  });
});
