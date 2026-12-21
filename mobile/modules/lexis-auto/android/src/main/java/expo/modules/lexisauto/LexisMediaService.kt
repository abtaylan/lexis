package expo.modules.lexisauto

import android.os.Bundle
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.LibraryResult
import androidx.media3.session.MediaLibraryService
import androidx.media3.session.MediaLibraryService.LibraryParams
import androidx.media3.session.MediaLibraryService.MediaLibrarySession
import androidx.media3.session.MediaSession
import com.google.common.collect.ImmutableList
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture

/**
 * Android Auto (ve telefondaki medya denetimleri) için Lexis medya servisi.
 * Yalnızca dinleme: Müzikle Öğren şarkıları, dile göre klasörlenmiş.
 *   kök -> [dil klasörü] -> şarkılar
 */
class LexisMediaService : MediaLibraryService() {
    private var session: MediaLibrarySession? = null

    override fun onCreate() {
        super.onCreate()
        val player = ExoPlayer.Builder(this)
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
                    .setUsage(C.USAGE_MEDIA)
                    .build(),
                true,
            )
            .setHandleAudioBecomingNoisy(true)
            .build()
        session = MediaLibrarySession.Builder(this, player, LibraryCallback()).build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaLibrarySession? = session

    override fun onDestroy() {
        session?.run {
            player.release()
            release()
        }
        session = null
        super.onDestroy()
    }

    private fun folder(id: String, title: String): MediaItem =
        MediaItem.Builder()
            .setMediaId(id)
            .setMediaMetadata(
                MediaMetadata.Builder()
                    .setTitle(title)
                    .setIsBrowsable(true)
                    .setIsPlayable(false)
                    .setMediaType(MediaMetadata.MEDIA_TYPE_FOLDER_MIXED)
                    .build(),
            )
            .build()

    private fun songItem(song: AutoSong, uiLocale: String): MediaItem =
        MediaItem.Builder()
            .setMediaId("song:${song.id}")
            .setUri(song.url)
            .setMediaMetadata(
                MediaMetadata.Builder()
                    .setTitle(song.title)
                    .setArtist("${AutoCatalog.languageName(song.lang, uiLocale)} · ${song.level}")
                    .setIsBrowsable(false)
                    .setIsPlayable(true)
                    .setMediaType(MediaMetadata.MEDIA_TYPE_MUSIC)
                    .build(),
            )
            .build()

    private inner class LibraryCallback : MediaLibrarySession.Callback {

        override fun onGetLibraryRoot(
            session: MediaLibrarySession,
            browser: MediaSession.ControllerInfo,
            params: LibraryParams?,
        ): ListenableFuture<LibraryResult<MediaItem>> {
            val data = AutoCatalog.load(applicationContext)
            return Futures.immediateFuture(LibraryResult.ofItem(folder(ROOT, data.root), params))
        }

        override fun onGetChildren(
            session: MediaLibrarySession,
            browser: MediaSession.ControllerInfo,
            parentId: String,
            page: Int,
            pageSize: Int,
            params: LibraryParams?,
        ): ListenableFuture<LibraryResult<ImmutableList<MediaItem>>> {
            val data = AutoCatalog.load(applicationContext)
            val items: List<MediaItem> = when {
                parentId == ROOT && data.songs.isEmpty() ->
                    listOf(folder(SOON, data.soon)) // henüz şarkı yoksa "Yakında"
                parentId == ROOT ->
                    data.songs.map { it.lang }.distinct().sorted()
                        .map { lang -> folder("lang:$lang", AutoCatalog.languageName(lang, data.uiLocale)) }
                parentId.startsWith("lang:") -> {
                    val lang = parentId.removePrefix("lang:")
                    data.songs.filter { it.lang == lang }
                        .sortedWith(compareBy({ it.level }, { it.title }))
                        .map { songItem(it, data.uiLocale) }
                }
                else -> emptyList()
            }
            val from = (page * pageSize).coerceAtMost(items.size)
            val to = (from + pageSize).coerceAtMost(items.size)
            return Futures.immediateFuture(
                LibraryResult.ofItemList(ImmutableList.copyOf(items.subList(from, to)), params),
            )
        }

        override fun onGetItem(
            session: MediaLibrarySession,
            browser: MediaSession.ControllerInfo,
            mediaId: String,
        ): ListenableFuture<LibraryResult<MediaItem>> {
            val data = AutoCatalog.load(applicationContext)
            val item = when {
                mediaId == ROOT -> folder(ROOT, data.root)
                mediaId == SOON -> folder(SOON, data.soon)
                mediaId.startsWith("lang:") ->
                    folder(mediaId, AutoCatalog.languageName(mediaId.removePrefix("lang:"), data.uiLocale))
                mediaId.startsWith("song:") ->
                    data.songs.firstOrNull { "song:${it.id}" == mediaId }?.let { songItem(it, data.uiLocale) }
                else -> null
            }
            return Futures.immediateFuture(
                if (item != null) LibraryResult.ofItem(item, null)
                else LibraryResult.ofError(LibraryResult.RESULT_ERROR_BAD_VALUE),
            )
        }

        // Araç ekranı yalnızca mediaId gönderir; çalınacak URL'yi katalogdan tamamlarız.
        override fun onAddMediaItems(
            mediaSession: MediaSession,
            controller: MediaSession.ControllerInfo,
            mediaItems: MutableList<MediaItem>,
        ): ListenableFuture<MutableList<MediaItem>> {
            val data = AutoCatalog.load(applicationContext)
            val resolved = mediaItems.mapNotNull { requested ->
                data.songs.firstOrNull { "song:${it.id}" == requested.mediaId }
                    ?.let { songItem(it, data.uiLocale) }
            }.toMutableList()
            return Futures.immediateFuture(resolved)
        }
    }

    companion object {
        private const val ROOT = "root"
        private const val SOON = "soon"
    }
}
