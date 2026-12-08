import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  ClientLocation,
  DEFAULT_LOCATION,
} from "../../features/companies/constants/locations";
import { saveSecureStore } from "../../utils/secureStore";

export const STORAGE_REGION_KEY = "client_delivery_region";
export const STORAGE_LOCALITY_KEY = "client_delivery_locality";

interface LocationState {
  region: string;
  locality: string;
  hydrated: boolean;
}

const initialState: LocationState = {
  region: DEFAULT_LOCATION.region,
  locality: DEFAULT_LOCATION.locality,
  hydrated: false,
};

const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setLocation: (state, action: PayloadAction<ClientLocation>) => {
      const region = action.payload.region.trim();
      const locality = action.payload.locality.trim();

      state.region = region;
      state.locality = locality;
      state.hydrated = true;

      void saveSecureStore(STORAGE_REGION_KEY, region);
      void saveSecureStore(STORAGE_LOCALITY_KEY, locality);
    },

    hydrateLocation: (
      state,
      action: PayloadAction<ClientLocation | null>
    ) => {
      if (action.payload?.region && action.payload?.locality) {
        state.region = action.payload.region.trim();
        state.locality = action.payload.locality.trim();
      }
      state.hydrated = true;
    },
  },
});

export const { setLocation, hydrateLocation } = locationSlice.actions;

export default locationSlice.reducer;
