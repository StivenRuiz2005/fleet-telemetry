import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Fleet API (e2e)', () => {
  let app: INestApplication;

  const validBody = {
    vehicle_id: 'VH-001',
    lat: 4.711,
    lng: -74.0721,
    timestamp: '2026-01-01T10:00:00Z',
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /gps with a valid payload returns 201', () =>
    request(app.getHttpServer()).post('/gps').send(validBody).expect(201));

  it('POST /gps with a missing field returns 400', () => {
    const incomplete = {
      lat: validBody.lat,
      lng: validBody.lng,
      timestamp: validBody.timestamp,
    };
    return request(app.getHttpServer())
      .post('/gps')
      .send(incomplete)
      .expect(400);
  });

  it('POST /gps with lat out of range returns 400', () =>
    request(app.getHttpServer())
      .post('/gps')
      .send({ ...validBody, lat: 99 })
      .expect(400));

  it('POST /gps with an invalid timestamp returns 400', () =>
    request(app.getHttpServer())
      .post('/gps')
      .send({ ...validBody, timestamp: 'ayer' })
      .expect(400));

  it('GET /vehicles returns 200 and an empty array initially', () =>
    request(app.getHttpServer()).get('/vehicles').expect(200).expect([]));

  it('GET /vehicles/:id for a missing vehicle returns 404', () =>
    request(app.getHttpServer()).get('/vehicles/NOPE').expect(404));

  it('DELETE /vehicles/:id removes the vehicle and returns 204', async () => {
    await request(app.getHttpServer()).post('/gps').send(validBody);

    await request(app.getHttpServer()).delete('/vehicles/VH-001').expect(204);
    await request(app.getHttpServer()).get('/vehicles/VH-001').expect(404);
  });
});
