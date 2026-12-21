package app.lexis.wear.complication

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import app.lexis.wear.MainActivity

internal fun openAppIntent(ctx: Context): PendingIntent =
    PendingIntent.getActivity(
        ctx,
        0,
        Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )
