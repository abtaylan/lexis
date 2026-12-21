package app.lexis.wear.complication

import android.graphics.drawable.Icon
import androidx.wear.watchface.complications.data.ComplicationData
import androidx.wear.watchface.complications.data.ComplicationType
import androidx.wear.watchface.complications.data.MonochromaticImage
import androidx.wear.watchface.complications.data.NoDataComplicationData
import androidx.wear.watchface.complications.data.PlainComplicationText
import androidx.wear.watchface.complications.data.ShortTextComplicationData
import androidx.wear.watchface.complications.datasource.ComplicationRequest
import androidx.wear.watchface.complications.datasource.SuspendingComplicationDataSourceService
import app.lexis.wear.DigestStore
import app.lexis.wear.R

/** Komplikasyon: seri (streak) sayısı. */
class StreakComplicationService : SuspendingComplicationDataSourceService() {

    private fun build(streak: Int, description: String): ComplicationData =
        ShortTextComplicationData.Builder(
            text = PlainComplicationText.Builder(streak.toString()).build(),
            contentDescription = PlainComplicationText.Builder(description).build(),
        )
            .setTitle(PlainComplicationText.Builder("\uD83D\uDD25").build())
            .setMonochromaticImage(
                MonochromaticImage.Builder(Icon.createWithResource(this, R.drawable.ic_lexis)).build(),
            )
            .setTapAction(openAppIntent(this))
            .build()

    override suspend fun onComplicationRequest(request: ComplicationRequest): ComplicationData? {
        if (request.complicationType != ComplicationType.SHORT_TEXT) return NoDataComplicationData()
        val digest = DigestStore.load(this) ?: return NoDataComplicationData()
        if (digest.state != "word") return NoDataComplicationData()
        return build(digest.streak, digest.ui.streakText.ifBlank { "Streak" })
    }

    override fun getPreviewData(type: ComplicationType): ComplicationData? =
        if (type == ComplicationType.SHORT_TEXT) build(7, "Streak") else null
}
