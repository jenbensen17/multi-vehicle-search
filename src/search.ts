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
    for(const listing of listingsByLocation.values()) {
        const locationResult = searchByLocation(vehicles, listing);
        if (locationResult) {
            locationResults.push(locationResult);
        }
    }
    return locationResults;
}

function searchByLocation(vehicles: Vehicle[], listings: Listing[]) : LocationResult | null {
    return null;
}