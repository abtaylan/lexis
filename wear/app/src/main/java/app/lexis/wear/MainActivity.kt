package app.lexis.wear

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.wear.compose.foundation.lazy.ScalingLazyColumn
import androidx.wear.compose.foundation.lazy.rememberScalingLazyListState
import androidx.wear.compose.material.Chip
import androidx.wear.compose.material.ChipDefaults
import androidx.wear.compose.material.Colors
import androidx.wear.compose.material.MaterialTheme
import androidx.wear.compose.material.Scaffold
import androidx.wear.compose.material.Text
import androidx.wear.compose.material.TimeText
import kotlinx.coroutines.delay

private val Navy = Color(0xFF071D45)
private val Blue = Color(0xFF378ADD)
private val Soft = Color(0xFFCFE0F5)
private val Muted = Color(0xFF8FA9CF)
private val Good = Color(0xFF1E7B4A)
private val Bad = Color(0xFF9B2C2C)

private val LexisColors = Colors(
    primary = Blue,
    onPrimary = Color.White,
    background = Color.Black,
    onBackground = Color.White,
    surface = Navy,
    onSurface = Color.White,
)

class MainActivity : ComponentActivity() {
    private var digest by mutableStateOf<Digest?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        digest = DigestStore.load(this)
        setContent { LexisWearApp(digest) }
    }

    override fun onResume() {
        super.onResume()
        digest = DigestStore.load(this)
        PendingResults.flush(this)
    }
}

private enum class Screen { WORD, QUIZ }

@Composable
fun LexisWearApp(digest: Digest?) {
    val ui = digest?.ui ?: UiStrings()
    val dir = if (digest?.rtl == true) LayoutDirection.Rtl else LayoutDirection.Ltr
    var screen by remember { mutableStateOf(Screen.WORD) }

    CompositionLocalProvider(LocalLayoutDirection provides dir) {
        MaterialTheme(colors = LexisColors) {
            Scaffold(timeText = { TimeText() }) {
                when (screen) {
                    Screen.WORD -> WordScreen(digest, ui, onQuiz = { screen = Screen.QUIZ })
                    Screen.QUIZ -> QuizScreen(digest, ui, onExit = { screen = Screen.WORD })
                }
            }
        }
    }
}

@Composable
private fun WordScreen(digest: Digest?, ui: UiStrings, onQuiz: () -> Unit) {
    val listState = rememberScalingLazyListState()
    val today = digest?.today
    val quizReady = quizPool(digest).size >= 2

    ScalingLazyColumn(
        modifier = Modifier.fillMaxSize(),
        state = listState,
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        item {
            Text(
                text = ui.title,
                color = Muted,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
        if (digest != null && digest.state == "word" && today != null) {
            item {
                Text(
                    text = today.word,
                    color = Color.White,
                    fontSize = 26.sp,
                    fontWeight = FontWeight.ExtraBold,
                    textAlign = TextAlign.Center,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp),
                )
            }
            if (today.meaning.isNotBlank()) {
                item {
                    Text(
                        text = today.meaning,
                        color = Soft,
                        fontSize = 14.sp,
                        textAlign = TextAlign.Center,
                        maxLines = 4,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp),
                    )
                }
            }
            if (today.example.isNotBlank()) {
                item {
                    Text(
                        text = today.example,
                        color = Muted,
                        fontSize = 12.sp,
                        fontStyle = FontStyle.Italic,
                        textAlign = TextAlign.Center,
                        maxLines = 3,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp),
                    )
                }
            }
            item {
                Text(
                    text = "\uD83D\uDD25 ${digest.streak}  ${ui.streakText}".trim(),
                    color = Soft,
                    fontSize = 12.sp,
                    textAlign = TextAlign.Center,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            item {
                if (quizReady) {
                    Chip(
                        onClick = onQuiz,
                        label = { Text(ui.quiz, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                        colors = ChipDefaults.primaryChipColors(),
                        modifier = Modifier.fillMaxWidth(),
                    )
                } else {
                    Text(
                        text = ui.notEnough,
                        color = Muted,
                        fontSize = 11.sp,
                        textAlign = TextAlign.Center,
                        maxLines = 3,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        } else {
            item {
                Text(
                    text = if (digest?.state == "soon") ui.soon else ui.open,
                    color = Soft,
                    fontSize = 14.sp,
                    textAlign = TextAlign.Center,
                    maxLines = 5,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp),
                )
            }
        }
    }
}

// ---------------------------------------------------------------- Mini quiz

private data class Question(val word: String, val options: List<String>, val correctIndex: Int)

private fun quizPool(digest: Digest?): List<WordItem> =
    (digest?.history ?: emptyList())
        .filter { it.word.isNotBlank() && it.meaning.isNotBlank() }
        .distinctBy { it.word }

/** Son 7 günün kelimelerinden en çok 5 soru üretir (doğru anlam + 3 yanlış şık). */
private fun buildQuiz(digest: Digest?): List<Question> {
    val pool = quizPool(digest)
    if (pool.size < 2) return emptyList()
    return pool.shuffled().take(5).mapNotNull { w ->
        val wrong = pool
            .filter { it.word != w.word && it.meaning != w.meaning }
            .map { it.meaning }
            .distinct()
            .shuffled()
            .take(3)
        if (wrong.isEmpty()) {
            null
        } else {
            val options = (wrong + w.meaning).shuffled()
            Question(w.word, options, options.indexOf(w.meaning))
        }
    }
}

@Composable
private fun QuizScreen(digest: Digest?, ui: UiStrings, onExit: () -> Unit) {
    val ctx = LocalContext.current
    var round by remember { mutableIntStateOf(0) }
    val questions = remember(round) { buildQuiz(digest) }
    val startedAt = remember(round) { System.currentTimeMillis() }
    var index by remember(round) { mutableIntStateOf(0) }
    var correct by remember(round) { mutableIntStateOf(0) }
    var selected by remember(round) { mutableStateOf<Int?>(null) }
    var sent by remember(round) { mutableStateOf(false) }
    val listState = rememberScalingLazyListState()

    if (questions.isEmpty()) {
        LaunchedEffect(Unit) { onExit() }
        return
    }

    val finished = index >= questions.size

    LaunchedEffect(selected) {
        if (selected != null) {
            delay(700)
            selected = null
            index += 1
        }
    }

    LaunchedEffect(finished) {
        if (finished && !sent) {
            sent = true
            val secs = ((System.currentTimeMillis() - startedAt) / 1000).toInt()
            PendingResults.submit(ctx, questions.size, correct, secs)
        }
    }

    ScalingLazyColumn(
        modifier = Modifier.fillMaxSize(),
        state = listState,
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        if (finished) {
            item {
                Text(
                    text = ui.score,
                    color = Muted,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                )
            }
            item {
                Text(
                    text = "$correct / ${questions.size}",
                    color = Color.White,
                    fontSize = 30.sp,
                    fontWeight = FontWeight.ExtraBold,
                    textAlign = TextAlign.Center,
                )
            }
            item {
                Chip(
                    onClick = { round += 1 },
                    label = { Text(ui.again, maxLines = 1) },
                    colors = ChipDefaults.primaryChipColors(),
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            item {
                Chip(
                    onClick = onExit,
                    label = { Text(ui.title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    colors = ChipDefaults.secondaryChipColors(),
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        } else {
            val q = questions[index]
            item {
                Text(
                    text = "${index + 1}/${questions.size}",
                    color = Muted,
                    fontSize = 11.sp,
                    textAlign = TextAlign.Center,
                )
            }
            item {
                Text(
                    text = q.word,
                    color = Color.White,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.ExtraBold,
                    textAlign = TextAlign.Center,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp),
                )
            }
            for ((i, option) in q.options.withIndex()) {
                item {
                    val sel = selected
                    val bg = when {
                        sel == null -> Navy
                        i == q.correctIndex -> Good
                        i == sel -> Bad
                        else -> Navy
                    }
                    Chip(
                        onClick = {
                            if (selected == null) {
                                selected = i
                                if (i == q.correctIndex) correct += 1
                            }
                        },
                        label = { Text(option, maxLines = 2, overflow = TextOverflow.Ellipsis, fontSize = 13.sp) },
                        colors = ChipDefaults.chipColors(backgroundColor = bg),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }
        }
    }
}
