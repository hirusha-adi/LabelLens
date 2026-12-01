package com.hirusha.labellens.data

import android.content.Context
import android.graphics.Bitmap
import com.googlecode.tesseract.android.TessBaseAPI
import java.io.File
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

object LabelRecognizer {
    private const val MODEL = "tessdata/eng.traineddata"
    private val worker = Dispatchers.Default.limitedParallelism(1)
    private var installedModel: File? = null

    /** Tesseract opens a file by path. Copy the packaged model once per process so an
     * app update always uses its own model. All access runs on the serial OCR worker. */
    private fun dataDirectory(context: Context): File {
        val root = File(context.noBackupFilesDir, "ocr")
        val model = File(root, MODEL)
        if (installedModel != model) {
            model.parentFile!!.mkdirs()
            context.assets.open(MODEL).use { input ->
                model.outputStream().use { output -> input.copyTo(output) }
            }
            installedModel = model
        }
        return root
    }

    suspend fun read(context: Context, bitmap: Bitmap): String = withContext(worker) {
        val directory = dataDirectory(context)
        val engine = TessBaseAPI()
        try {
            check(engine.init(directory.absolutePath, "eng", TessBaseAPI.OEM_LSTM_ONLY)) {
                "Couldn't initialize the packaged English recognition model"
            }
            engine.setPageSegMode(TessBaseAPI.PageSegMode.PSM_SINGLE_BLOCK)
            // Leptonica's Android bitmap reader accepts 8-bit RGBA only.
            val image = if (bitmap.config == Bitmap.Config.ARGB_8888) bitmap else bitmap.copy(Bitmap.Config.ARGB_8888, false)
            try {
                engine.setImage(image)
            } finally {
                if (image !== bitmap) image.recycle()
            }
            engine.getUTF8Text().orEmpty().replace(Regex("\\s+"), " ").trim()
        } finally {
            engine.recycle()
        }
    }
}
