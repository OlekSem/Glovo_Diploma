import {useEffect, useState} from "react";
import {HubConnectionBuilder, LogLevel} from "@microsoft/signalr";
import APP_ENV from "../../env";
import {companyApi} from "../services/companyApi";
import {useAppDispatch} from "../store";
import {ensurePartnerSession, PartnerSessionExpiredError} from "../services/partnerSession";

type ConnectionStatus = "connecting" | "connected" | "reconnecting" | "session-expired";

export function useBranchOrderUpdates(companyId: string, branchId: string): ConnectionStatus {
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState<ConnectionStatus>("connecting");

    useEffect(() => {
        let disposed = false;
        let retryTimer: ReturnType<typeof setTimeout> | undefined;
        const connection = new HubConnectionBuilder()
            .withUrl(`${APP_ENV.API_URL}/hubs/partner/branch-orders`, {withCredentials: true})
            .configureLogging(LogLevel.Warning)
            .build();
        const refresh = () => { dispatch(companyApi.util.invalidateTags([{type: "BranchOrders", id: branchId}])); };
        const scheduleRetry = () => {
            if (disposed || retryTimer) return;
            setStatus("reconnecting");
            retryTimer = setTimeout(() => { retryTimer = undefined; void start(); }, 5000);
        };
        const joinAndRefresh = async () => {
            await connection.invoke("JoinBranch", companyId, branchId);
            if (!disposed) {
                setStatus("connected");
                // Covers changes between the initial GET and subscription, and while disconnected.
                refresh();
            }
        };
        const start = async () => {
            try {
                await ensurePartnerSession();
                if (disposed) return;
                await connection.start();
                if (disposed) { await connection.stop(); return; }
                await joinAndRefresh();
            } catch (error) {
                if (!disposed) {
                    await connection.stop();
                    if (retryTimer) { clearTimeout(retryTimer); retryTimer = undefined; }
                    if (error instanceof PartnerSessionExpiredError) setStatus("session-expired");
                    else scheduleRetry();
                }
            }
        };
        connection.on("OrdersChanged", refresh);
        connection.onclose(scheduleRetry);
        void start();
        return () => {
            disposed = true;
            if (retryTimer) clearTimeout(retryTimer);
            connection.off("OrdersChanged", refresh);
            void connection.stop();
        };
    }, [companyId, branchId, dispatch]);

    return status;
}
