export type Language = "en" | "ne";

export type RequestStatus = "Pending" | "Dispatched" | "Resolved";
export type EvacuationRequest = {
  id: number;
  location: string;
  contact?: string;
  people: number;
  time: string;
  status: RequestStatus;
};
