import ApifyClient from 'apify-client';
import dotenv from 'dotenv';
import { normalizePhone } from '../utils/phone.js';

dotenv.config();

export class ApifyIntegration {
  constructor(apiKey) {
    this.client = new ApifyClient({ token: apiKey || process.env.APIFY_API_KEY });
  }

  async runGoogleMapsActor(config) {
    const { searchStrings, maxResults, location } = config;
    const input = {
      searchStringsArray: searchStrings?.length ? searchStrings : ['restaurantes'],
      maxCrawledPlacesPerSearch: maxResults || 50,
      ...(location && {
        locationQuery: location,
      }),
    };

    const run = await this.client.actor('compass/crawler-google-places').call(input);
    const { items } = await this.client.dataset(run.defaultDatasetId).listItems();
    return this.normalizeGoogleMapsResults(items);
  }

  normalizeGoogleMapsResults(items) {
    return items.map(item => ({
      name: item.title || item.name,
      phone: normalizePhone(item.phone || item.phoneNumber),
      email: item.email || null,
      business_name: item.title || item.name,
      address: item.address || item.street,
      website: item.website || item.site,
      source_url: item.url || item.link,
      scraped_data: item,
      source: 'google_maps',
    }));
  }

  async runLinkedInActor(config) {
    const { searchStrings, maxResults, location } = config;
    const input = {
      searchUrl: `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(searchStrings.join(' '))}`,
      maxRequests: Math.min(maxResults || 50, 100),
      ...(location && { geoUrn: location }),
    };

    const run = await this.client.actor('curious_coder/linkedin-scraper').call(input);
    const { items } = await this.client.dataset(run.defaultDatasetId).listItems();
    return this.normalizeLinkedInResults(items);
  }

  normalizeLinkedInResults(items) {
    return items.map(item => ({
      name: item.name || `${item.firstName} ${item.lastName}`,
      phone: normalizePhone(item.phone),
      email: item.email || null,
      business_name: item.company || item.currentCompany,
      address: item.location || null,
      website: null,
      source_url: item.url || item.profileUrl,
      scraped_data: item,
      source: 'linkedin',
    }));
  }

  async getActorInfo(actorId) {
    const actor = await this.client.actor(actorId).get();
    return actor;
  }
}
