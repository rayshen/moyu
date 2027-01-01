package cn.moyu.drawboard;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.webkit.*;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.IOException;

public final class MainActivity extends Activity {
    private WebView board;
    private static final String LOCAL = "https://appassets.androidplatform.net/";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        board = new WebView(this);
        board.setBackgroundColor(0xfface9ea);
        board.setOverScrollMode(View.OVER_SCROLL_NEVER);
        getWindow().setStatusBarColor(0xfface9ea);
        getWindow().setNavigationBarColor(0xffefb174);
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        android.widget.FrameLayout root = new android.widget.FrameLayout(this);
        root.setBackgroundColor(0xfface9ea);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                            insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        board.getSettings().setJavaScriptEnabled(true);
        board.getSettings().setDomStorageEnabled(true);
        board.getSettings().setAllowFileAccess(false);
        board.getSettings().setAllowContentAccess(false);
        board.getSettings().setBlockNetworkLoads(true);
        board.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith("data:") || url.startsWith("blob:")) return null;
                if (url.startsWith(LOCAL)) {
                    String path = url.substring(LOCAL.length());
                    if (path.matches("[a-z]+\\.(js|html|css|png|webp)")) {
                        String type = path.endsWith(".js") ? "application/javascript" :
                            path.endsWith(".css") ? "text/css" :
                            path.endsWith(".png") ? "image/png" : path.endsWith(".webp") ? "image/webp" : "text/html";
                        try {
                            InputStream data = getAssets().open(path);
                            return new WebResourceResponse(type, "UTF-8", data);
                        } catch (IOException ignored) { }
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        board.addJavascriptInterface(new Album(), "MoyuAndroid");
        root.addView(board);
        setContentView(root);
        board.loadUrl(LOCAL+"index.html");
    }

    private final class Album {
        @JavascriptInterface public void save(String png, boolean pictures) {
            int result = 0;
            if (png != null && png.length() < 16000000 && png.startsWith("iVBORw0KGgo")) {
                ContentResolver resolver = getContentResolver();
                Uri uri = null;
                try {
                    ContentValues row = new ContentValues();
                    row.put(MediaStore.MediaColumns.DISPLAY_NAME, "墨羽画板-"+System.currentTimeMillis()+".png");
                    row.put(MediaStore.MediaColumns.MIME_TYPE,"image/png");
                    row.put(MediaStore.MediaColumns.RELATIVE_PATH,
                        pictures ? Environment.DIRECTORY_PICTURES+"/墨羽画板" : Environment.DIRECTORY_DOWNLOADS);
                    row.put(MediaStore.MediaColumns.IS_PENDING, 1);
                    uri = resolver.insert(pictures ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI :
                                          MediaStore.Downloads.EXTERNAL_CONTENT_URI, row);
                    if (uri == null) throw new IOException();
                    try (OutputStream out = resolver.openOutputStream(uri)) {
                        out.write(Base64.decode(png,Base64.DEFAULT));
                    }
                    row.clear();
                    row.put(MediaStore.MediaColumns.IS_PENDING,0);
                    if (resolver.update(uri,row,null,null) < 1) throw new IOException();
                    result = pictures ? 1 : 2;
                } catch (Exception e) {
                    if (uri != null) {
                        try { resolver.delete(uri,null,null); } catch (RuntimeException ignored) { }
                    }
                }
            }
            final int code = result;
            board.post(() -> board.evaluateJavascript("window.saveResult("+code+")", null));
        }
    }

    @Override public void onBackPressed() {
        board.evaluateJavascript("window.backAction && window.backAction()", result -> {
            if (!"true".equals(result)) moveTaskToBack(true);
        });
    }
    @Override protected void onDestroy() {
        board.destroy();
        super.onDestroy();
    }
}
