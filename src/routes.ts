import { Express, Request, Response } from "express";
import { VehicleRequest } from "./types";
import { listingsByLocation } from "./listings";
import { search } from "./search";

export function registerRoutes(app: Express) {
  app.post("/", (req: Request, res: Response) => {
    const body = req.body;

    const vehicleRequests: VehicleRequest[] = body;

    const results = search(vehicleRequests, listingsByLocation);
    res.json(results);
  });

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
}
