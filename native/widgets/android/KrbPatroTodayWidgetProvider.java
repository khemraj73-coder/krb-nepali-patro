// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
// Android Home Screen Widget provider consuming `krb.widget.v1` snapshot JSON
// written to SharedPreferences ("krb_widget_prefs" / key "snapshot_json") by Capacitor bridge.
package com.khemraj.krbnepalipatro.widgets;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

public class KrbPatroTodayWidgetProvider extends AppWidgetProvider {
    public static final String PREFS_NAME = "krb_widget_prefs";
    public static final String KEY_SNAPSHOT = "snapshot_json";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(KEY_SNAPSHOT, null);

        String bsDate = "KRB Nepali Patro";
        String subLine = "Tap to open calendar";
        String tithiLine = "";
        String deepLink = "krbpatro://today";

        if (raw != null && !raw.isEmpty()) {
            try {
                JSONObject bundle = new JSONObject(raw);
                JSONArray widgets = bundle.optJSONArray("widgets");
                if (widgets != null) {
                    for (int i = 0; i < widgets.length(); i++) {
                        JSONObject w = widgets.getJSONObject(i);
                        if ("patro.today".equals(w.optString("widgetId"))) {
                            JSONObject data = w.optJSONObject("data");
                            if (data != null) {
                                bsDate = data.optString("bsDate", bsDate);
                                subLine = data.optString("adDate", subLine);
                                tithiLine = data.optString("tithi", "");
                            }
                            deepLink = w.optString("deepLink", deepLink);
                            break;
                        }
                    }
                }
            } catch (Exception ignored) {
                // Keep safe fallback text if snapshot is malformed
            }
        }

        for (int widgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(),
                    context.getResources().getIdentifier("widget_patro_today", "layout", context.getPackageName()));
            int idBs = context.getResources().getIdentifier("widget_bs_date", "id", context.getPackageName());
            int idAd = context.getResources().getIdentifier("widget_ad_date", "id", context.getPackageName());
            int idTithi = context.getResources().getIdentifier("widget_tithi", "id", context.getPackageName());
            if (idBs != 0) views.setTextViewText(idBs, bsDate);
            if (idAd != 0) views.setTextViewText(idAd, subLine);
            if (idTithi != 0) views.setTextViewText(idTithi, tithiLine);

            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(deepLink));
            intent.setPackage(context.getPackageName());
            PendingIntent pending = PendingIntent.getActivity(
                    context, widgetId, intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            int rootId = context.getResources().getIdentifier("widget_root", "id", context.getPackageName());
            if (rootId != 0) views.setOnClickPendingIntent(rootId, pending);

            manager.updateAppWidget(widgetId, views);
        }
    }
}
