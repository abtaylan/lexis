package expo.modules.lexiswear

import android.content.Context
import com.google.android.gms.wearable.MessageEvent
import com.google.android.gms.wearable.WearableListenerService
import org.json.JSONArray
import org.json.JSONObject

/**
 * Saatten gelen "/lexis/quiz-result" mesajlarını SharedPreferences kuyruğuna yazar.
 * JS tarafı (src/widgets/wearSync.ts) uygulama açıldığında kuyruğu boşaltıp
 * backend'e gönderir. Aynı sonuç (id) iki kez kuyruğa alınmaz.
 */
class QuizResultListenerService : WearableListenerService() {
  override fun onMessageReceived(event: MessageEvent) {
    if (event.path != PATH) return
    try {
      val json = JSONObject(String(event.data, Charsets.UTF_8))
      val id = json.optString("id")
      if (id.isEmpty()) return
      enqueue(applicationContext, id, json)
    } catch (_: Exception) {
      // bozuk mesaj: yok say
    }
  }

  companion object {
    const val PATH = "/lexis/quiz-result"
    private const val PREFS = "lexis_wear"
    private const val KEY_QUEUE = "quiz_queue"
    private const val KEY_SEEN = "quiz_seen"
    private const val MAX_SEEN = 100

    @Synchronized
    fun enqueue(ctx: Context, id: String, json: JSONObject) {
      val prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      val seen = JSONArray(prefs.getString(KEY_SEEN, "[]"))
      for (i in 0 until seen.length()) if (seen.optString(i) == id) return
      seen.put(id)
      val trimmed = JSONArray()
      val start = maxOf(0, seen.length() - MAX_SEEN)
      for (i in start until seen.length()) trimmed.put(seen.get(i))
      val queue = JSONArray(prefs.getString(KEY_QUEUE, "[]"))
      queue.put(json)
      prefs.edit()
        .putString(KEY_SEEN, trimmed.toString())
        .putString(KEY_QUEUE, queue.toString())
        .apply()
    }

    @Synchronized
    fun drain(ctx: Context): List<String> {
      val prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      val queue = JSONArray(prefs.getString(KEY_QUEUE, "[]"))
      val out = ArrayList<String>()
      for (i in 0 until queue.length()) out.add(queue.get(i).toString())
      prefs.edit().putString(KEY_QUEUE, "[]").apply()
      return out
    }
  }
}
