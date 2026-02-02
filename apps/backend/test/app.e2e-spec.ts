import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Stock Tracker App (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let portfolioId: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const uniqueSuffix = Date.now();
  const testUser = {
    name: `Test User ${uniqueSuffix}`,
    email: `test${uniqueSuffix}@example.com`,
    password: 'securepassword',
  };

  it('/auth/signup (POST)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/signup')
      .send(testUser)
      .expect(201);

    expect(response.body).toHaveProperty('token');
    authToken = response.body.token;
  });

  it('/auth/login (POST)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      })
      .expect(200);

    expect(response.body).toHaveProperty('token');
  });

  it('/portfolios (POST) - Create Portfolio', async () => {
    const response = await request(app.getHttpServer())
      .post('/portfolios')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'My Test Portfolio' })
      .expect(201);

    expect(response.body).toHaveProperty('_id');
    expect(response.body.name).toBe('My Test Portfolio');
    portfolioId = response.body._id;
  });

  it('/portfolios (GET) - List Portfolios', async () => {
    const response = await request(app.getHttpServer())
      .get('/portfolios')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('/portfolios/:id/holdings (POST) - Add Holding', async () => {
    await request(app.getHttpServer())
      .post(`/portfolios/${portfolioId}/holdings`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        ticker: 'AAPL',
        quantity: 10,
        averageBuyPrice: 150.00
      })
      .expect(201);
  });

  it('/portfolios/:id (GET) - Get Portfolio Details', async () => {
    const response = await request(app.getHttpServer())
      .get(`/portfolios/${portfolioId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(response.body.holdings).toHaveLength(1);
    expect(response.body.holdings[0].ticker).toBe('AAPL');
  });
});
