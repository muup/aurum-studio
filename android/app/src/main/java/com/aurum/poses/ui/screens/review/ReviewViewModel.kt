package com.aurum.poses.ui.screens.review

import android.app.Application
import android.content.Context
import android.content.Intent
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.aurum.poses.R
import com.aurum.poses.camera.MediaStoreHelper
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

class ReviewViewModel(application: Application) : AndroidViewModel(application) {
    private val _isSaved = MutableStateFlow(false)
    val isSaved: StateFlow<Boolean> = _isSaved.asStateFlow()

    private val _statusMessage = MutableStateFlow<String?>(null)
    val statusMessage: StateFlow<String?> = _statusMessage.asStateFlow()

    fun saveToGallery(imagePath: String, context: Context) {
        viewModelScope.launch {
            val file = File(imagePath)
            if (!file.exists()) {
                _statusMessage.value = context.getString(R.string.photo_save_error)
                return@launch
            }

            val savedUri = withContext(Dispatchers.IO) {
                MediaStoreHelper.saveImageToGallery(context, file)
            }

            if (savedUri != null) {
                _isSaved.value = true
                _statusMessage.value = context.getString(R.string.photo_saved_success)
            } else {
                _statusMessage.value = context.getString(R.string.photo_save_error)
            }
        }
    }

    fun sharePhoto(imagePath: String, context: Context) {
        val file = File(imagePath)
        if (!file.exists()) return

        val uri = MediaStoreHelper.getFileProviderUri(context, file)

        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = "image/jpeg"
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }

        val chooser = Intent.createChooser(shareIntent, context.getString(R.string.share_chooser_title)).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(chooser)
    }

    fun clearStatusMessage() {
        _statusMessage.value = null
    }
}
