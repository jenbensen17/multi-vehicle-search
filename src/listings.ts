import listings from '../listings.json';
import { Listing } from './types';

export const allListings: Listing[] = listings;

export const listingsByLocation = new Map<string, Listing[]>();
for (const listing of allListings) {
    const locationId = listing.location_id;
    if (!listingsByLocation.has(locationId)) {
        listingsByLocation.set(locationId, []);
    }
    listingsByLocation.get(locationId)?.push(listing);
}
