// --- Engine: Matching Algorithm & Distance Calculations ---

/**
 * Filter donors by matching blood group.
 * @param {string} bloodGroup - The requested blood group
 * @returns {Array} - Array of matching donors
 */
const findMatchingDonors = (bloodGroup) => {
  // Simulate filtering from the mock database
  return dummyAvailableDonors.filter(donor => donor.bloodGroup === bloodGroup);
};

/**
 * A mock function to calculate distance (in a real app, uses Haversine formula)
 * Currently just sorts the already-provided distances for demo purposes.
 * @param {Array} donors - The array of matching donors
 * @returns {Array} - The sorted array
 */
const sortDonorsByDistance = (donors) => {
  return donors.sort((a, b) => {
    // parse '2.5 km' into float 2.5
    const distA = parseFloat(a.distance);
    const distB = parseFloat(b.distance);
    return distA - distB;
  });
};

/**
 * Complete matching algorithm: finds and sorts nearest donors.
 * @param {string} bloodGroup - The requested blood group
 * @param {number} limit - Maximum number of donors to return
 * @returns {Array} - Top nearest matching donors
 */
const getTopMatches = (bloodGroup, limit = 10) => {
  const matches = findMatchingDonors(bloodGroup);
  const sorted = sortDonorsByDistance(matches);
  return sorted.slice(0, limit);
};
