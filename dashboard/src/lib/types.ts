export type Language = "en" | "ne";

export type RequestStatus = "Pending" | "Dispatched" | "Resolved";
export type EvacuationRequest = {
  id: number;
  location: string;
  contact?: string;
  ip?: string;
  token?: string; // lets the sender add a phone number later
  createdAt: number;
  status: RequestStatus;
};

export type Reading = {
  t: number;
  level1: number; // raw ADC, 0-4095
  level2: number;
  flow: number; // L/min
  flood: boolean;
};

export type DashboardState = {
  now: number;
  authorized: boolean;
  readings: Reading[]; // oldest first
  requests: EvacuationRequest[];
};
