package app.lexis.wear

import android.content.ComponentName
import androidx.wear.tiles.TileService
import androidx.wear.watchface.complications.datasource.ComplicationDataSourceUpdateRequester
import app.lexis.wear.complication.StreakComplicationService
import app.lexis.wear.complication.WordComplicationService
import app.lexis.wear.tile.WordTileService
import com.google.android.gms.wearable.DataEvent
import com.google.android.gms.wearable.DataEventBuffer
import com.google.android.gms.wearable.DataMapItem
import com.google.android.gms.wearable.WearableListenerService

/** Telefondan "/lexis/digest" geldiğinde saklar, Tile ve komplikasyonları yeniler. */
class DigestListenerService : WearableListenerService() {
    override fun onDataChanged(events: DataEventBuffer) {
        for (event in events) {
            if (event.type != DataEvent.TYPE_CHANGED) continue
            if (event.dataItem.uri.path != "/lexis/digest") continue
            val json = DataMapItem.fromDataItem(event.dataItem).dataMap.getString("json") ?: continue
            DigestStore.saveRaw(applicationContext, json)
        }
        refreshSurfaces(applicationContext)
        PendingResults.flush(applicationContext)
    }

    companion object {
        fun refreshSurfaces(ctx: android.content.Context) {
            try {
                TileService.getUpdater(ctx).requestUpdate(WordTileService::class.java)
            } catch (_: Exception) {
            }
            for (cls in listOf(StreakComplicationService::class.java, WordComplicationService::class.java)) {
                try {
                    ComplicationDataSourceUpdateRequester
                        .create(ctx, ComponentName(ctx, cls))
                        .requestUpdateAll()
                } catch (_: Exception) {
                }
            }
        }
    }
}
