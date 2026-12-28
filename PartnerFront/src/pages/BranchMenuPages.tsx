import {type FormEvent, useState} from "react";
import {Link, useParams} from "react-router-dom";
import type {CompanyBranch, CreateCompanyBranchDto} from "../interfaces/company";
import {useGetBranchOrdersQuery, useMarkBranchOrderReadyMutation, useMarkBranchOrderPreparingMutation, useMarkBranchOrderPickedUpMutation, useCancelBranchOrderMutation, useGetBranchMenuCategoriesQuery, useGetBranchMenuProductsQuery, useGetCompanyBranchesQuery, useSetBranchMenuCategoryMutation, useSetBranchMenuProductMutation, useUpdateCompanyBranchMutation} from "../services/companyApi";
import {parseApiFailure} from "../utils/apiErrors";
import {useBranchOrderUpdates} from "../hooks/useBranchOrderUpdates";

const Toggle = ({checked, onChange}: {checked: boolean; onChange: () => void}) => <button onClick={onChange} aria-label="Змінити доступність" className={`h-6 w-11 rounded-full p-1 transition ${checked ? "bg-amber-300" : "bg-slate-200"}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${checked ? "translate-x-5" : ""}`}/></button>;

function EditBranchModal({branch, close}: {branch: CompanyBranch; close: () => void}) {
    const [update, {isLoading}] = useUpdateCompanyBranchMutation();
    const [form, setForm] = useState<CreateCompanyBranchDto>({phone: branch.phone, email: branch.email, locality: branch.locality, region: branch.region, address: branch.address, postalCode: branch.postalCode});
    const [message, setMessage] = useState("");
    const field = (key: keyof CreateCompanyBranchDto, label: string, type = "text") => <label className="text-sm font-medium">{label}<input type={type} className="mt-1 w-full rounded-xl bg-slate-100 px-3 py-2.5" value={form[key]} onChange={(event) => setForm({...form, [key]: event.target.value})} required/></label>;
    const submit = async (event: FormEvent) => { event.preventDefault(); try { await update({companyId: branch.companyId, branchId: branch.id, branch: form}).unwrap(); close(); } catch (error) { setMessage(parseApiFailure(error).message); } };
    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4" role="dialog" aria-modal="true"><form onSubmit={submit} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"><div className="flex justify-between"><div><h2 className="text-xl font-bold">Редагування філії</h2><p className="mt-1 text-sm text-slate-500">Оновіть контакти та адресу філії.</p></div><button type="button" onClick={close}>×</button></div><div className="mt-6 grid grid-cols-2 gap-4">{field("phone", "Телефон", "tel")}{field("email", "Email", "email")}{field("locality", "Населений пункт")}{field("region", "Регіон")}</div><div className="mt-4">{field("address", "Адреса")}</div><div className="mt-4 max-w-xs">{field("postalCode", "Поштовий індекс")}</div>{message && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{message}</p>}<div className="mt-6 flex justify-end gap-3"><button type="button" onClick={close}>Скасувати</button><button disabled={isLoading} className="rounded-full bg-amber-300 px-5 py-2 font-semibold text-amber-950">{isLoading ? "Збереження…" : "Зберегти"}</button></div></form></div>;
}

export function BranchMenuPage() {
    const {companyId = "", branchId = ""} = useParams(); const {data: branches = []} = useGetCompanyBranchesQuery(companyId); const branch = branches.find((item) => item.id === branchId); const {data: categories = []} = useGetBranchMenuCategoriesQuery({companyId, branchId}); const [setCategory] = useSetBranchMenuCategoryMutation(); const [editing, setEditing] = useState(false); const [tab, setTab] = useState<"menu" | "orders">("menu");
    return <main className="mx-auto max-w-6xl p-6 sm:p-8"><Link to={`/companies/${companyId}`}>← Назад до компанії</Link><div className="mt-10 flex flex-wrap justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-slate-500">Керування філією</p><h1 className="mt-2 text-3xl font-bold">Філія #{branchId}</h1>{branch && <p className="mt-2 text-slate-500">{branch.region}, {branch.locality}, {branch.address}, {branch.postalCode}</p>}</div>{branch && <button onClick={() => setEditing(true)} className="rounded-full border px-4 py-2">✎ Редагувати філію</button>}</div><nav className="mt-8 flex gap-6 border-b" aria-label="Розділи філії"><button onClick={() => setTab("menu")} aria-current={tab === "menu" ? "page" : undefined} className={`border-b-2 px-2 py-3 ${tab === "menu" ? "border-amber-400 font-semibold" : "border-transparent text-slate-500"}`}>Страви</button><button onClick={() => setTab("orders")} aria-current={tab === "orders" ? "page" : undefined} className={`border-b-2 px-2 py-3 ${tab === "orders" ? "border-amber-400 font-semibold" : "border-transparent text-slate-500"}`}>Замовлення</button></nav>{tab === "orders" ? <BranchOrders companyId={companyId} branchId={branchId}/> : <section className="mt-6 rounded-2xl border bg-white p-6 shadow-sm"><h2 className="text-xl font-bold">♨ Страви філії</h2><p className="mt-1 text-sm text-slate-500">Увімкніть категорію, щоб товари з меню компанії стали доступні філії.</p><div className="mt-6 space-y-3">{categories.map((category) => <article key={category.id} className="flex items-center justify-between rounded-xl border p-4"><Link className={category.isAvailable ? "font-semibold hover:text-emerald-700" : "font-semibold text-slate-500"} to={category.isAvailable ? `/companies/${companyId}/branches/${branchId}/categories/${category.id}/products` : "#"} onClick={(event) => !category.isAvailable && event.preventDefault()}>{category.name}</Link><Toggle checked={category.isAvailable} onChange={() => setCategory({companyId, branchId, categoryId: category.id, isAvailable: !category.isAvailable})}/></article>)}</div></section>}{editing && branch && <EditBranchModal branch={branch} close={() => setEditing(false)}/>}</main>;
}

function BranchOrders({companyId, branchId}: {companyId: string; branchId: string}) {
    const connectionStatus = useBranchOrderUpdates(companyId, branchId);
    const {data: orders = [], isLoading, isError, refetch} = useGetBranchOrdersQuery({companyId, branchId}, {pollingInterval: 60000});
    const [markPreparing] = useMarkBranchOrderPreparingMutation();
    const [markReady] = useMarkBranchOrderReadyMutation();
    const [markPickedUp] = useMarkBranchOrderPickedUpMutation();
    const [cancelOrder] = useCancelBranchOrderMutation();
    const [pendingId, setPendingId] = useState<string | null>(null);
    const [cancelId, setCancelId] = useState<string | null>(null);
    const [reason, setReason] = useState("");
    const [message, setMessage] = useState("");
    const run = async (orderId: string, action: "preparing" | "ready" | "picked-up" | "cancel") => {
        setPendingId(orderId); setMessage("");
        try {
            const payload = {companyId, branchId, orderId};
            if (action === "preparing") await markPreparing(payload).unwrap();
            else if (action === "ready") await markReady(payload).unwrap();
            else if (action === "picked-up") await markPickedUp(payload).unwrap();
            else { await cancelOrder({...payload, reason: reason.trim()}).unwrap(); setCancelId(null); setReason(""); }
        } catch (error) { setMessage(parseApiFailure(error).message); }
        finally { setPendingId(null); }
    };
    const button = "rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-amber-950 disabled:opacity-60";
    return <section className="mt-6 rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">▤ Замовлення філії</h2><span role="status" className={`text-xs ${connectionStatus === "connected" ? "text-emerald-700" : "text-amber-700"}`}>{connectionStatus === "connected" ? "● Онлайн" : connectionStatus === "connecting" ? "● Підключення…" : connectionStatus === "session-expired" ? "● Сесію завершено. Увійдіть знову." : "● Відновлення з’єднання…"}</span></div>
        <p className="mt-1 text-sm text-slate-500">Тут відображаються оплачені замовлення. На пошук кур’єра є 30 хвилин після оплати.</p>
        {connectionStatus === "session-expired" && <p className="mt-3 text-sm text-rose-700">Щоб бачити нові замовлення, <Link to="/login" className="underline">увійдіть знову</Link>.</p>}
        {message && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{message}</p>}
        {isLoading ? <p className="mt-6 text-slate-500">Завантаження замовлень…</p> : isError ? <p className="mt-6 text-rose-700">Не вдалося оновити замовлення. <button onClick={() => refetch()} className="underline">Спробувати ще раз</button></p> : orders.length === 0 ? <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">Оплачених замовлень для цієї філії ще немає.</p> : <div className="mt-6 space-y-3">{orders.map(order => {
            const finished = ["Cancelled", "Refunded", "Delivered", "InDelivery"].includes(order.status);
            const status = order.status === "Cancelled" ? "Скасовано" : order.status === "Refunded" ? "Кошти повернено" : order.status === "Delivered" ? "Доставлено" : order.status === "InDelivery" ? "Кур’єр забрав" : order.readyAt ? "Готове" : order.preparingAt ? "Готується" : "Оплачено — очікує приготування";
            return <details key={order.id} className="overflow-hidden rounded-xl border bg-slate-50">
                <summary className="cursor-pointer px-4 py-4"><span className="break-all font-semibold">Замовлення #{order.id}</span><span className="mt-1 block text-xs text-slate-500">{order.items.length} поз. · {new Date(order.dateCreated).toLocaleString("uk-UA")} · {status}</span></summary>
                <div className="border-t p-4"><p className="text-sm font-medium">{status} · {order.courierAssigned ? "Кур’єра призначено" : "Кур’єра не призначено"}</p>{order.cancellationReason && <p className="mt-2 text-sm text-rose-700">Причина скасування: {order.cancellationReason}</p>}<h3 className="mt-3 text-sm font-semibold">Що потрібно приготувати</h3><div className="mt-2 space-y-2">{order.items.map(item => <div key={item.id} className="flex justify-between gap-4 rounded-xl bg-white p-3 text-sm"><span>{item.name}</span><span className="whitespace-nowrap font-semibold">× {item.quantity}</span></div>)}</div></div>
                {!finished && <div className="flex flex-wrap items-center justify-end gap-2 border-t p-3">
                    {!order.preparingAt && !order.readyAt && <button disabled={pendingId !== null} onClick={() => void run(order.id, "preparing")} className={button}>Почати готувати</button>}
                    {order.preparingAt && !order.readyAt && <button disabled={pendingId !== null} onClick={() => void run(order.id, "ready")} className={button}>Замовлення готове</button>}
                    {order.readyAt && <button disabled={pendingId !== null || !order.courierAssigned} title={!order.courierAssigned ? "Спочатку потрібно призначити кур’єра" : undefined} onClick={() => void run(order.id, "picked-up")} className={button}>Кур’єр забрав</button>}
                    <button disabled={pendingId !== null} onClick={() => {setCancelId(order.id); setReason("");}} className="rounded-full border border-rose-300 px-4 py-2 text-sm text-rose-700 disabled:opacity-60">Скасувати замовлення</button>
                </div>}
                {cancelId === order.id && !finished && <form className="border-t p-4" onSubmit={event => {event.preventDefault(); if (reason.trim()) void run(order.id, "cancel");}}><label className="block text-sm font-medium">Причина скасування<textarea required maxLength={500} value={reason} onChange={event => setReason(event.target.value)} className="mt-2 block w-full rounded-xl border p-3" /></label><div className="mt-3 flex gap-3"><button disabled={!reason.trim() || pendingId !== null} className="rounded-full bg-rose-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">Підтвердити скасування</button><button type="button" onClick={() => setCancelId(null)} className="text-sm">Назад</button></div></form>}
            </details>;
        })}</div>}
    </section>;
}

export function BranchCategoryProductsPage() {
    const {companyId = "", branchId = "", categoryId = ""} = useParams(); const {data: products = []} = useGetBranchMenuProductsQuery({companyId, branchId, categoryId}); const [setProduct] = useSetBranchMenuProductMutation();
    return <main className="mx-auto max-w-6xl p-6 sm:p-8"><Link to={`/companies/${companyId}/branches/${branchId}`}>← Назад до філії</Link><p className="mt-10 text-xs font-bold uppercase tracking-[.2em] text-slate-500">Категорія товарів</p><h1 className="mt-2 text-3xl font-bold">Товари категорії</h1><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <article key={product.id} className={`rounded-2xl border bg-white p-5 ${product.isAvailable ? "" : "opacity-60"}`}><div className="flex justify-between gap-3"><h2 className="font-semibold">{product.name}</h2><b>{product.price.toFixed(2)} грн</b></div><p className="mt-2 text-sm text-slate-500">{product.description}</p><div className="mt-5 flex justify-end"><Toggle checked={product.isAvailable} onChange={() => setProduct({companyId, branchId, productId: product.id, isAvailable: !product.isAvailable})}/></div></article>)}</div></main>;
}
