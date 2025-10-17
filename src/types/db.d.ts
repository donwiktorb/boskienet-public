import { VehicleData } from "./vehicles";

export interface VehicleRequest {
  link: string;
  status: "pending" | "taken" | string;
}

export interface OwnedVehicle {
  id: string;
  owner: string;
  link: string;
  status: string;

  vehicle: string;
}

export interface VehicleReplaced {
  id: number;
  user_id: string;
  vehicle_id: string;
  vehicle_link: string;
  vehicle: string;
}

export interface GlobalV {
  id: number;
  model: string;
  hash: string;
  label: string;
  image1?: string;
  image2?: string;
  image3?: string;
  image4?: string;
}
