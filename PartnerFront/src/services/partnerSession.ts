import APP_ENV from "../../env";

// Refresh tokens rotate on the server. Share one refresh between requests in this tab,
// and use a browser-wide lock so other tabs recheck the session before refreshing.
let sessionCheck: Promise<void> | undefined;

export class PartnerSessionExpiredError extends Error {
    constructor() {
        super("Сесію завершено. Увійдіть знову.");
    }
}

async function checkAndRefreshSession(): Promise<void> {
    const options: RequestInit = {credentials: "include", cache: "no-store"};
    const current = await fetch(`${APP_ENV.API_URL}/api/partner/auth/me`, options);
    if (current.ok) return;
    if (current.status !== 401) throw new Error("Не вдалося перевірити сесію партнера.");

    const refreshed = await fetch(`${APP_ENV.API_URL}/api/partner/auth/refresh`, {...options, method: "POST"});
    if (refreshed.status === 401) throw new PartnerSessionExpiredError();
    if (!refreshed.ok) throw new Error("Не вдалося оновити сесію партнера.");
}

export function ensurePartnerSession(): Promise<void> {
    if (!sessionCheck) {
        const check = () => checkAndRefreshSession();
        const promise = (async () => {
            if (typeof navigator !== "undefined" && navigator.locks) {
                await navigator.locks.request("glovo-partner-session-refresh", async () => { await check(); });
            } else {
                await check();
            }
        })();
        sessionCheck = promise.finally(() => { sessionCheck = undefined; });
    }
    return sessionCheck!;
}
