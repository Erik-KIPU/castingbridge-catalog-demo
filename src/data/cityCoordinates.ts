import type { Participant, ParticipantLocation } from '../types/participant';

export interface GeoHub {
  id: string;
  label: string;
  city?: string;
  country: string;
  lat: number;
  lng: number;
  participants: Participant[];
}

const EXACT_COORDS: Record<string, { lat: number; lng: number }> = {
  'London, UK': { lat: 51.5074, lng: -0.1278 },
  'Bristol, UK': { lat: 51.4545, lng: -2.5879 },
  'Paris, France': { lat: 48.8566, lng: 2.3522 },
  'Berlin, Germany': { lat: 52.52, lng: 13.405 },
  'Moscow, Russia': { lat: 55.7558, lng: 37.6173 },
  'Saint Petersburg, Russia': { lat: 59.9311, lng: 30.3609 },
  'Minsk, Belarus': { lat: 53.9006, lng: 27.559 },
  'Meppel, Netherlands': { lat: 52.6958, lng: 6.1944 },
  Spain: { lat: 40.4168, lng: -3.7038 },
  'Barcelona, Spain': { lat: 41.3874, lng: 2.1686 },
  'Los Angeles, USA': { lat: 34.0522, lng: -118.2437 },
  'Tallinn, Estonia': { lat: 59.437, lng: 24.7536 },
  'Belgrade, Serbia': { lat: 44.7866, lng: 20.4489 },
  'Dublin, Ireland': { lat: 53.3498, lng: -6.2603 },
  'Oslo, Norway': { lat: 59.9139, lng: 10.7522 },
  'Helsinki, Finland': { lat: 60.1699, lng: 24.9384 },
  'Varna, Bulgaria': { lat: 43.2141, lng: 27.9147 },
  'Riga, Latvia': { lat: 56.9496, lng: 24.1052 },
};

const COUNTRY_FALLBACK: Record<string, { lat: number; lng: number }> = {
  UK: { lat: 51.5074, lng: -0.1278 },
  France: { lat: 48.8566, lng: 2.3522 },
  Germany: { lat: 52.52, lng: 13.405 },
  Russia: { lat: 55.7558, lng: 37.6173 },
  Belarus: { lat: 53.9006, lng: 27.559 },
  Netherlands: { lat: 52.3676, lng: 4.9041 },
  Spain: { lat: 40.4168, lng: -3.7038 },
  USA: { lat: 34.0522, lng: -118.2437 },
  Estonia: { lat: 59.437, lng: 24.7536 },
  Serbia: { lat: 44.7866, lng: 20.4489 },
  Ireland: { lat: 53.3498, lng: -6.2603 },
  Norway: { lat: 59.9139, lng: 10.7522 },
  Finland: { lat: 60.1699, lng: 24.9384 },
  Bulgaria: { lat: 42.6977, lng: 23.3219 },
  Latvia: { lat: 56.9496, lng: 24.1052 },
};

function resolveCoords(loc: ParticipantLocation): { lat: number; lng: number } | null {
  return EXACT_COORDS[loc.label] || COUNTRY_FALLBACK[loc.country] || null;
}

export function buildGeoHubs(participants: Participant[]): GeoHub[] {
  const map = new Map<string, GeoHub>();

  for (const person of participants) {
    for (const loc of person.locations) {
      const coords = resolveCoords(loc);
      if (!coords) continue;

      const key = loc.label;
      let hub = map.get(key);
      if (!hub) {
        hub = {
          id: key.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          label: loc.label,
          city: loc.city,
          country: loc.country,
          lat: coords.lat,
          lng: coords.lng,
          participants: [],
        };
        map.set(key, hub);
      }
      if (!hub.participants.some((p) => p.id === person.id)) {
        hub.participants.push(person);
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.participants.length - a.participants.length);
}
