import trip from './schemas/trips.js';

export async function getTripById(id) {
    return trip.findOne({ id }).lean();
}

export async function getAllTrips() {
    return trip.find({}).lean();
}

export async function getTripsPage(page, limit, region, season, q) {
    const skip = (page - 1) * limit;

    const query = {};
    if (region) {
        query.region = region;
    }
    if (season) {
        query.bestSeason = season;
    }
    if (q) {
        query.$text = { $search: q };
    }

    const [trips, totalItems] = await Promise.all([
        trip.find(query).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean(),
        trip.countDocuments(query),
    ]);

    return { trips, totalItems };
}

export async function getTripFilters() {
    const [regions, seasons] = await Promise.all([
        trip.distinct('region'),
        trip.distinct('bestSeason'),
    ]);

    return {
        regions: regions.filter(Boolean).sort(),
        seasons: seasons.filter(Boolean).sort(),
    };
}

export async function createTrip(data) {
    return trip.create(data);
}

export async function updateTripById(id, data) {
    return trip.findOneAndUpdate({ id }, data, { new: true, runValidators: true }).lean();
}

export async function deleteTripById(id) {
    return trip.findOneAndDelete({ id }).lean();
}