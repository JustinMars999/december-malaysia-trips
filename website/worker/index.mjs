import documentHtml from '../dist/index.html';
import stylesheet from '../dist/map.css';
import compass from '../dist/compass.svg';
import tripScript from '../dist/trip.js';
import editorScript from '../dist/editor.js';
import routeScript from '../dist/routes.js';
import originalStops from '../dist/stops.json';
import { additionalStops } from './itinerary.mjs';
import { handleStops } from './stops.mjs';

const baseStops = [...originalStops, ...additionalStops];

const files = new Map([
  ['/', ['text/html; charset=utf-8', documentHtml]],
  ['/index.html', ['text/html; charset=utf-8', documentHtml]],
  ['/map.css', ['text/css; charset=utf-8', stylesheet]],
  ['/compass.svg', ['image/svg+xml; charset=utf-8', compass]],
  ['/trip.js', ['text/javascript; charset=utf-8', tripScript]],
  ['/editor.js', ['text/javascript; charset=utf-8', editorScript]],
  ['/routes.js', ['text/javascript; charset=utf-8', routeScript]]
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return handleStops(request, env, baseStops);

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    if (url.pathname === '/stops.json') {
      // Older open tabs expect an array here. Use the same live data as the new map.
      const live = await handleStops(new Request(new URL('/api/stops', url), { method: 'GET' }), env, baseStops);
      if (!live.ok) return live;
      const data = await live.json();
      return new Response(request.method === 'HEAD' ? null : JSON.stringify(data.stops), {
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }
    const entry = files.get(url.pathname);
    if (!entry) return new Response('Page not found', { status: 404 });
    return new Response(request.method === 'HEAD' ? null : entry[1], {
      headers: {
        'Content-Type': entry[0],
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin'
      }
    });
  }
};
