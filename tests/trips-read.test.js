import request from 'supertest';
import { describe, it, expect } from 'vitest';
import app from '../app.js';

describe('Trips API - Read Endpoints', () => {

    it('returns the first page of seeded trips as JSON', async () => {
        const response = await request(app).get('/api/trips');
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('data');
        expect(response.body).toHaveProperty('pagination');
        expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('returns one trip by its id', async () => {
        const response = await request(app).get('/api/trips/alpine-panorama');
        expect(response.status).toBe(200);
        expect(response.body.id).toBe('alpine-panorama');
        expect(response.body.name).toBe('Alpine Panorama Express');
    });

    it('returns 404 for a trip id that does not exist', async () => {
        const response = await request(app).get('/api/trips/does-not-exist');
        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Trip not found');
    });
}
);