/**
 * Distance Matrix Service
 * Calculates distance matrices for route optimization
 */

/**
 * Calculate distance between two points using Haversine formula
 * @param {number} lat1 - Latitude of first point
 * @param {number} lng1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lng2 - Longitude of second point
 * @returns {number} Distance in kilometers
 */
function haversineDistance(lat1, lng1, lat2, lng2) {
    const toRadians = (degrees) => degrees * (Math.PI / 180);

    const R = 6371; // Earth's radius in kilometers
    const dLat = toRadians(lat2 - lat1);
    const dLng = toRadians(lng2 - lng1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
}

/**
 * Create a distance matrix for all locations
 * @param {Array} locations - Array of location objects with lat/lng
 * @returns {Array<Array<number>>} 2D distance matrix
 */
function calculateDistanceMatrix(locations) {
    const n = locations.length;
    const matrix = Array(n)
        .fill(0)
        .map(() => Array(n).fill(0));

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                matrix[i][j] = haversineDistance(
                    locations[i].lat,
                    locations[i].lng,
                    locations[j].lat,
                    locations[j].lng
                );
            }
        }
    }

    return matrix;
}

/**
 * Calculate total distance for a route
 * @param {Array} route - Array of location indices
 * @param {Array<Array<number>>} distanceMatrix - Distance matrix
 * @returns {number} Total distance in kilometers
 */
function calculateRouteDistance(route, distanceMatrix) {
    let totalDistance = 0;

    for (let i = 0; i < route.length - 1; i++) {
        totalDistance += distanceMatrix[route[i]][route[i + 1]];
    }

    return totalDistance;
}

module.exports = {
    haversineDistance,
    calculateDistanceMatrix,
    calculateRouteDistance
};
