package example.lens

import android.content.Context
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.util.Base64
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.ScrollView
import android.widget.TextView
import com.google.android.flexbox.*
import org.json.JSONObject

/** Original limited Android view painter for captured RN host trees. Not Fabric. */
class RNViewPainter(private val context: Context) {
    private fun dp(v: Double) = (v * context.resources.displayMetrics.density + 0.5).toInt()
    private fun dim(s: JSONObject, key: String, fallback: Int): Int {
        if (!s.has(key) || s.isNull(key) || s.optString(key) == "auto") return fallback
        val n = s.optDouble(key, Double.NaN)
        require(n.isFinite() && n >= 0 && n <= 10000) { "Unsupported dimension $key" }
        return dp(n)
    }
    private fun edge(s: JSONObject, key: String, direction: String): Int {
        val axis = if (direction == "Top" || direction == "Bottom") "Vertical" else "Horizontal"
        return dim(s, key + direction, dim(s, key + axis, dim(s, key, 0)))
    }
    private fun color(s: JSONObject, key: String, fallback: Int): Int {
        if (!s.has(key) || s.isNull(key)) return fallback
        return Color.parseColor(s.getString(key))
    }
    private fun align(value: String): Int = when(value) {
        "flex-start" -> AlignItems.FLEX_START
        "flex-end" -> AlignItems.FLEX_END
        "center" -> AlignItems.CENTER
        "stretch" -> AlignItems.STRETCH
        "baseline" -> AlignItems.BASELINE
        else -> error("Unsupported alignItems: $value")
    }
    private fun params(s: JSONObject): FlexboxLayout.LayoutParams {
        val p = FlexboxLayout.LayoutParams(dim(s,"width",ViewGroup.LayoutParams.WRAP_CONTENT),dim(s,"height",ViewGroup.LayoutParams.WRAP_CONTENT))
        val flex = s.optDouble("flex",0.0)
        p.flexGrow = s.optDouble("flexGrow",if (flex > 0) flex else 0.0).toFloat()
        p.flexShrink = s.optDouble("flexShrink",if (flex != 0.0) 1.0 else 0.0).toFloat()
        if (flex > 0) p.flexBasisPercent = 0f
        p.minWidth = dim(s,"minWidth",0); p.minHeight = dim(s,"minHeight",0)
        p.maxWidth = dim(s,"maxWidth",Int.MAX_VALUE); p.maxHeight = dim(s,"maxHeight",Int.MAX_VALUE)
        if (s.has("alignSelf")) p.alignSelf = when(val value=s.getString("alignSelf")) {
            "auto" -> AlignSelf.AUTO
            "flex-start" -> AlignSelf.FLEX_START
            "flex-end" -> AlignSelf.FLEX_END
            "center" -> AlignSelf.CENTER
            "stretch" -> AlignSelf.STRETCH
            "baseline" -> AlignSelf.BASELINE
            else -> error("Unsupported alignSelf: $value")
        }
        p.setMargins(edge(s,"margin","Left"),edge(s,"margin","Top"),edge(s,"margin","Right"),edge(s,"margin","Bottom"))
        return p
    }
    private fun decorate(v: View,s: JSONObject) {
        v.setPadding(edge(s,"padding","Left"),edge(s,"padding","Top"),edge(s,"padding","Right"),edge(s,"padding","Bottom"))
        v.alpha=s.optDouble("opacity",1.0).toFloat()
        if (s.has("backgroundColor")||s.has("borderWidth")||s.has("borderRadius")) {
            v.background=GradientDrawable().apply {
                setColor(color(s,"backgroundColor",Color.TRANSPARENT))
                cornerRadius=dim(s,"borderRadius",0).toFloat()
                val border=dim(s,"borderWidth",0)
                if(border>0)setStroke(border,color(s,"borderColor",Color.BLACK))
            }
        }
    }
    private fun flex(s: JSONObject): FlexboxLayout = FlexboxLayout(context).apply {
        flexDirection=when(val value=s.optString("flexDirection","column")) {
            "row" -> FlexDirection.ROW
            "column" -> FlexDirection.COLUMN
            "row-reverse" -> FlexDirection.ROW_REVERSE
            "column-reverse" -> FlexDirection.COLUMN_REVERSE
            else -> error("Unsupported flexDirection: $value")
        }
        flexWrap=when(val value=s.optString("flexWrap","nowrap")) {
            "nowrap" -> FlexWrap.NOWRAP
            "wrap" -> FlexWrap.WRAP
            "wrap-reverse" -> FlexWrap.WRAP_REVERSE
            else -> error("Unsupported flexWrap: $value")
        }
        alignItems=align(s.optString("alignItems","stretch"))
        justifyContent=when(val value=s.optString("justifyContent","flex-start")) {
            "flex-start" -> JustifyContent.FLEX_START
            "flex-end" -> JustifyContent.FLEX_END
            "center" -> JustifyContent.CENTER
            "space-between" -> JustifyContent.SPACE_BETWEEN
            "space-around" -> JustifyContent.SPACE_AROUND
            "space-evenly" -> JustifyContent.SPACE_EVENLY
            else -> error("Unsupported justifyContent: $value")
        }
    }
    private fun build(n: JSONObject): View {
        val s=n.getJSONObject("style"); val kids=n.getJSONArray("children")
        val v: View=when(n.getString("type")) {
            "View" -> flex(s).apply {
                for(i in 0 until kids.length()) {
                    val child=kids.getJSONObject(i);addView(build(child),params(child.getJSONObject("style")))
                }
            }
            "Text" -> TextView(context).apply {
                text=(0 until kids.length()).joinToString("") { kids.getString(it) }
                setTextSize(TypedValue.COMPLEX_UNIT_SP,s.optDouble("fontSize",14.0).toFloat())
                setTextColor(color(s,"color",Color.BLACK))
                val weight=s.optString("fontWeight","normal")
                typeface=Typeface.create(Typeface.DEFAULT,if(weight=="bold"||(weight.toIntOrNull()?:400)>=600)Typeface.BOLD else Typeface.NORMAL)
                gravity=when(val value=s.optString("textAlign","left")){
                    "left","auto"->Gravity.LEFT
                    "right"->Gravity.RIGHT
                    "center"->Gravity.CENTER_HORIZONTAL
                    else->error("Unsupported textAlign: $value")
                }
            }
            "Image" -> ImageView(context).apply {
                val bytes=Base64.decode(n.getString("image"),Base64.DEFAULT)
                val bitmap=BitmapFactory.decodeByteArray(bytes,0,bytes.size)?:error("Unable to decode preview PNG (${bytes.size} bytes)")
                setImageBitmap(bitmap);scaleType=ImageView.ScaleType.FIT_CENTER
            }
            "ScrollView" -> ScrollView(context).apply {
                isFillViewport=false
                val content=flex(JSONObject())
                for(i in 0 until kids.length()){
                    val child=kids.getJSONObject(i);content.addView(build(child),params(child.getJSONObject("style")))
                }
                addView(content,ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.WRAP_CONTENT))
            }
            else->error("Unsupported native view: "+n.getString("type"))
        }
        decorate(v,s);return v
    }
    fun root(n: JSONObject): View=FrameLayout(context).apply {
        addView(build(n),FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT))
    }
}
