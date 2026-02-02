import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Portfolios E2E Tests', () => {
    let app: INestApplication;
    let authToken: string;
    let userId: string;
    let portfolioId: string;

    beforeAll(async () => {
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

    describe('Authentication', () => {
        it('should signup a new user', async () => {
            const response = await request(app.getHttpServer())
                .post('/auth/signup')
                .send({
                    name: 'Test User',
                    email: `test${Date.now()}@example.com`,
                    password: 'Password123!',
                })
                .expect(201);

            expect(response.body).toHaveProperty('token');
            authToken = response.body.token;
        });

        it('should login existing user', async () => {
            const signupRes = await request(app.getHttpServer())
                .post('/auth/signup')
                .send({
                    name: 'Login Test',
                    email: `login${Date.now()}@example.com`,
                    password: 'Password123!',
                });

            const loginRes = await request(app.getHttpServer())
                .post('/auth/login')
                .send({
                    email: signupRes.body.user?.email || `login${Date.now()}@example.com`,
                    password: 'Password123!',
                })
                .expect(200);

            expect(loginRes.body).toHaveProperty('token');
        });
    });

    describe('Portfolio CRUD', () => {
        it('should create a portfolio', async () => {
            const response = await request(app.getHttpServer())
                .post('/portfolios')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ name: 'Test Portfolio' })
                .expect(201);

            expect(response.body).toHaveProperty('_id');
            expect(response.body.name).toBe('Test Portfolio');
            portfolioId = response.body._id;
        });

        it('should get all portfolios', async () => {
            const response = await request(app.getHttpServer())
                .get('/portfolios')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThan(0);
        });

        it('should get portfolio by id', async () => {
            const response = await request(app.getHttpServer())
                .get(`/portfolios/${portfolioId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body._id).toBe(portfolioId);
            expect(response.body.name).toBe('Test Portfolio');
        });

        it('should delete a portfolio', async () => {
            await request(app.getHttpServer())
                .delete(`/portfolios/${portfolioId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);
        });
    });

    describe('Holdings Management', () => {
        beforeEach(async () => {
            // Create a fresh portfolio for holdings tests
            const response = await request(app.getHttpServer())
                .post('/portfolios')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ name: 'Holdings Test Portfolio' });
            portfolioId = response.body._id;
        });

        it('should add a holding to portfolio', async () => {
            const response = await request(app.getHttpServer())
                .post(`/portfolios/${portfolioId}/holdings`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    ticker: 'AAPL',
                    quantity: 10,
                    averageBuyPrice: 150,
                })
                .expect(201);

            expect(response.body.holdings).toHaveLength(1);
            expect(response.body.holdings[0].ticker).toBe('AAPL');
            expect(response.body.holdings[0].quantity).toBe(10);
        });

        it('should reject invalid ticker', async () => {
            const response = await request(app.getHttpServer())
                .post(`/portfolios/${portfolioId}/holdings`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    ticker: 'INVALID123',
                    quantity: 10,
                    averageBuyPrice: 150,
                })
                .expect(400);

            expect(response.body.message).toContain('Invalid ticker');
        });

        it('should add multiple holdings', async () => {
            await request(app.getHttpServer())
                .post(`/portfolios/${portfolioId}/holdings`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    ticker: 'AAPL',
                    quantity: 10,
                    averageBuyPrice: 150,
                });

            const response = await request(app.getHttpServer())
                .post(`/portfolios/${portfolioId}/holdings`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    ticker: 'MSFT',
                    quantity: 5,
                    averageBuyPrice: 300,
                })
                .expect(201);

            expect(response.body.holdings).toHaveLength(2);
        });
    });

    describe('Market Data', () => {
        it('should get market gainers', async () => {
            const response = await request(app.getHttpServer())
                .get('/market/gainers')
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThan(0);
            expect(response.body[0]).toHaveProperty('symbol');
            expect(response.body[0]).toHaveProperty('name');
            expect(response.body[0]).toHaveProperty('price');
            expect(response.body[0]).toHaveProperty('change');
        });

        it('should get market losers', async () => {
            const response = await request(app.getHttpServer())
                .get('/market/losers')
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThan(0);
        });
    });

    describe('Stock Prices', () => {
        it('should get price for valid ticker', async () => {
            const response = await request(app.getHttpServer())
                .get('/prices/AAPL')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('price');
            expect(response.body).toHaveProperty('peRatio');
            expect(response.body).toHaveProperty('marketCap');
        });

        it('should validate ticker', async () => {
            const response = await request(app.getHttpServer())
                .get('/prices/validate/AAPL')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.valid).toBe(true);
        });
    });
});
