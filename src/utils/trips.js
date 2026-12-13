export function tripTotalMiles(trip) {
  return Number(trip.loadedMiles || 0) + Number(trip.deadheadMiles || 0);
}

export function tripRevenue(trip) {
  return Math.round(Number(trip.loadedMiles || 0) * Number(trip.rate || 0) + Number(trip.extras || 0));
}
