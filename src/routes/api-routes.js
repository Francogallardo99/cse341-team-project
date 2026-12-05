import { getSchedulesForTrip } from '../controllers/schedules.js';
import { getAllBookings } from '../controllers/bookings.js';
import { Router } from 'express';
import { requireApiRole } from '../middleware/auth.js';
import { getAllTrips, getTripById, getFilters, createTrip, updateTrip, deleteTrip } from '../controllers/trips.js';


const router = Router();

router.get('/trips', (req, res) => {
    // #swagger.description = 'Returns one page of trips. Supports filtering by region and season and keyword search.'

    /* #swagger.parameters['page'] = {
        in: 'query', description: 'Page number (whole number, 1 or higher).',
        required: false, type: 'integer', default: 1, minimum: 1
    } */

    /* #swagger.parameters['limit'] = {
        in: 'query', description: 'Trips per page (whole number from 1 to 50).',
        required: false, type: 'integer', default: 10, minimum: 1, maximum: 50
    } */

    /* #swagger.parameters['region'] = {
        in: 'query', description: 'Only trips from this region. Use a value from /api/trips/filters.',
        required: false, type: 'string'
    } */

    /* #swagger.parameters['season'] = {
        in: 'query', description: 'Only trips whose best season matches. Use a value from /api/trips/filters.',
        required: false, type: 'string'
    } */

    /* #swagger.parameters['q'] = {
        in: 'query', description: 'Keyword search in trip names and descriptions (1 to 100 characters).',
        required: false, type: 'string'
    } */

    /* #swagger.responses[200] = {
        description: 'A page of trips with the applied filters and pagination metadata.',
        schema: {
            data: [{ id: 'alpine-panorama', name: 'Alpine Panorama Express', region: 'central', bestSeason: 'autumn' }],
            query: { q: 'alpine', region: 'central', season: 'autumn' },
            pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1 }
        }
    } */

    /* #swagger.responses[400] = {
        description: 'Invalid page, limit, region, season or q.',
        schema: { errors: [{ field: 'region', message: 'region is not supported.' }] }
    } */

    /* #swagger.responses[500] = {
        description: 'Internal server error.',
        schema: { message: 'Failed to fetch trips' }
    } */

    return getAllTrips(req, res);
});

router.get('/trips/filters', (req, res) => {
    // #swagger.description = 'Returns the regions and seasons that exist, to fill the filter dropdowns.'

    /* #swagger.responses[200] = {
        description: 'The available filter values.',
        schema: { regions: ['central', 'north'], seasons: ['autumn', 'spring'] }
    } */

    /* #swagger.responses[500] = {
        description: 'Internal server error.',
        schema: { message: 'Failed to fetch filters' }
    } */

    return getFilters(req, res);
});

/**
- @swagger
- /api/trips:
-   post:
-     summary: Create a new trip (Admin only)
-     description: Adds a new trip to the database. Requires an active session with an administrator role.
-     security:
-       - cookieAuth: []
-     requestBody:
-       required: true
-       content:
-         application/json:
-           schema:
-             type: object
-             required:
-               - id
-               - name
-             properties:
-               id:
-                 type: string
-                 example: "new-kyoto-express"
-               name:
-                 type: string
-                 example: "Kyoto Scenic Express"
-     responses:
-       201:
-         description: Trip successfully created.
-       400:
-         description: Bad request (Invalid data or duplicate ID).
-       401:
-         description: Unauthorized (User is not logged in).
-       403:
-         description: Forbidden (User is logged in but is not an admin).
-       500:
-         description: Internal server error.
 */
router.post('/trips', requireApiRole('admin'), createTrip);

/**
- @swagger
- /api/trips/{id}:
-   put:
-     summary: Update an existing trip (Admin only)
-     description: Updates fields of an existing trip. Requires an active session with an administrator role.
-     parameters:
-       - in: path
-         name: id
-         required: true
-         schema:
-           type: string
-         description: The custom trip ID
-     security:
-       - cookieAuth: []
-     requestBody:
-       required: true
-       content:
-         application/json:
-           schema:
-             type: object
-             properties:
-               description:
-                 type: string
-                 example: "Updated scenic route description."
-     responses:
-       200:
-         description: Trip successfully updated.
-       400:
-         description: Bad request (Validation error).
-       401:
-         description: Unauthorized (Not logged in).
-       403:
-         description: Forbidden (Not an admin).
-       404:
-         description: Trip not found.
-       500:
-         description: Internal server error.
 */
router.put('/trips/:id', requireApiRole('admin'), updateTrip);

/**
- @swagger
- /api/trips/{id}:
-   delete:
-     summary: Delete a trip (Admin only)
-     description: Permanently removes a trip from the database. Requires an active session with an administrator role.
-     parameters:
-       - in: path
-         name: id
-         required: true
-         schema:
-           type: string
-         description: The custom trip ID
-     security:
-       - cookieAuth: []
-     responses:
-       200:
-         description: Trip successfully deleted.
-       401:
-         description: Unauthorized (Not logged in).
-       403:
-         description: Forbidden (Not an admin).
-       404:
-         description: Trip not found.
-       500:
-         description: Internal server error.
 */
router.delete('/trips/:id', requireApiRole('admin'), deleteTrip);

/**
 * @swagger
 * /api/trips/{id}:
 *   get:
 *     summary: Retrieve a single trip by ID
 *     description: Returns a single trip object based on its custom string ID (e.g., alpine-panorama).
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The custom trip ID
 *     responses:
 *       200:
 *         description: A JSON object of the requested trip
 *       404:
 *         description: Trip not found
 *       500:
 *         description: Internal server error
 */
router.get('/trips/:id', getTripById);

/**
 * @swagger
 * /api/trips/{id}/schedules:
 *   get:
 *     summary: Retrieve schedules for a specific trip
 *     description: Returns a JSON array of schedules for the trip. Can be dynamically filtered by month.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The custom trip ID (e.g., alpine-panorama)
 *       - in: query
 *         name: month
 *         required: false
 *         schema:
 *           type: integer
 *         description: Optional month number to filter schedules
 *     responses:
 *       200:
 *         description: A JSON array of schedule objects
 *       400:
 *         description: Bad request (Invalid month parameter)
 *       500:
 *         description: Internal server error
 */
router.get('/trips/:id/schedules', getSchedulesForTrip);

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     summary: Retrieve a list of all bookings
 *     description: Returns a JSON array of all bookings stored in the database.
 *     responses:
 *       200:
 *         description: A JSON array of booking objects
 *       500:
 *         description: Internal server error
 */
router.get('/bookings', getAllBookings);

export default router;