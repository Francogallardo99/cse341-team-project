import trip from './schemas/trips.js';

export async function getTripById(id) {
    return trip.findOne({ id }).lean();
}

export async function getAllTrips() {
    return trip.find({}).lean();
}

export async function getTripsPage(page, limit) {
    const skip = (page - 1) * limit;

    const [trips, totalItems] = await Promise.all([
        trip.find({}).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean(),
        trip.countDocuments({}),
    ]);

    return { trips, totalItems };
}