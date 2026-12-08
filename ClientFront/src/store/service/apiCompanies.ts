import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "../../utils/fetchBaseQuery";

export interface ClientCompanyBranch {
  id: string;
  companyId: string;
  phone: string;
  email: string;
  locality: string;
  region: string;
  address: string;
}

export interface ClientCompany {
  id: string;
  name: string;
  description: string;
  category: string | null;
  subcategory: string | null;
  iconUrl: string | null;
  bannerUrl: string | null;
  branchesCount: number;
  branches: ClientCompanyBranch[];
}

export interface ClientAddressQuery {
  region: string;
  locality: string;
}

export interface ClientProduct {
  id: string;
  companyId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  calories: number | null;
  weightOrVolume: number | null;
  weightType: string | null;
  availableBranchIds: string[];
}

export const apiCompanies = createApi({
  reducerPath: "apiCompanies",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Companies", "CompanyMenu"],

  endpoints: (builder) => ({
    getCompanies: builder.query<ClientCompany[], ClientAddressQuery>({
      query: ({ region, locality }) => ({
        url: "/api/client/companies",
        params: {
          region: region.trim(),
          locality: locality.trim(),
        },
      }),
      providesTags: ["Companies"],
    }),

    getCompanyMenu: builder.query<ClientProduct[], string[]>({
      query: (branchIds) => {
        const search = branchIds
          .map((id) => `branchIds=${encodeURIComponent(id)}`)
          .join("&");

        return {
          url: search
            ? `/api/client/companies/menu?${search}`
            : "/api/client/companies/menu",
        };
      },
      providesTags: ["CompanyMenu"],
    }),
  }),
});

export const { useGetCompaniesQuery, useGetCompanyMenuQuery } = apiCompanies;
