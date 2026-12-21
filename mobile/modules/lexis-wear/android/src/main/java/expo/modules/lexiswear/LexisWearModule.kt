package expo.modules.lexiswear

import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Telefon tarafı Wear OS köprüsü.
 *  - sendDigest(json): günün kelimesi/seri/son 7 gün özetini saate gönderir
 *    (Data Layer DataItem "/lexis/digest"; saat kapalıyken de saklanır).
 *  - drainQuizResults(): saatte çözülen mini quiz sonuçlarını (JSON string
 *    listesi) döndürüp kuyruğu temizler.
 */
class LexisWearModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LexisWear")

    AsyncFunction("sendDigest") { json: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.resolve(false)
        return@AsyncFunction
      }
      try {
        val req = PutDataMapRequest.create("/lexis/digest").apply {
          dataMap.putString("json", json)
          // her çağrıda değişsin ki aynı içerik de saate iletilsin
          dataMap.putLong("ts", System.currentTimeMillis())
        }.asPutDataRequest().setUrgent()
        Wearable.getDataClient(ctx).putDataItem(req)
          .addOnSuccessListener { promise.resolve(true) }
          .addOnFailureListener { promise.resolve(false) }
      } catch (_: Exception) {
        promise.resolve(false)
      }
    }

    AsyncFunction("drainQuizResults") {
      val ctx = appContext.reactContext ?: return@AsyncFunction emptyList<String>()
      QuizResultListenerService.drain(ctx)
    }
  }
}
