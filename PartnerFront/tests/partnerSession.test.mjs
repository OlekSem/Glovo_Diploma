import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import ts from "typescript";

const source = (await readFile(new URL("../src/services/partnerSession.ts", import.meta.url), "utf8"))
    .replace('import APP_ENV from "../../env";', 'const APP_ENV = {API_URL: "http://api.test"};');
const javascript = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText;
let instance = 0;
const newSession = () => import(`data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}#${instance++}`);
const setLocks = (locks) => Object.defineProperty(globalThis, "navigator", {value: {locks}, configurable: true});
const response = (status) => ({ok: status >= 200 && status < 300, status});

test("оновлення сесії та узгодження одночасних запитів", async (t) => {
    await t.test("чинна сесія не викликає refresh", async () => {
        setLocks(undefined);
        let calls = 0;
        globalThis.fetch = async () => { calls++; return response(200); };
        await (await newSession()).ensurePartnerSession();
        assert.equal(calls, 1);
    });
    await t.test("одночасні запити в одній вкладці спільно оновлюють токен", async () => {
        setLocks(undefined);
        const calls = [];
        globalThis.fetch = async (url) => { calls.push(url); await Promise.resolve(); return response(url.endsWith("/me") ? 401 : 200); };
        const session = await newSession();
        await Promise.all([session.ensurePartnerSession(), session.ensurePartnerSession(), session.ensurePartnerSession()]);
        assert.equal(calls.filter((url) => url.endsWith("/refresh")).length, 1);
        assert.equal(calls.filter((url) => url.endsWith("/me")).length, 1);
    });
    await t.test("вкладки під блокуванням повторно перевіряють сесію перед refresh", async () => {
        let queue = Promise.resolve();
        setLocks({request: (_name, callback) => { const next = queue.then(callback); queue = next.catch(() => {}); return next; }});
        let valid = false;
        let refreshes = 0;
        globalThis.fetch = async (url) => {
            if (url.endsWith("/me")) return response(valid ? 200 : 401);
            refreshes++; valid = true; return response(200);
        };
        const [first, second] = await Promise.all([newSession(), newSession()]);
        await Promise.all([first.ensurePartnerSession(), second.ensurePartnerSession()]);
        assert.equal(refreshes, 1);
    });
    await t.test("недійсний refresh повідомляє про завершення сесії", async () => {
        setLocks(undefined);
        globalThis.fetch = async () => response(401);
        const session = await newSession();
        await assert.rejects(session.ensurePartnerSession(), session.PartnerSessionExpiredError);
    });
    await t.test("після тимчасової мережевої помилки можна спробувати знову", async () => {
        setLocks(undefined);
        let calls = 0;
        globalThis.fetch = async () => { if (++calls === 1) throw new TypeError("offline"); return response(200); };
        const session = await newSession();
        await assert.rejects(session.ensurePartnerSession());
        await session.ensurePartnerSession();
        assert.equal(calls, 2);
    });
});
