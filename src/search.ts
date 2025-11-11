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
    for(const [locationId, listings] of listingsByLocation.entries()) {
        const locationResult = searchByLocation(vehicles, listings, locationId);
        if (locationResult) {
            locationResults.push(locationResult);
        }
    }
    locationResults.sort((a, b) => a.total_price_in_cents - b.total_price_in_cents);
    return locationResults;
}

function searchByLocation(vehicles: Vehicle[], listings: Listing[], locationId: string) : LocationResult | null {
   
    let bestPrice: number | null; // cheapeast price at this location
    let bestListingIds: string[] | null; // which listings got the best price

    // sort listings by price in cents ascending
    listings.sort((a, b) => a.price_in_cents - b.price_in_cents);


    const maxCapacities = listings.map((listing) => {
        const cap1 = listing.length * Math.floor(listing.width / 10);   // orient along length
        const cap2 = listing.width * Math.floor(listing.length / 10);   // orient along width
        return Math.max(cap1, cap2);
      });

    interface CurrentListing {
        index: number; // index of the listing in the listings array
        lanesRemaining: number []; // remaining length of each lane
    }
    
    bestPrice = null;
    bestListingIds = null;

    function branchSearch(
        vehicleIndex: number, // which vehicle we are trying to fit
        currentListings: CurrentListing[], // which listings are currently active
        usedListings: Set<number>, // which listings we have used -> cannot use a listing with two orientations
        currentListingIds: string[], // ids of the listings we are currently using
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

        if(bestPrice !== null && currentPrice >= bestPrice) {
            // current price is greater than the best price, so we return -> cannot be optimal solution
            return;
        }

        if(currentListings.length > vehicles.length) {
            // we have more listings than vehicles, so we return -> cannot be optimal solution
            return;
        }
        
        const vehicle = vehicles[vehicleIndex]; // the current vehicle we are trying to fit

        // try placing vehicle into existing active listings
        for(let i = 0; i < currentListings.length; i++) { 

            const currentListing = currentListings[i];
            const lanes = currentListing.lanesRemaining;

            for(let lane = 0; lane < lanes.length; lane++) {
                if(lanes[lane] >= vehicle.length) {
                    lanes[lane] -= vehicle.length;
                    branchSearch(vehicleIndex + 1, currentListings, usedListings, currentListingIds, currentPrice);
                    lanes[lane] += vehicle.length;
                }
            }
        }


        // try creating a new active listing
        for(let listingIndex = 0; listingIndex < listings.length; listingIndex++) {
            if(usedListings.has(listingIndex)) { // if the listing has been used, we skip it
                continue;
            } else {
                const listing = listings[listingIndex]; // the current listing we are trying to fit

                // orientation is horizontal
                {
                    const lanes = Math.floor(listing.width / vehicle.width); // how many lanes across width
                    const run = listing.length; // available length per lane

                    if(lanes > 0 && run >= vehicle.length) {
                        const lanesRemaining = new Array(lanes).fill(run);

                        lanesRemaining[0] -= vehicle.length;
                        usedListings.add(listingIndex);
                        currentListingIds.push(listing.id);
                        currentListings.push({ index: listingIndex, lanesRemaining: lanesRemaining });

                        branchSearch(vehicleIndex + 1, currentListings, usedListings, currentListingIds, currentPrice + listing.price_in_cents);

                        lanesRemaining[0] += vehicle.length;
                        usedListings.delete(listingIndex);
                        currentListingIds.pop();
                        currentListings.pop();
                    }
                }

                // orientation is vertical
                {
                    const lanes = Math.floor(listing.length / vehicle.width); 
                    const run = listing.width; // available length per lane

                    if(lanes > 0 && run >= vehicle.length) {
                        const lanesRemaining = new Array(lanes).fill(run);

                        lanesRemaining[0] -= vehicle.length;
                        usedListings.add(listingIndex);
                        currentListingIds.push(listing.id);
                        currentListings.push({ index: listingIndex, lanesRemaining: lanesRemaining });

                        branchSearch(vehicleIndex + 1, currentListings, usedListings, currentListingIds, currentPrice + listing.price_in_cents);

                        lanesRemaining[0] += vehicle.length;
                        usedListings.delete(listingIndex);
                        currentListingIds.pop();
                        currentListings.pop();
                    }
                }
            }
        }

    }
    

    
    branchSearch(0, [], new Set(), [], 0);
    if (bestPrice !== null) { 
        return {
            location_id: listings[0].location_id,
            listing_ids: bestListingIds || [],
            total_price_in_cents: bestPrice
        };
    }
    return null;
}