import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import app from '../app.js';
import Trip from '../src/models/schemas/trips.js';

describe('Trips API - Query Endpoints', () => {

    beforeEach(async () => {
        await Trip.syncIndexes();
    });

    describe('Pagination', () => {
        it('returns the default page and metadata', async () => {
            const totalInDb = await Trip.countDocuments();
            const response = await request(app).get('/api/trips');

            expect(response.status).toBe(200);
            expect(response.body.pagination.page).toBe(1);
            expect(response.body.pagination.limit).toBe(10);
            expect(response.body.pagination.totalItems).toBe(totalInDb);
            expect(response.body.pagination.totalPages).toBe(1);
        });

        it('returns the requested page size', async () => {
            const totalInDb = await Trip.countDocuments();
            const response = await request(app).get('/api/trips?page=1&limit=2');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(2);
            expect(response.body.pagination.totalPages).toBe(Math.ceil(totalInDb / 2));
        }); // <-- Aquí se cierra correctamente este test

        it('returns an empty page past the end', async () => {
            const response = await request(app).get('/api/trips?page=99');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(0);
        });

        it('rejects invalid pagination values', async () => {
            const response = await request(app).get('/api/trips?page=0&limit=51');

            expect(response.status).toBe(400);
            expect(response.body.errors).toBeDefined();
        });
    });

    describe('Filters and Search', () => {
        it('filters by region', async () => {
            const regionCount = await Trip.countDocuments({ region: 'central' });
            const response = await request(app).get('/api/trips?region=central');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(regionCount);
            expect(response.body.query.region).toBe('central');
        });

        it('searches the name and description', async () => {
            const response = await request(app).get('/api/trips?q=Alpine');

            expect(response.status).toBe(200);
            expect(response.body.data.length).toBeGreaterThan(0);
            expect(response.body.query.q).toBe('Alpine');
        });

        it('returns no matches', async () => {
            const response = await request(app).get('/api/trips?q=zzzz');

            expect(response.status).toBe(200);
            expect(response.body.data).toHaveLength(0);
            expect(response.body.pagination.totalItems).toBe(0);
        });
    });
});