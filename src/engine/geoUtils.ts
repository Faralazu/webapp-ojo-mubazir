export interface GeoPoint {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_KM = 6371;

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;

  const km = 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
  // Koreksi faktor jaringan jalan perkotaan delta Sidoarjo (~1.25x garis lurus)
  return Number((km * 1.25).toFixed(2));
}

export function estimateTravelMinutes(distanceKm: number, stopsCount = 1): number {
  const avgUrbanSpeedKmh = 26;
  const travelMinutes = (distanceKm / avgUrbanSpeedKmh) * 60;
  const handlingBuffer = Math.max(1, stopsCount) * 5 + 3;
  return Math.max(8, Math.round(travelMinutes + handlingBuffer));
}

export function buildRouteArcCoordinates(points: GeoPoint[]): [number, number][] {
  if (points.length < 2) {
    return points.map((p) => [p.lng, p.lat]);
  }
  const coords: [number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const steps = 10;
    const midLng = (start.lng + end.lng) / 2;
    const midLat = (start.lat + end.lat) / 2;
    const dLng = end.lng - start.lng;
    const dLat = end.lat - start.lat;
    const offset = 0.08;
    const ctrlLng = midLng - dLat * offset;
    const ctrlLat = midLat + dLng * offset;

    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      const lng = omt * omt * start.lng + 2 * omt * t * ctrlLng + t * t * end.lng;
      const lat = omt * omt * start.lat + 2 * omt * t * ctrlLat + t * t * end.lat;
      coords.push([Number(lng.toFixed(6)), Number(lat.toFixed(6))]);
    }
  }
  const last = points[points.length - 1];
  coords.push([last.lng, last.lat]);
  return coords;
}
