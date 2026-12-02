package example.lens

import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import app.cash.paparazzi.Snapshot
import app.cash.paparazzi.SnapshotHandler
import com.android.resources.Density
import com.android.resources.NightMode
import com.android.resources.ScreenOrientation
import java.awt.image.BufferedImage
import java.io.File
import javax.imageio.ImageIO
import org.junit.Rule
import org.junit.Test

// A dedicated preview test, not a golden baseline update.
class LensPreviewTest {
    private val width = System.getenv("FLUTTER_LENS_WIDTH")?.toInt() ?: 390
    private val height = System.getenv("FLUTTER_LENS_HEIGHT")?.toInt() ?: 844
    private val scale = System.getenv("FLUTTER_LENS_PIXEL_RATIO")?.toInt() ?: 1
    private val dark = System.getenv("FLUTTER_LENS_THEME") == "dark"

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
        snapshotHandler = object : SnapshotHandler {
            override fun newFrameHandler(snapshot: Snapshot, frameCount: Int, fps: Int): SnapshotHandler.FrameHandler {
                require(frameCount == 1) { "Preview must render exactly one frame" }
                return object : SnapshotHandler.FrameHandler {
                    override fun handle(image: BufferedImage) {
                        val destination = File(requireNotNull(System.getenv("FLUTTER_LENS_PNG")) { "Run via Lens CLI" })
                        check(ImageIO.write(image, "png", destination)) { "PNG encoding failed" }
                    }
                    override fun close() = Unit
                }
            }
            override fun close() = Unit
        }
    )
    @Test fun screenshot() { paparazzi.snapshot { Savings(dark) } }
}
