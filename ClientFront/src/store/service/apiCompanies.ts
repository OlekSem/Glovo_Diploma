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

export interface ClientBranchProduct {
  branchId: string;
  branchProductId: string;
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
  branchProducts: ClientBranchProduct[];
}

export interface ClientCartItem {
  id: string;
  branchProductId: string;
  branchId: string;
  companyId: string;
  companyName: string;
  companyIconUrl: string | null;
  branchAddress: string;
  product: ClientProduct;
  quantity: number;
}

export interface ClientCart {
  id: string;
  items: ClientCartItem[];
}

export interface AddToCartRequest {
  branchProductId: string;
  quantity: number;
}

export interface UpdateCartItemQuantityRequest {
  cartItemId: string;
  quantity: number;
}

export interface MessageResponse {
  message: string;
}

export type ClientOrderStatus =
  | "Pending"
  | "AwaitingPayment"
  | "Paid"
  | "Preparing"
  | "ReadyForPickup"
  | "CourierAssigned"
  | "InDelivery"
  | "Delivered"
  | "Cancelled"
  | "Refunded";

export interface ClientOrderItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface ClientOrder {
  id: string;
  createdAt: string;
  status: ClientOrderStatus | number | string;
  totalPrice: number | null;
  branchId: string | null;
  items: ClientOrderItem[];
  cancellationReason?: string | null;
}

export const apiCompanies = createApi({
  reducerPath: "apiCompanies",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Companies", "CompanyMenu", "Cart", "Orders"],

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

    getCart: builder.query<ClientCart, void>({
      query: () => "/api/client/companies/cart",
      providesTags: ["Cart"],
    }),

    addToCart: builder.mutation<ClientCartItem, AddToCartRequest>({
      query: (body) => ({
        url: "/api/client/companies/add-to-cart",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Cart"],
    }),

    updateCartItemQuantity: builder.mutation<
      ClientCartItem,
      UpdateCartItemQuantityRequest
    >({
      query: ({ cartItemId, quantity }) => ({
        url: `/api/client/companies/cart/${encodeURIComponent(cartItemId)}`,
        method: "PATCH",
        body: { quantity },
      }),
      invalidatesTags: ["Cart"],
    }),

    removeCartItem: builder.mutation<MessageResponse, string>({
      query: (cartItemId) => ({
        url: `/api/client/companies/cart/${encodeURIComponent(cartItemId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),

    clearCart: builder.mutation<MessageResponse, void>({
      query: () => ({
        url: "/api/client/companies/cart",
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),

    createOrder: builder.mutation<MessageResponse, string[]>({
      query: (ids) => {
        const search = ids
          .map((id) => `ids=${encodeURIComponent(id)}`)
          .join("&");

        return {
          url: search
            ? `/api/client/companies/order?${search}`
            : "/api/client/companies/order",
          method: "POST",
        };
      },
      invalidatesTags: ["Cart", "Orders"],
    }),

    getMyOrders: builder.query<ClientOrder[], void>({
      query: () => "/api/client/companies/orders-list",
      providesTags: ["Orders"],
    }),
    markOrderPaid: builder.mutation<MessageResponse, string>({
      query: (orderId) => ({
        url: `/api/client/companies/orders/${encodeURIComponent(orderId)}/pay`,
        method: "POST",
      }),
      invalidatesTags: ["Orders"],
    }),
  }),
});

export const {
  useGetCompaniesQuery,
  useGetCompanyMenuQuery,
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemQuantityMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
  useCreateOrderMutation,
  useGetMyOrdersQuery,
  useMarkOrderPaidMutation,
} = apiCompanies;
