const modeFlags = { walking: 'w', driving: 'd', transit: 'r' };

function withParams(base, params) {
  const url = new URL(base);
  for (const [name, value] of Object.entries(params)) {
    if (value) url.searchParams.set(name, value);
  }
  return url.href;
}

export function mapLinks(destination, origin, mode, fromPhone = false) {
  const travelMode = Object.hasOwn(modeFlags, mode) ? mode : 'walking';
  const pin = withParams('https://www.google.com/maps/search/', { api: '1', query: destination });
  const directions = withParams('https://www.google.com/maps/dir/', {
    api: '1', origin, destination, travelmode: travelMode, dir_action: fromPhone ? 'navigate' : ''
  });
  const embed = withParams('https://maps.google.com/maps', origin ? {
    saddr: origin, daddr: destination, dirflg: modeFlags[travelMode], output: 'embed', hl: 'en'
  } : { q: destination, z: '16', output: 'embed', hl: 'en' });
  return { pin, directions, embed };
}

export function distanceMetres(a, b) {
  const rad = Math.PI / 180;
  const lat = (b.latitude - a.latitude) * rad;
  const lon = (b.longitude - a.longitude) * rad;
  const h = Math.sin(lat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(lon / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function suggestedMode(stop) {
  if (stop.day === 'Sunday' || stop.id === 'bookxcess-sunway-square' || stop.location?.startsWith('Port Dickson')) return 'driving';
  if (stop.day === 'Saturday' && stop.location?.startsWith('Klang')) return 'transit';
  if (stop.kind === 'Travel' || stop.id === 'village-park') return 'transit';
  return 'walking';
}
