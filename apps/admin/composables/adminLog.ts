/**
 * 开发环境默认输出；生产环境可在控制台执行：
 *   localStorage.setItem('admin_debug', '1')
 * 然后刷新页面即可打开日志。清除：localStorage.removeItem('admin_debug')
 */
export function isAdminDebugEnabled(): boolean {
  if (!import.meta.client) return false;
  if (import.meta.dev) return true;
  try {
    return globalThis.localStorage?.getItem("admin_debug") === "1";
  } catch {
    return false;
  }
}

export function adminLog(scope: string, message: string, payload?: Record<string, unknown>): void {
  if (!import.meta.client || !isAdminDebugEnabled()) return;
  const tag = `[博客后台 · ${scope}]`;
  if (payload !== undefined) {
    console.log(tag, message, payload);
  } else {
    console.log(tag, message);
  }
}

export function adminLogError(scope: string, message: string, err: unknown): void {
  if (!import.meta.client || !isAdminDebugEnabled()) return;
  console.error(`[博客后台 · ${scope}]`, message, err);
}
