package app.lexis.wear.complication

import android.graphics.drawable.Icon
import androidx.wear.watchface.complications.data.ComplicationData
import androidx.wear.watchface.complications.data.ComplicationType
import androidx.wear.watchface.complications.data.LongTextComplicationData
import androidx.wear.watchface.complications.data.MonochromaticImage
import androidx.wear.watchface.complications.data.NoDataComplicationData
import androidx.wear.watchface.complications.data.PlainComplicationText
import androidx.wear.watchface.complications.data.ShortTextComplicationData
import androidx.wear.watchface.complications.datasource.ComplicationRequest
import androidx.wear.watchface.complications.datasource.SuspendingComplicationDataSourceService
import app.lexis.wear.DigestStore
import app.lexis.wear.R

/** Komplikasyon: günün kelimesi (kısa metin: ilk 7 karakter, uzun metin: kelime + anlam). */
class WordComplicationService : SuspendingComplicationDataSourceService() {

    private fun short(word: String, desc: String): ComplicationData =
        ShortTextComplicationData.Builder(
            text = PlainComplicationText.Builder(word.take(7)).build(),
            contentDescription = PlainComplicationText.Builder(desc).build(),
        )
            .setMonochromaticImage(
                MonochromaticImage.Builder(Icon.createWithResource(this, R.drawable.ic_lexis)).build(),
            )
            .setTapAction(openAppIntent(this))
            .build()

    private fun long(word: String, meaning: String, desc: String): ComplicationData =
        LongTextComplicationData.Builder(
            text = PlainComplicationText.Builder(word).build(),
            contentDescription = PlainComplicationText.Builder(desc).build(),
        )
            .setTitle(PlainComplicationText.Builder(meaning).build())
            .setMonochromaticImage(
                MonochromaticImage.Builder(Icon.createWithResource(this, R.drawable.ic_lexis)).build(),
            )
            .setTapAction(openAppIntent(this))
            .build()

    override suspend fun onComplicationRequest(request: ComplicationRequest): ComplicationData? {
        val digest = DigestStore.load(this) ?: return NoDataComplicationData()
        val today = digest.today
        if (digest.state != "word" || today == null) return NoDataComplicationData()
        val desc = "${digest.ui.title}: ${today.word}"
        return when (request.complicationType) {
            ComplicationType.SHORT_TEXT -> short(today.word, desc)
            ComplicationType.LONG_TEXT -> long(today.word, today.meaning, desc)
            else -> NoDataComplicationData()
        }
    }

    override fun getPreviewData(type: ComplicationType): ComplicationData? =
        when (type) {
            ComplicationType.SHORT_TEXT -> short("Lexis", "Word")
            ComplicationType.LONG_TEXT -> long("Lexis", "Word of the Day", "Word")
            else -> null
        }
}
