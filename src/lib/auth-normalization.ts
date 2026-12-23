export type PermissionMap = Record<string, Record<string, boolean>>;

/**
 * Normalizes backend permissions from either:
 * - compact mode: `{ [module]: string[] }` (when `permissionsFormat === "compact"` or array values)
 * - full mode: `{ [module]: Record<string, boolean> }`
 *
 * Missing or malformed permission data returns `undefined` (never grants unrestricted access).
 */
export function normalizePermissions(
  rawPermissions: unknown,
  permissionsFormat?: string,
): PermissionMap | undefined {
  if (!rawPermissions || typeof rawPermissions !== "object" || Array.isArray(rawPermissions)) {
    return undefined;
  }

  const result: PermissionMap = {};
  const entries = Object.entries(rawPermissions as Record<string, unknown>);

  for (const [mod, actions] of entries) {
    if (!mod) continue;

    if (permissionsFormat === "compact" || Array.isArray(actions)) {
      if (!Array.isArray(actions)) continue;
      const actionMap: Record<string, boolean> = {};
      for (const act of actions) {
        if (typeof act === "string" && act.trim()) {
          actionMap[act] = true;
        }
      }
      result[mod] = actionMap;
    } else if (actions && typeof actions === "object") {
      const actionMap: Record<string, boolean> = {};
      for (const [act, allowed] of Object.entries(actions as Record<string, unknown>)) {
        if (typeof allowed === "boolean") {
          actionMap[act] = allowed;
        }
      }
      result[mod] = actionMap;
    }
  }

  return result;
}

/**
 * Normalizes an auth user object from `/auth/login`, `/auth/me`, `/auth/refresh-token`,
 * or `/auth/switch-context` (supporting both default and `?responseMode=compact`).
 */
export function normalizeAuthUser<T extends Record<string, any>>(rawUser: T | null | undefined): T | null {
  if (!rawUser || typeof rawUser !== "object") return null;

  const normalizedPermissions = normalizePermissions(
    rawUser.permissions,
    rawUser.permissionsFormat,
  );

  const normalized: Record<string, any> = {
    ...rawUser,
    name: rawUser.name || rawUser.fullName || "User",
  };

  if (normalizedPermissions !== undefined) {
    normalized.permissions = normalizedPermissions;
  } else {
    delete normalized.permissions;
  }

  // Remove compact-only wire hint from stored user object once normalized
  if ("permissionsFormat" in normalized) {
    delete normalized.permissionsFormat;
  }

  return normalized as T;
}
