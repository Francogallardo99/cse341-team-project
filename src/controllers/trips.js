import {
  getTripById as findTripById,
  getTripsPage as findTripsPage,
  getTripFilters as findTripFilters,
  createTrip as modelCreateTrip,
  updateTripById as modelUpdateTrip,
  deleteTripById as modelDeleteTrip,
} from "../models/trips.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

function parseWholeNumber(value, defaultValue) {
  if (value === undefined) {
    return defaultValue;
  }
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return null;
  }
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

function validatePagination(query) {
  const errors = [];
  const page = parseWholeNumber(query.page, DEFAULT_PAGE);
  const limit = parseWholeNumber(query.limit, DEFAULT_LIMIT);

  if (page === null || page < 1) {
    errors.push({ field: "page", message: "page must be a whole number of 1 or higher." });
  }
  if (limit === null || limit < 1 || limit > MAX_LIMIT) {
    errors.push({ field: "limit", message: `limit must be a whole number from 1 to ${MAX_LIMIT}.` });
  }

  return { page, limit, errors };
}

function validateSearchText(value, errors) {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string") {
    errors.push({ field: "q", message: "q must be a single text value." });
    return undefined;
  }

  const text = value.trim();
  if (text.length < 1 || text.length > MAX_SEARCH_LENGTH) {
    errors.push({ field: "q", message: `q must be between 1 and ${MAX_SEARCH_LENGTH} characters.` });
    return undefined;
  }

  return text;
}

function validateChoice(field, value, allowedValues, errors) {
  if (value === undefined) {
    return undefined;
  }

  const text = typeof value === "string" ? value.trim().toLowerCase() : "";
  const match = allowedValues.find((allowed) => allowed.toLowerCase() === text);

  if (!match) {
    errors.push({ field, message: `${field} is not supported.` });
    return undefined;
  }

  return match;
}

export async function getTripById(req, res) {
  try {
    const { id } = req.params;

    const trip = await findTripById(id);

    if (!trip) {
      return res.status(404).json({
        error: "Trip not found",
      });
    }

    return res.status(200).json(trip);
  } catch (error) {
    console.error("Error fetching trip:", error);

    return res.status(500).json({
      error: "Failed to fetch trip",
    });
  }
}

export async function getFilters(req, res) {
  try {
    const filters = await findTripFilters();

    return res.status(200).json(filters);
  } catch (error) {
    console.error("Error fetching trip filters:", error);

    return res.status(500).json({
      message: "Failed to fetch filters",
    });
  }
}

export async function getAllTrips(req, res) {
  const { page, limit, errors } = validatePagination(req.query);
  const q = validateSearchText(req.query.q, errors);

  try {
    const needsFilters = req.query.region !== undefined || req.query.season !== undefined;
    const filters = needsFilters ? await findTripFilters() : { regions: [], seasons: [] };

    const region = validateChoice("region", req.query.region, filters.regions, errors);
    const season = validateChoice("season", req.query.season, filters.seasons, errors);

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const { trips, totalItems } = await findTripsPage(page, limit, region, season, q);

    const appliedQuery = {};
    if (q) {
      appliedQuery.q = q;
    }
    if (region) {
      appliedQuery.region = region;
    }
    if (season) {
      appliedQuery.season = season;
    }

    return res.status(200).json({
      data: trips,
      query: appliedQuery,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching trips:", error);

    return res.status(500).json({
      message: "Failed to fetch trips",
    });
  }
}

export async function listTripsPage(req, res) {
  return res.render("trips/list", { title: "Kizuna Rail - Trips" });
}

export async function tripDetailsPage(req, res) {
  const { tripId } = req.params;

  try {
    const trip = await findTripById(tripId);

    if (!trip) {
      return res.status(404).render("404", { title: "Trip Not Found" });
    }

    return res.render("trips/details", { title: trip.name, details: trip, tripId });
  } catch (error) {
    console.error("Error fetching trip details:", error);
    return res.status(500).render("500", { title: "Server Error" });
  }
}

export async function createTrip(req, res) {
  try {
    const newTrip = await modelCreateTrip(req.body);
    return res.status(201).json(newTrip);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "A trip with that id already exists." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Error creating trip:", error);
    return res.status(500).json({ message: "Failed to create trip" });
  }
}

export async function updateTrip(req, res) {
  try {
    const { id } = req.params;
    const updatedTrip = await modelUpdateTrip(id, req.body);

    if (!updatedTrip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    return res.status(200).json(updatedTrip);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Error updating trip:", error);
    return res.status(500).json({ message: "Failed to update trip" });
  }
}

export async function deleteTrip(req, res) {
  try {
    const { id } = req.params;
    const deletedTrip = await modelDeleteTrip(id);

    if (!deletedTrip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    return res.status(200).json({ message: "Trip deleted" });
  } catch (error) {
    console.error("Error deleting trip:", error);
    return res.status(500).json({ message: "Failed to delete trip" });
  }
}