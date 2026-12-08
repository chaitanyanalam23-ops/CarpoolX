import api from "./axios";

export const createRide = (rideData) => {
  return api.post("/rides", rideData);
};
