package com.eshettahel.stormisland3d;

import android.app.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;

public final class GameActivity extends Activity {
    private static final String ORIGIN = "https://storm-island-battle-3d.springypuffin4.chatgpt.site";
    private static final Set<String> FILES = new HashSet<>(Arrays.asList(
        "index.html","style.css","main.mjs","engine.mjs","render.mjs",
        "geometry.mjs","connection.mjs","tap.mjs"));
    private WebView game;
    private Button status;
    private FrameLayout root;
    private final Runnable timeout = () -> failed();

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xff0b182c);
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,w) -> {
                android.graphics.Insets i = w.getInsets(WindowInsets.Type.displayCutout()
                    | WindowInsets.Type.mandatorySystemGestures() | WindowInsets.Type.captionBar());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return w;
            });
        } else {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::back);
        status = new Button(this);
        status.setOnClickListener(v -> load());
        root.addView(status,new FrameLayout.LayoutParams(-2,-2,Gravity.CENTER));
        load();
    }

    private void load() {
        status.setEnabled(false);
        status.setText("טוען את האי…");
        status.setVisibility(View.VISIBLE);
        if (game == null) {
            game = new WebView(this);
            root.addView(game,0,new FrameLayout.LayoutParams(-1,-1));
            game.setBackgroundColor(0xff0b182c);
            game.setKeepScreenOn(true);
            WebSettings s = game.getSettings();
            s.setAllowFileAccess(false);
            s.setAllowContentAccess(false);
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            s.setDomStorageEnabled(true);
            s.setJavaScriptEnabled(true);
            game.setWebViewClient(new LocalClient());
        }
        status.removeCallbacks(timeout);
        status.postDelayed(timeout,15000);
        game.loadUrl(ORIGIN+"/");
    }

    private void failed() {
        status.removeCallbacks(timeout);
        status.setText("הטעינה נכשלה · בדקו ש־Android System WebView מעודכן ולחצו לניסיון נוסף");
        status.setEnabled(true);
        status.setVisibility(View.VISIBLE);
    }

    private final class LocalClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String url = r.getUrl().toString();
            if (!r.isForMainFrame() && url.equals(ORIGIN+"/api/duel") && r.getMethod().equals("POST"))
                return null;
            if (url.startsWith(ORIGIN+"/") && r.getMethod().equals("GET")) {
                String name = r.getUrl().getEncodedPath().substring(1);
                if (name.isEmpty()) name = "index.html";
                if (FILES.contains(name)) try {
                    InputStream data = getAssets().open(name);
                    if (name.equals("main.mjs"))
                        data = new SequenceInputStream(data,getAssets().open("hooks.js"));
                    String type = name.endsWith(".html") ? "text/html" :
                        name.endsWith(".css") ? "text/css" : "text/javascript";
                    Map<String,String> headers = new HashMap<>();
                    headers.put("Cache-Control","no-store");
                    headers.put("Content-Security-Policy","default-src 'none'; script-src 'self'; "
                        + "style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src "
                        + ORIGIN + "/api/duel; base-uri 'none'; form-action 'none'");
                    return new WebResourceResponse(type,"UTF-8",200,"OK",headers,data);
                } catch (IOException ignored) { }
            }
            return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,
                new ByteArrayInputStream(new byte[0]));
        }
        @Override public void onPageFinished(WebView v,String url) {
            v.evaluateJavascript("window.stormReady === true",ready -> {
                if (game != v) return;
                status.removeCallbacks(timeout);
                if ("true".equals(ready)) status.setVisibility(View.GONE);
                else failed();
            });
        }
        @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail detail) {
            root.removeView(v);
            v.destroy();
            game = null;
            failed();
            return true;
        }
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (!focus) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onBackPressed() { back(); }
    private void back() {
        if (game == null) { finish(); return; }
        game.evaluateJavascript("window.stormBack && stormBack()",handled -> {
            if (!"true".equals(handled) && !isFinishing() && !isDestroyed())
                new AlertDialog.Builder(this).setMessage("לסגור את אי הסערה? הקרב הנוכחי יסתיים במכשיר.")
                    .setNegativeButton("ביטול",null).setPositiveButton("יציאה",(d,i)->finish()).show();
        });
    }
    @Override protected void onPause() {
        if (game != null) {
            game.evaluateJavascript("window.stormSleep && stormSleep()",null);
            game.onPause();
            game.pauseTimers();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (game != null) { game.resumeTimers(); game.onResume(); }
    }
    @Override protected void onDestroy() {
        status.removeCallbacks(timeout);
        if (game != null) { root.removeView(game); game.destroy(); game = null; }
        super.onDestroy();
    }
}
