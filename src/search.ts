import { VehicleRequest, LocationResult, Listing } from './types';

export function search(vehicleRequests: VehicleRequest[], listingsByLocation: Map<string, Listing[]>) : LocationResult[] {
    return [];
}

function searchByLocation(vehicles: {length: number, quantity: number}[], listings: Listing[]) : LocationResult | null {
    return null;
}