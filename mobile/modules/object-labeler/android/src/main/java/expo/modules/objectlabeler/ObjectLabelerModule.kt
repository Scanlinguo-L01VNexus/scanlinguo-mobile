// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
package expo.modules.objectlabeler

import android.content.Context
import android.graphics.BitmapFactory
import android.graphics.Color
import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.label.ImageLabeling
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Native module nhận diện vật thể trên thiết bị bằng Google ML Kit Image Labeling.
 * JS gọi: ObjectLabeler.labelImageAsync(fileUri, minConfidence) -> [{ text, confidence, index }]
 */
class ObjectLabelerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ObjectLabeler")

    // Màn hình Quét gọi ngay sau khi chụp: ảnh đen thì tự chụp lại thay vì gửi đi nhận diện
    AsyncFunction("isTooDarkAsync") { uri: String ->
      val context = appContext.reactContext ?: return@AsyncFunction false
      isTooDark(context, Uri.parse(uri))
    }

    AsyncFunction("labelImageAsync") { uri: String, minConfidence: Double, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject("ERR_NO_CONTEXT", "React context is not available", null)
        return@AsyncFunction
      }
      // Ảnh gần như đen (vd. webcam máy ảo trả khung hình đen, bịt ống kính): ML Kit vẫn đoán bừa (thường là "Sky")
      if (isTooDark(context, Uri.parse(uri))) {
        promise.reject("ERR_TOO_DARK", "Image is too dark to recognize", null)
        return@AsyncFunction
      }
      val image = try {
        InputImage.fromFilePath(context, Uri.parse(uri))
      } catch (e: Exception) {
        promise.reject("ERR_IMAGE", "Cannot read image: ${e.message}", e)
        return@AsyncFunction
      }
      val options = ImageLabelerOptions.Builder()
        .setConfidenceThreshold(minConfidence.toFloat())
        .build()
      val labeler = ImageLabeling.getClient(options)
      labeler.process(image)
        .addOnSuccessListener { labels ->
          val result = labels.map { label ->
            mapOf(
              "text" to label.text,
              "confidence" to label.confidence.toDouble(),
              "index" to label.index
            )
          }
          labeler.close()
          promise.resolve(result)
        }
        .addOnFailureListener { e ->
          labeler.close()
          promise.reject("ERR_LABELING", e.message ?: "Labeling failed", e)
        }
    }
  }

  /** Độ sáng trung bình (0–255) trên ảnh thu nhỏ; < 18 coi là quá tối. Lỗi đọc ảnh thì bỏ qua kiểm tra. */
  private fun isTooDark(context: Context, uri: Uri): Boolean {
    return try {
      val opts = BitmapFactory.Options().apply { inSampleSize = 16 }
      val bitmap = context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, opts) }
        ?: return false
      var sum = 0L
      var count = 0
      val stepX = maxOf(1, bitmap.width / 32)
      val stepY = maxOf(1, bitmap.height / 32)
      var y = 0
      while (y < bitmap.height) {
        var x = 0
        while (x < bitmap.width) {
          val c = bitmap.getPixel(x, y)
          sum += (299 * Color.red(c) + 587 * Color.green(c) + 114 * Color.blue(c)) / 1000
          count++
          x += stepX
        }
        y += stepY
      }
      bitmap.recycle()
      count > 0 && sum / count < 18
    } catch (e: Exception) {
      false
    }
  }
}
