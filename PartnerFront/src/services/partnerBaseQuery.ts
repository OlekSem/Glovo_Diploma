import {fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError} from "@reduxjs/toolkit/query/react";
import {ensurePartnerSession} from "./partnerSession";

export function partnerBaseQuery(baseUrl: string, requiresSession: (endpoint: string) => boolean = () => true): BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> {
    const baseQuery = fetchBaseQuery({baseUrl, credentials: "include"});
    return async (args, api, extraOptions) => {
        const result = await baseQuery(args, api, extraOptions);
        if (result.error?.status !== 401 || !requiresSession(api.endpoint)) return result;
        try {
            await ensurePartnerSession();
        } catch {
            return result;
        }
        if (api.signal.aborted) return result;
        return baseQuery(args, api, extraOptions);
    };
}
