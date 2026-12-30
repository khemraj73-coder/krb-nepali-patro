/* SPDX-License-Identifier: MIT */
/* Copyright (c) 2026 Khemraj Bhattarai
 * Shared KRB Universal Widget SDK (zero dependencies, ESM).
 * Any KRB app can import this to produce validated `krb.widget.v1` snapshots.
 */

export const KRB_WIDGET_SCHEMA = "krb.widget.v1";

export const WIDGET_SIZES = Object.freeze(["small", "medium", "large"]);
export const WIDGET_THEMES = Object.freeze(["auto", "light", "dark", "transparent"]);
export const WIDGET_KINDS = Object.freeze(["metric", "list", "calendar", "status", "progress"]);

export function createWidgetPayload({
  appId,
  widgetId,
  kind = "metric",
  size = "medium",
  theme = "auto",
  language = "ne",
  numerals = "ne",
  refreshAfterMinutes = 60,
  deepLink = "",
  title = "",
  data = {}
}) {
  if (!appId || !widgetId) throw new Error("appId and widgetId are required for a KRB widget payload.");
  return {
    schema: KRB_WIDGET_SCHEMA,
    appId: String(appId),
    widgetId: String(widgetId),
    kind: WIDGET_KINDS.includes(kind) ? kind : "metric",
    size: WIDGET_SIZES.includes(size) ? size : "medium",
    theme: WIDGET_THEMES.includes(theme) ? theme : "auto",
    language: language === "en" ? "en" : "ne",
    numerals: numerals === "en" ? "en" : "ne",
    updatedAt: new Date().toISOString(),
    refreshAfterMinutes: Math.max(15, Number(refreshAfterMinutes) || 60),
    deepLink: String(deepLink || ""),
    title: String(title || ""),
    data
  };
}

export function validateWidgetPayload(payload) {
  if (!payload || typeof payload !== "object") return false;
  if (payload.schema !== KRB_WIDGET_SCHEMA) return false;
  if (typeof payload.appId !== "string" || !payload.appId) return false;
  if (typeof payload.widgetId !== "string" || !payload.widgetId) return false;
  if (!WIDGET_SIZES.includes(payload.size)) return false;
  if (!WIDGET_KINDS.includes(payload.kind)) return false;
  return payload.data !== null && typeof payload.data === "object";
}

export function createSnapshotBundle(appId, widgets) {
  return {
    schema: KRB_WIDGET_SCHEMA,
    appId: String(appId),
    generatedAt: new Date().toISOString(),
    widgets: (Array.isArray(widgets) ? widgets : []).filter(validateWidgetPayload)
  };
}
