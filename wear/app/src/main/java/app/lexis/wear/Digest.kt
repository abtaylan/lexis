package app.lexis.wear

import android.content.Context
import org.json.JSONObject

/** Telefondan gelen arayüz metinleri (telefondaki Lexis diline göre). */
data class UiStrings(
    val title: String = "Word of the Day",
    val quiz: String = "Quick Quiz",
    val open: String = "Open Lexis on your phone to get today's word",
    val soon: String = "Coming soon",
    val notEnough: String = "Need a few more words for a quiz",
    val again: String = "Again",
    val score: String = "Score",
    val streakText: String = "",
)

data class WordItem(val word: String, val meaning: String)

data class Today(
    val word: String,
    val meaning: String,
    val example: String,
    val level: String,
)

data class Digest(
    val locale: String,
    val rtl: Boolean,
    /** "word" | "soon" | "open" */
    val state: String,
    val streak: Int,
    val today: Today?,
    val history: List<WordItem>,
    val ui: UiStrings,
)

/**
 * Telefondan gelen son özet saatte saklanır; saat telefondan uzakken de
 * son kelime (ve son 7 günün kelimeleri) bu kayıttan gösterilir.
 */
object DigestStore {
    private const val PREFS = "lexis_digest"
    private const val KEY = "json"

    fun saveRaw(ctx: Context, json: String) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, json).apply()
    }

    fun load(ctx: Context): Digest? {
        val raw = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)
            ?: return null
        return try {
            parse(raw)
        } catch (_: Exception) {
            null
        }
    }

    private fun parse(raw: String): Digest {
        val o = JSONObject(raw)
        val ui = o.optJSONObject("ui")
        val defaults = UiStrings()
        val uiStrings = UiStrings(
            title = ui?.optString("title").nonBlankOr(defaults.title),
            quiz = ui?.optString("quiz").nonBlankOr(defaults.quiz),
            open = ui?.optString("open").nonBlankOr(defaults.open),
            soon = ui?.optString("soon").nonBlankOr(defaults.soon),
            notEnough = ui?.optString("notEnough").nonBlankOr(defaults.notEnough),
            again = ui?.optString("again").nonBlankOr(defaults.again),
            score = ui?.optString("score").nonBlankOr(defaults.score),
            streakText = ui?.optString("streakText") ?: "",
        )
        val t = o.optJSONObject("today")
        val today = if (t == null) null else Today(
            word = t.optString("word"),
            meaning = t.optString("meaning"),
            example = t.optString("example"),
            level = t.optString("level"),
        )
        val hist = ArrayList<WordItem>()
        val arr = o.optJSONArray("history")
        if (arr != null) {
            for (i in 0 until arr.length()) {
                val h = arr.optJSONObject(i) ?: continue
                hist.add(WordItem(h.optString("word"), h.optString("meaning")))
            }
        }
        return Digest(
            locale = o.optString("locale", "tr"),
            rtl = o.optBoolean("rtl", false),
            state = o.optString("state", "open"),
            streak = o.optInt("streak", 0),
            today = today,
            history = hist,
            ui = uiStrings,
        )
    }

    private fun String?.nonBlankOr(fallback: String): String =
        if (this.isNullOrBlank()) fallback else this
}
