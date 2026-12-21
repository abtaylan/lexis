package app.lexis.wear

import android.content.Context
import com.google.android.gms.wearable.Wearable
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/**
 * Mini quiz sonuçlarını telefona gönderir. Telefon yakında değilse sonuç
 * kuyrukta bekler ve bir sonraki fırsatta (uygulama açılışı, yeni özet
 * gelişi) yeniden denenir. Telefon aynı id'yi bir kez işler.
 */
object PendingResults {
    private const val PREFS = "lexis_pending"
    private const val KEY = "queue"
    const val PATH = "/lexis/quiz-result"

    fun submit(ctx: Context, total: Int, correct: Int, durationSecs: Int) {
        val item = JSONObject()
            .put("id", UUID.randomUUID().toString())
            .put("total", total)
            .put("correct", correct)
            .put("durationSecs", durationSecs)
            .put("ts", System.currentTimeMillis())
        add(ctx, item)
        flush(ctx)
    }

    fun flush(ctx: Context) {
        val items = read(ctx)
        if (items.isEmpty()) return
        val app = ctx.applicationContext
        Wearable.getNodeClient(app).connectedNodes.addOnSuccessListener { nodes ->
            if (nodes.isEmpty()) return@addOnSuccessListener
            for (item in items) {
                val id = item.optString("id")
                val bytes = item.toString().toByteArray(Charsets.UTF_8)
                for (node in nodes) {
                    Wearable.getMessageClient(app).sendMessage(node.id, PATH, bytes)
                        .addOnSuccessListener { remove(app, id) }
                }
            }
        }
    }

    @Synchronized
    private fun add(ctx: Context, item: JSONObject) {
        val arr = JSONArray(prefs(ctx).getString(KEY, "[]"))
        arr.put(item)
        prefs(ctx).edit().putString(KEY, arr.toString()).apply()
    }

    @Synchronized
    private fun remove(ctx: Context, id: String) {
        val arr = JSONArray(prefs(ctx).getString(KEY, "[]"))
        val out = JSONArray()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            if (o.optString("id") != id) out.put(o)
        }
        prefs(ctx).edit().putString(KEY, out.toString()).apply()
    }

    @Synchronized
    private fun read(ctx: Context): List<JSONObject> {
        val arr = JSONArray(prefs(ctx).getString(KEY, "[]"))
        val out = ArrayList<JSONObject>()
        for (i in 0 until arr.length()) arr.optJSONObject(i)?.let { out.add(it) }
        return out
    }

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
}
