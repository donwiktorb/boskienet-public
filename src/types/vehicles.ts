export interface VehicleData {
  plate: string;
  model: string | number;
}

export interface Vehicle {
  id: number | string;
  model: number | string;
  data: VehicleData;
  state: number | string;
  time: number | string;
  category: string;
  displayName: string;
  displayRealName: string;
  vehicle: VehicleData;
}
