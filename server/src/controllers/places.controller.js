export class PlacesController {
  async search(req, res, next) {
    try {
      const { q } = req.query;
      if (!q || q.trim().length < 2) {
        return res.json({ data: [] });
      }

      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=6&countrycodes=co&addressdetails=1`;

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'ProspectAI/1.0',
          'Accept-Language': 'es',
        },
      });

      if (!response.ok) {
        return res.status(502).json({ error: 'Error al consultar lugares' });
      }

      const results = await response.json();

      const data = results.map((place) => {
        const city = place.address?.city || place.address?.town || place.address?.village || place.address?.municipality || '';
        const state = place.address?.state || '';
        const shortName = [city, state].filter(Boolean).join(', ');
        return {
          name: city || place.name,
          displayName: place.display_name,
          shortName,
        };
      });

      res.json({ data });
    } catch (err) {
      next(err);
    }
  }
}
