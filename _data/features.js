// Switches for paid extras. aiPlanner calls a paid AI model on every question, so it
// stays off until the site owner says yes. See docs/interactive-tools.md.
// flightPlan is the AeroDataBox plan behind /api/flights: 'basic' (free, for testing, no commercial use) or 'pro'.
module.exports = { aiPlanner: false, flightPlan: 'basic' };
