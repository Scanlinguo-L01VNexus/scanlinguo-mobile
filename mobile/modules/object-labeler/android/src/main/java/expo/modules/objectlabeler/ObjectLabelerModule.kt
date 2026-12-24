// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
package expo.modules.objectlabeler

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

    AsyncFunction("labelImageAsync") { uri: String, minConfidence: Double, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject("ERR_NO_CONTEXT", "React context is not available", null)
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
}
