package example.lens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable fun Savings(dark: Boolean) {
    val ink = if (dark) Color.White else Color(0xff172f30)
    val background = if (dark) Color(0xff172f30) else Color(0xfff3f6f7)
    Column(Modifier.fillMaxSize().background(background).padding(24.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
        BasicText("Overview", style = TextStyle(color = ink, fontSize = 30.sp, fontWeight = FontWeight.Bold))
        Column(Modifier.fillMaxWidth().background(Color(0xff176064), RoundedCornerShape(24.dp)).padding(24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            BasicText("Total savings", style = TextStyle(color = Color.White, fontSize = 15.sp))
            BasicText("\$2,450.00", style = TextStyle(color = Color.White, fontSize = 32.sp, fontWeight = FontWeight.Bold))
        }
        BasicText("Recent activity", style = TextStyle(color = ink, fontSize = 20.sp, fontWeight = FontWeight.Bold))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            BasicText("Weekly savings", style = TextStyle(color = ink, fontSize = 16.sp))
            BasicText("+\$100", style = TextStyle(color = ink, fontSize = 16.sp))
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            BasicText("Deposit", style = TextStyle(color = ink, fontSize = 16.sp))
            BasicText("+\$250", style = TextStyle(color = ink, fontSize = 16.sp))
        }
    }
}
