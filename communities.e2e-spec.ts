import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Communities (e2e)', () => {
  let app: INestApplication;
  let createdId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/communities returns an empty list initially', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/communities')
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('POST /api/communities creates a community', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'TypeScript Learners',
        description: 'A community for people learning TypeScript.',
        type: 'public',
      })
      .expect(201);

    createdId = response.body.id;

    expect(response.body).toMatchObject({
      name: 'TypeScript Learners',
      description: 'A community for people learning TypeScript.',
      type: 'public',
    });
    expect(response.body.id).toBeDefined();
    expect(response.body.createdAt).toBeDefined();
  });

  it('GET /api/communities?search=type finds matching names', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/communities')
      .query({ search: 'type' })
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe(createdId);
  });

  it('GET /api/communities?search=missing returns an empty list', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/communities')
      .query({ search: 'does-not-exist' })
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('GET /api/communities/:id returns the community', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/communities/${createdId}`)
      .expect(200);

    expect(response.body.id).toBe(createdId);
  });

  it('GET /api/communities/:id returns 404 for a missing community', async () => {
    await request(app.getHttpServer())
      .get('/api/communities/00000000-0000-0000-0000-000000000000')
      .expect(404);
  });

  it('POST /api/communities rejects an invalid type', async () => {
    await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Invalid Community',
        description: 'This should fail validation.',
        type: 'secret',
      })
      .expect(400);
  });
});
