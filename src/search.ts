import { VehicleRequest, LocationResult, Listing, Vehicle } from './types';

export function search(vehicleRequests: VehicleRequest[], listingsByLocation: Map<string, Listing[]>) : LocationResult[] {
    const vehicles: Vehicle[] = [];
    for (const vehicleRequest of vehicleRequests) {
        for (let numVehicles = vehicleRequest.quantity; numVehicles > 0; numVehicles--) {
            const vehicle = { length: vehicleRequest.length, width: 10 };
            vehicles.push(vehicle);
        }
    }
    vehicles.sort((a, b) => b.length - a.length);
    const locationResults: LocationResult[] = [];
    for(const location of listingsByLocation.values()) {
        const locationResult = searchByLocation(vehicles, location);
        if (locationResult) {
            locationResults.push(locationResult);
        }
    }
    locationResults.sort((a, b) => a.total_price_in_cents - b.total_price_in_cents);
    return locationResults;
}

function searchByLocation(vehicles: Vehicle[], listings: Listing[]) : LocationResult | null {
   
    let bestPrice: number | null; // cheapeast price at this location
    let bestListingIds: string[] | null; // which listings got the best price

    bestPrice = null;
    bestListingIds = null;

    function backtrack(
        vehicleIndex: number, // which vehicle we are trying to fit
        usedListings: Set<number>, // which listings we have used
        currentListingIds: string[], // which listings we are currently using
        currentPrice: number // how much we have spent so far
    ) : void {
        if(vehicleIndex === vehicles.length) {
            // all vehicles have been fit, so we check if this is the best price so far
            if(bestPrice === null || currentPrice < bestPrice) {
                // this is the best price so far, so we update the best price and listing ids
                bestPrice = currentPrice;
                bestListingIds = [...currentListingIds];
            }
            // we are done, so we return
            return;
        }
        const vehicle = vehicles[vehicleIndex]; // the current vehicle we are trying to fit
        for(let listingIndex = 0; listingIndex < listings.length; listingIndex++) { // try each listing that hasn't been used yet
            if(usedListings.has(listingIndex)) { // if the listing has been used, we skip it
                continue;
            } else {
                const listing = listings[listingIndex]; // the current listing we are trying to fit

                // if the listing is big enough to fit the vehicle, we add it to the current listing ids and call the backtrack function again
                if(listing.length >= vehicle.length && listing.width >= vehicle.width) {
                    
                    usedListings.add(listingIndex); // mark the listing as used
                    currentListingIds.push(listing.id); // assign the vehicle to the listing
                    currentPrice = currentPrice + listing.price_in_cents; // update the current price

                    // call the backtrack function again with the next vehicle
                    backtrack(vehicleIndex + 1, usedListings, currentListingIds, currentPrice);

                    usedListings.delete(listingIndex); // mark the listing as unused
                    currentListingIds.pop(); // remove the listing from the current listing ids
                    currentPrice = currentPrice - listing.price_in_cents; // update the current price
                }
            }
        }
    }
    
    backtrack(0, new Set(), [], 0)

    if (bestPrice !== null) { 
        return {
            location_id: listings[0].location_id,
            listing_ids: bestListingIds || [],
            total_price_in_cents: bestPrice
        };
    }
    return null;
}