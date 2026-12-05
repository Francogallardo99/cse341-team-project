import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import app from '../app.js';
import Trip from '../src/models/schemas/trips.js';
import { getAdminAgent, getCustomerAgent } from './helpers/auth.js';

describe('Trips API - Write Endpoints', () => {
    let adminAgent;
    let customerAgent;

    beforeEach(async () => {
        adminAgent = await getAdminAgent();
        customerAgent = await getCustomerAgent();
    });

    describe('POST /api/trips', () => {
        it('admin creates a trip', async () => {
            const countBefore = await Trip.countDocuments();
            const newTripData = {
                id: 'new-test-trip',
                name: 'New Test Trip',
                region: 'central',
                startStation: 'Station A',
                endStation: 'Station B',
                duration: '2 hours',
                distance: 100,
                highlights: ['Mountain'],
                operatingMonths: ['June']
            };

            const response = await adminAgent.post('/api/trips').send(newTripData);

            expect(response.status).toBe(201);
            expect(response.body.id).toBe('new-test-trip');

            const countAfter = await Trip.countDocuments();
            expect(countAfter).toBe(countBefore + 1);

            const savedTrip = await Trip.findOne({ id: 'new-test-trip' });
            expect(savedTrip).not.toBeNull();
            expect(savedTrip.name).toBe('New Test Trip');
        });

        it('signed-out user cannot create a trip', async () => {
            const countBefore = await Trip.countDocuments();

            const response = await request(app).post('/api/trips').send({ id: 'anon-trip' });

            expect(response.status).toBe(401);
            expect(await Trip.countDocuments()).toBe(countBefore);
        });

        it('customer cannot create a trip', async () => {
            const countBefore = await Trip.countDocuments();

            const response = await customerAgent.post('/api/trips').send({ id: 'cust-trip' });

            expect(response.status).toBe(403);
            expect(await Trip.countDocuments()).toBe(countBefore);
        });

        it('create rejects invalid data', async () => {
            const countBefore = await Trip.countDocuments();

            const response = await adminAgent.post('/api/trips').send({});

            expect(response.status).toBe(400);
            expect(await Trip.countDocuments()).toBe(countBefore);
        });
    });
    describe('PUT /api/trips/:id', () => {
        it('admin updates a trip', async () => {
            const updateData = { description: 'This is an updated description for testing.' };

            const response = await adminAgent.put('/api/trips/alpine-panorama').send(updateData);

            expect(response.status).toBe(200);
            expect(response.body.description).toBe(updateData.description);

            const savedTrip = await Trip.findOne({ id: 'alpine-panorama' });
            expect(savedTrip.description).toBe(updateData.description);
            expect(savedTrip.name).toBe('Alpine Panorama Express');
        });
        it('update returns 404 for a missing trip', async () => {
            const response = await adminAgent.put('/api/trips/does-not-exist').send({ description: 'test' });
            expect(response.status).toBe(404);
        });
    });
    describe('DELETE /api/trips/:id', () => {
        it('admin deletes a trip', async () => {
            // TU TURNO:
            // 1. Cuenta los viajes ANTES (countBefore)
            const countBefore = await Trip.countDocuments();

            // 2. Haz un DELETE usando adminAgent: await adminAgent.delete('/api/trips/alpine-panorama')
            const response = await adminAgent.delete('/api/trips/alpine-panorama');
            // 3. Verifica que el status de la respuesta sea 200 (o 204, dependiendo de cómo lo programaste)
            expect(response.status).toBe(200);
            // 4. Cuenta los viajes DESPUÉS y verifica que sea exactamente countBefore - 1
            expect(await Trip.countDocuments()).toBe(countBefore - 1);
            // 5. Usa Trip.findOne({ id: 'alpine-panorama' }) y verifica que el resultado sea null
            expect(await Trip.findOne({ id: 'alpine-panorama' })).toBeNull();
        });

        it('delete returns 404 for a missing trip', async () => {
            const countBefore = await Trip.countDocuments();
            const response = await adminAgent.delete('/api/trips/does-not-exist');

            expect(response.status).toBe(404);
            expect(await Trip.countDocuments()).toBe(countBefore);
        });
    });
});