package com.example.ui.screens.hybrid

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.example.data.hybrid.NoorNativeBridge

object HybridHostPolicy {
    const val OFFICIAL_WEB_APP_URL = "https://mukz3467.github.io/Noor-e-hidayat-9/#/app"
    private const val TRUSTED_HOST = "mukz3467.github.io"
    private const val TRUSTED_PATH_PREFIX = "/Noor-e-hidayat-9"

    fun isTrustedAppUri(uri: Uri?): Boolean {
        if (uri == null) return false
        val scheme = uri.scheme?.lowercase() ?: return false
        val host = uri.host?.lowercase() ?: return false
        val path = uri.path ?: ""
        return scheme == "https" &&
            host == TRUSTED_HOST &&
            (path == TRUSTED_PATH_PREFIX || path.startsWith("$TRUSTED_PATH_PREFIX/"))
    }
}

/**
 * Hardened Hybrid Cloud WebView shell for Noor-e-Hidayat.
 *
 * - Loads ONLY the official HTTPS GitHub Pages origin (mukz3467.github.io/Noor-e-hidayat-9).
 * - Disables file:// and content:// access inside WebView.
 * - Routes external HTTPS links safely to the system browser.
 * - Preserves one-tap fallback to the existing native Compose offline screens when offline or unreachable.
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun HybridWebViewScreen(
    onOpenNativeOfflineFallback: () -> Unit,
    bridgeFactory: (WebView) -> NoorNativeBridge,
) {
    val context = LocalContext.current
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    var hasLoadError by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var customFullscreenView by remember { mutableStateOf<View?>(null) }
    var customFullscreenCallback by remember { mutableStateOf<WebChromeClient.CustomViewCallback?>(null) }

    BackHandler(enabled = customFullscreenView != null || webViewRef?.canGoBack() == true) {
        when {
            customFullscreenView != null -> {
                customFullscreenCallback?.onCustomViewHidden()
                customFullscreenView = null
                customFullscreenCallback = null
            }
            webViewRef?.canGoBack() == true -> webViewRef?.goBack()
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            webViewRef?.apply {
                stopLoading()
                removeJavascriptInterface("NoorNativeBridge")
                destroy()
            }
            webViewRef = null
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF041510))
    ) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { ctx ->
                WebView(ctx).apply {
                    layoutParams = ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                    setBackgroundColor(android.graphics.Color.parseColor("#041510"))

                    settings.apply {
                        javaScriptEnabled = true
                        domStorageEnabled = true
                        databaseEnabled = true
                        cacheMode = WebSettings.LOAD_DEFAULT
                        mediaPlaybackRequiresUserGesture = false
                        // Security hardening: block local file/content URI access and mixed content
                        allowFileAccess = false
                        allowContentAccess = false
                        @Suppress("DEPRECATION")
                        allowFileAccessFromFileURLs = false
                        @Suppress("DEPRECATION")
                        allowUniversalAccessFromFileURLs = false
                        mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                        setSupportMultipleWindows(false)
                    }

                    val bridge = bridgeFactory(this)
                    addJavascriptInterface(bridge, "NoorNativeBridge")

                    webViewClient = object : WebViewClient() {
                        override fun shouldOverrideUrlLoading(
                            view: WebView?,
                            request: WebResourceRequest?
                        ): Boolean {
                            val targetUri = request?.url ?: return true
                            if (HybridHostPolicy.isTrustedAppUri(targetUri)) {
                                return false
                            }
                            if (targetUri.scheme.equals("https", ignoreCase = true)) {
                                runCatching {
                                    context.startActivity(Intent(Intent.ACTION_VIEW, targetUri))
                                }
                            }
                            return true
                        }

                        override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                            isLoading = true
                            hasLoadError = false
                            errorMessage = null
                        }

                        override fun onPageFinished(view: WebView?, url: String?) {
                            isLoading = false
                        }

                        override fun onReceivedError(
                            view: WebView?,
                            request: WebResourceRequest?,
                            error: WebResourceError?
                        ) {
                            if (request?.isForMainFrame == true) {
                                isLoading = false
                                hasLoadError = true
                                errorMessage = error?.description?.toString()
                                    ?: "Unable to reach Noor-e-Hidayat Cloud Web App."
                            }
                        }
                    }

                    webChromeClient = object : WebChromeClient() {
                        override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                            customFullscreenView = view
                            customFullscreenCallback = callback
                        }

                        override fun onHideCustomView() {
                            customFullscreenView = null
                            customFullscreenCallback?.onCustomViewHidden()
                            customFullscreenCallback = null
                        }
                    }

                    webViewRef = this
                    loadUrl(HybridHostPolicy.OFFICIAL_WEB_APP_URL)
                }
            }
        )

        if (isLoading && !hasLoadError) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color(0xFF041510)),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    CircularProgressIndicator(color = Color(0xFFD4AF37))
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "Noor-e-Hidayat",
                        color = Color(0xFFF4F1E8),
                        fontSize = 20.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Loading your Islamic companion...",
                        color = Color(0xFFB7C6BD),
                        fontSize = 13.sp
                    )
                }
            }
        }

        if (hasLoadError) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color(0xFF041510))
                    .padding(28.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Text(
                        text = "Offline or Connection Interrupted",
                        color = Color(0xFFE6CB7A),
                        fontSize = 20.sp,
                        fontWeight = FontWeight.SemiBold,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = errorMessage
                            ?: "Retry connecting to the cloud web app or continue with built-in offline screens.",
                        color = Color(0xFFB7C6BD),
                        fontSize = 14.sp,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(22.dp))
                    Button(
                        onClick = {
                            hasLoadError = false
                            isLoading = true
                            webViewRef?.loadUrl(HybridHostPolicy.OFFICIAL_WEB_APP_URL)
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFD4AF37),
                            contentColor = Color(0xFF041510)
                        )
                    ) {
                        Text("Retry Connection", fontWeight = FontWeight.SemiBold)
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    OutlinedButton(onClick = onOpenNativeOfflineFallback) {
                        Text("Open Offline Native App", color = Color(0xFFF4F1E8))
                    }
                }
            }
        }

        customFullscreenView?.let { fsView ->
            AndroidView(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black),
                factory = { ctx ->
                    FrameLayout(ctx).apply {
                        addView(
                            fsView,
                            FrameLayout.LayoutParams(
                                FrameLayout.LayoutParams.MATCH_PARENT,
                                FrameLayout.LayoutParams.MATCH_PARENT
                            )
                        )
                    }
                }
            )
        }
    }
}
