package expo.modules.lexisauto

import android.content.Context
import org.json.JSONObject
import java.util.Locale

data class AutoSong(
    val id: String,
    val title: String,
    val lang: String,
    val level: String,
    val url: String,
    val durationSec: Int,
)

/**
 * JS tarafının gönderdiği katalog (Müzikle Öğren şarkıları + arayüz metinleri).
 * Token yerel tarafa verilmez: JS, giriş yapmış kullanıcının şarkı listesini
 * (herkese açık audio_url'lerle) buraya yazar; araç servisi yalnızca bunu okur.
 */
object AutoCatalog {
    private const val PREFS = "lexis_auto"
    private const val KEY = "catalog"

    class Data(
        val uiLocale: String,
        val root: String,
        val soon: String,
        val songs: List<AutoSong>,
    )

    fun save(ctx: Context, json: String) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, json).apply()
    }

    fun load(ctx: Context): Data {
        val raw = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)
        if (raw == null) return Data("en", "Lexis", "Coming soon", emptyList())
        return try {
            val o = JSONObject(raw)
            val ui = o.optJSONObject("ui")
            val songs = ArrayList<AutoSong>()
            val arr = o.optJSONArray("songs")
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    val s = arr.optJSONObject(i) ?: continue
                    val url = s.optString("url")
                    if (url.isBlank()) continue
                    songs.add(
                        AutoSong(
                            id = s.optString("id"),
                            title = s.optString("title"),
                            lang = s.optString("lang"),
                            level = s.optString("level"),
                            url = url,
                            durationSec = s.optInt("dur", 0),
                        ),
                    )
                }
            }
            Data(
                uiLocale = ui?.optString("locale").orEmpty().ifBlank { "en" },
                root = ui?.optString("root").orEmpty().ifBlank { "Lexis" },
                soon = ui?.optString("soon").orEmpty().ifBlank { "Coming soon" },
                songs = songs,
            )
        } catch (_: Exception) {
            Data("en", "Lexis", "Coming soon", emptyList())
        }
    }

    /** Dil adını arayüz dilinde yazar (ör. "en" + "tr" -> "İngilizce"). */
    fun languageName(lang: String, uiLocale: String): String {
        val name = Locale(lang).getDisplayLanguage(Locale(uiLocale))
        if (name.isBlank()) return lang.uppercase()
        return name.replaceFirstChar { it.titlecase(Locale(uiLocale)) }
    }
}
