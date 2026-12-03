package example.lens

import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.HtmlReportWriter
import app.cash.paparazzi.Paparazzi
import com.android.resources.Density
import com.android.resources.NightMode
import com.android.resources.ScreenOrientation
import java.io.File
import org.junit.Rule
import org.junit.Test

// Use Paparazzi's JVM image writer, rather than importing AWT into Android's
// Kotlin compilation classpath. All output is isolated per Lens invocation.
class RNViewsPreviewTest {
    private val destination = File(requireNotNull(System.getenv("FLUTTER_LENS_PNG")) { "Run via Lens CLI" })
    private val report = File(destination.parentFile, "report")
    private val width = System.getenv("FLUTTER_LENS_WIDTH")?.toInt() ?: 390
    private val height = System.getenv("FLUTTER_LENS_HEIGHT")?.toInt() ?: 844
    private val scale = System.getenv("FLUTTER_LENS_PIXEL_RATIO")?.toInt() ?: 1
    private val dark = System.getenv("FLUTTER_LENS_THEME") == "dark"
    init {
        check(!System.getProperty("paparazzi.test.record", "false").toBoolean()) { "Lens must not record golden baselines" }
        check(!System.getProperty("paparazzi.test.verify", "false").toBoolean()) { "Lens requires normal unit test mode" }
        check(!report.exists() && !destination.exists()) { "Expected a fresh output directory" }
    }
    @get:Rule val paparazzi = Paparazzi(
        deviceConfig = DeviceConfig(
            screenWidth = width * scale,
            screenHeight = height * scale,
            xdpi = 160 * scale,
            ydpi = 160 * scale,
            density = when (scale) { 1 -> Density.MEDIUM; 2 -> Density.XHIGH; 3 -> Density.XXHIGH; else -> error("Invalid scale") },
            orientation = if (width > height) ScreenOrientation.LANDSCAPE else ScreenOrientation.PORTRAIT,
            nightMode = if (dark) NightMode.NIGHT else NightMode.NOTNIGHT,
            softButtons = false
        ),
        showSystemUi = false,
        useDeviceResolution = true,
        snapshotHandler = HtmlReportWriter(
            runName = "lens-preview",
            rootDirectory = report,
            snapshotRootDirectory = File(destination.parentFile, "unused-goldens")
        )
    )
    @Test fun screenshot() {
        val input = File(requireNotNull(System.getenv("LENS_RN_TREE")))
        val view = RNViewPainter(paparazzi.context).root(org.json.JSONObject(input.readText()))
        paparazzi.snapshot(view)
        val images = File(report, "images").listFiles()
            ?.filter { it.isFile && it.extension == "png" && !it.name.endsWith(".temp.png") }
            .orEmpty()
        check(images.size == 1) { "Expected exactly one fresh PNG, got ${images.size}" }
        images.single().copyTo(destination, overwrite = false)
    }
}
