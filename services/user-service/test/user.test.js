const request = require('supertest');
const app = require('../src/index');

describe('User Service API', () => {
  let token = '';

  it('should return 200 OK on health check', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('UP');
    expect(res.body.service).toEqual('user-service');
  });

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/v1/users/register')
      .send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'password123'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user.email).toEqual('jane@example.com');
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  it('should login an existing user', async () => {
    const res = await request(app)
      .post('/api/v1/users/login')
      .send({
        email: 'jane@example.com',
        password: 'password123'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });

  it('should fetch user profile with valid JWT', async () => {
    const res = await request(app)
      .get('/api/v1/users/profile')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.user.email).toEqual('jane@example.com');
  });

  it('should return 401 when fetching profile without token', async () => {
    const res = await request(app).get('/api/v1/users/profile');
    expect(res.statusCode).toEqual(401);
  });
});
