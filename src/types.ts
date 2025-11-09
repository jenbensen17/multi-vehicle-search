// A request for a specific vehicle type and quantity
export interface VehicleRequest {
    length: number;
    quantity: number;
}

// A vehicle type with a length and width
export interface Vehicle {
    length: number;
    width: number;
}

// A listing for a specific location with a length, width, location_id, and price_in_cents
export interface Listing {
    id: string;
    length: number;
    width: number;
    location_id: string;
    price_in_cents: number;
}

// A result for a specific location with a location_id, listing_ids, and total_price_in_cents
export interface LocationResult {
    location_id: string;
    listing_ids: string[];
    total_price_in_cents: number;
}

