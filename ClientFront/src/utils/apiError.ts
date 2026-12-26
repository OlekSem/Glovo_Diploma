export const MULTIPLE_BRANCHES_ERROR_MESSAGE =
  "Одне замовлення можна оформити лише з одного закладу (філії). Оберіть товари з одного закладу.";

function extractRawErrorText(err: unknown): string | null {
  if (!err || typeof err !== "object") return null;

  const errorObj = err as { data?: unknown; error?: unknown; message?: unknown };
  if (typeof errorObj.data === "string" && errorObj.data.trim()) {
    return errorObj.data.trim();
  }
  if (typeof errorObj.error === "string" && errorObj.error.trim()) {
    return errorObj.error.trim();
  }
  if (typeof errorObj.message === "string" && errorObj.message.trim()) {
    return errorObj.message.trim();
  }
  return null;
}

export function getApiErrorCode(err: unknown): string | null {
  const data = (err as { data?: unknown })?.data;
  if (data && typeof data === "object" && "code" in data) {
    const code = (data as { code?: unknown }).code;
    if (typeof code === "string" && code.trim()) {
      return code.trim();
    }
  }
  return null;
}

export function isMultipleBranchesError(err: unknown): boolean {
  if (getApiErrorCode(err) === "MULTIPLE_BRANCHES") {
    return true;
  }

  const data = (err as { data?: unknown })?.data;
  if (data && typeof data === "object" && "message" in data) {
    const msg = String((data as { message: unknown }).message).toLowerCase();
    if (
      msg.includes("only one branch is allowed") ||
      msg.includes("одного закладу") ||
      msg.includes("однієї філії")
    ) {
      return true;
    }
  }

  const raw = extractRawErrorText(err)?.toLowerCase() ?? "";
  return raw.includes("only one branch is allowed");
}

export function getApiErrorMessage(err: unknown): string {
  if (isMultipleBranchesError(err)) {
    return MULTIPLE_BRANCHES_ERROR_MESSAGE;
  }

  const data = (err as { data?: unknown })?.data;

  // Identity errors (e.g. password rules): [{ code, description }, ...]
  if (Array.isArray(data)) {
    return (
      data
        .map((e) => e?.description)
        .filter(Boolean)
        .join("\n") || "Щось пішло не так. Спробуйте ще раз."
    );
  }

  // Controller errors: { message: "..." }
  if (data && typeof data === "object" && "message" in data) {
    return String((data as { message: unknown }).message);
  }

  // ASP.NET Core ValidationProblemDetails: { title, errors: { field: [...] } }
  if (data && typeof data === "object" && "errors" in data) {
    const errors = (data as { errors?: Record<string, unknown> }).errors;
    if (errors && typeof errors === "object") {
      const messages = Object.values(errors)
        .flatMap((val) => (Array.isArray(val) ? val : [val]))
        .map((val) => (typeof val === "string" ? val : ""))
        .filter(Boolean);
      if (messages.length > 0) {
        return messages.join("\n");
      }
    }
  }

  if (data && typeof data === "object" && "title" in data) {
    return String((data as { title: unknown }).title);
  }

  const raw = extractRawErrorText(err);
  if (raw) {
    const normalized = raw.toLowerCase();
    if (normalized.includes("no cart items found") || normalized.includes("no cart items selected")) {
      return "Оберіть хоча б один товар із кошика для оформлення замовлення.";
    }
    if (normalized.includes("cart not found")) {
      return "Кошик не знайдено. Спробуйте оновити сторінку.";
    }
    // Avoid exposing raw C# stack traces to end users
    if (!raw.includes("System.") && raw.length <= 240) {
      return raw;
    }
  }

  const status = (err as { status?: unknown })?.status;
  if (status === 404) {
    return "Запитуваний ресурс або ендпоїнт не знайдено на сервері (404). Перевірте, чи оновлено бекенд.";
  }
  if (status === 403) {
    return "Недостатньо прав для виконання цієї дії (403).";
  }
  if (status === 401) {
    return "Сесія завершилась. Увійдіть в акаунт ще раз.";
  }
  if (status === 400) {
    return "Некоректний запит (400). Перевірте вибрані дані та спробуйте ще раз.";
  }
  if (status === 500) {
    return "Помилка сервера під час обробки запиту. Спробуйте ще раз.";
  }

  // No response body (offline, server down, timeout)
  return "Помилка мережі. Перевірте підключення та спробуйте ще раз.";
}