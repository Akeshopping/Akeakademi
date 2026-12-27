package com.akeakademi.ake_akademi;

import android.app.Activity;
import android.app.Instrumentation;
import android.app.UiAutomation;
import android.content.Context;
import android.os.ParcelFileDescriptor;
import android.util.Log;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import androidx.test.platform.app.InstrumentationRegistry;
import androidx.test.runner.lifecycle.ActivityLifecycleMonitorRegistry;
import androidx.test.runner.lifecycle.Stage;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

/**
 * Dart testinin istediği GERÇEK cihaz hareketlerini yapar. İstek günlükten okunur (AKE_ISTE|no|komut), yanıt uygulamanın önbellek klasörüne yazılır.
 * Yapılamayan hareket "YAPILMADI ..." döner; hiçbir durumda yapılmış gibi yanıt verilmez. Cihaz ayarları iş bitince eski hâline getirilir (testler finally ile ister).
 */
final class CihazSurucusu {
  private static final String PAKET = "com.akeakademi.ake_akademi", ETIKET = "AKE_SURUCU", RESIM = "/sdcard/Download/ake";
  private static boolean basladi;
  private static volatile long sonSatir = System.currentTimeMillis();

  static synchronized void baslat() {
    if (basladi) return;
    basladi = true;
    Thread t = new Thread(CihazSurucusu::dinle, "ake-cihaz-surucusu");
    t.setDaemon(true);
    t.start();
    Thread n = new Thread(CihazSurucusu::nobet, "ake-nobetci");
    n.setDaemon(true);
    n.start();
  }

  /** Test 8 dakika hiç satır yazmazsa koşu bitirilir (kalan maddeler KOSMADI sayılır): takılan test, cihazı süre sınırına kadar boşuna tutmasın. */
  private static void nobet() {
    try {
      while (System.currentTimeMillis() - sonSatir < 480000) bekle(5000);
      Log.e(ETIKET, "test 8 dakikadır ilerlemiyor; koşu bitiriliyor. Önde: " + onde());
      yap("ekran|TAKILDI");
      InstrumentationRegistry.getInstrumentation().finish(Activity.RESULT_CANCELED, new android.os.Bundle());
    } catch (Throwable e) { Log.e(ETIKET, "nöbetçi durdu", e); }
  }

  private static UiAutomation ua() { return InstrumentationRegistry.getInstrumentation().getUiAutomation(); }

  private static void dinle() {
    try (ParcelFileDescriptor pfd = ua().executeShellCommand("logcat -v raw -T 1 -s flutter:V");
         BufferedReader r = new BufferedReader(new InputStreamReader(new ParcelFileDescriptor.AutoCloseInputStream(pfd), StandardCharsets.UTF_8))) {
      String s;
      while ((s = r.readLine()) != null) {
        sonSatir = System.currentTimeMillis();
        int i = s.indexOf("AKE_ISTE|");
        if (i < 0) continue;
        String[] p = s.substring(i).trim().split("\\|", 3);
        if (p.length < 3) continue;
        String y;
        try { y = yap(p[2]); } catch (Throwable e) { y = "YAPILMADI " + e; }
        Log.i(ETIKET, p[2] + " -> " + y);
        yanitla(p[1], y);
      }
      Log.e(ETIKET, "günlük akışı kapandı");
    } catch (Throwable e) { Log.e(ETIKET, "sürücü durdu", e); }
  }

  private static void yanitla(String no, String y) throws Exception {
    Context c = InstrumentationRegistry.getInstrumentation().getTargetContext();
    for (File d : new File[] {c.getCacheDir(), c.getCodeCacheDir()}) {
      File g = new File(d, "ake_gecici_" + no);
      try (FileOutputStream o = new FileOutputStream(g)) { o.write(y.getBytes(StandardCharsets.UTF_8)); }
      g.renameTo(new File(d, "ake_yanit_" + no));
    }
  }

  private static String sh(String k) throws Exception {
    StringBuilder b = new StringBuilder();
    try (BufferedReader r = new BufferedReader(new InputStreamReader(new ParcelFileDescriptor.AutoCloseInputStream(ua().executeShellCommand(k)), StandardCharsets.UTF_8))) {
      String s;
      while ((s = r.readLine()) != null) b.append(s).append('\n');
    }
    return b.toString().trim();
  }

  private static void bekle(long ms) throws Exception { Thread.sleep(ms); }

  private static String onde() throws Exception {
    for (String s : sh("dumpsys activity activities").split("\n")) if (s.contains("ResumedActivity") && s.contains("/")) return s.trim();
    return "";
  }

  private static boolean uygulamaOnde() throws Exception { return onde().contains(PAKET + "/"); }

  private static String oneGetir() throws Exception {
    for (int i = 0; i < 8; i++) {
      if (uygulamaOnde()) return "";
      sh("wm dismiss-keyguard");
      // `am start` KULLANILMAZ: etkinliğin görev adı boş (taskAffinity="") olduğundan ikinci bir uygulama ekranı açar ve testler baştan başlar (koşu 51443097722).
      for (android.app.ActivityManager.AppTask t : ((android.app.ActivityManager) InstrumentationRegistry.getInstrumentation().getTargetContext().getSystemService(Context.ACTIVITY_SERVICE)).getAppTasks()) { t.moveToFront(); break; }
      bekle(1500);
      if (i >= 3 && !uygulamaOnde()) { sh("input keyevent 187"); bekle(1500); sh("input keyevent 187"); bekle(1500); }   // son uygulamalar: bir öncekine dön
    }
    return "YAPILMADI uygulama öne getirilemedi: " + onde();
  }

  private static boolean yatayMi() throws Exception {
    java.util.regex.Matcher m = java.util.regex.Pattern.compile("cur=(\\d+)x(\\d+)").matcher(sh("dumpsys window displays"));
    return m.find() && Integer.parseInt(m.group(1)) > Integer.parseInt(m.group(2));
  }

  private static String gorev(String paket) throws Exception {
    java.util.regex.Matcher m = java.util.regex.Pattern.compile("taskId=(\\d+): " + java.util.regex.Pattern.quote(paket) + "/").matcher(sh("am stack list"));
    return m.find() ? m.group(1) : "";
  }

  private static boolean bolunmus() throws Exception {
    for (String s : sh("dumpsys activity activities").split("\n")) if (s.contains("ode=multi-window") && s.contains(PAKET)) return true;
    return false;
  }

  /**
   * Klavye uygulamalarının kullandığı giriş yolu: odaktaki görünümün InputConnection'ı (commitText / deleteSurroundingText). Türkçe harfler de böyle yazılır.
   * `input text` kullanılmaz: tuş klavye uygulamasından geçer; yavaş emülatörde klavye 2,5 sn içinde yanıt vermeyince sistem aynı tuşu iki kez iletiyor (koşu 51665941797: "ccihaz@").
   */
  private static String klavye(String yazi, int sil) throws Exception {
    final InputConnection[] b = new InputConnection[1];   // odakta yazı alanı yoksa FlutterView null döner (onCheckIsTextEditor her zaman false olduğundan kullanılamaz)
    Instrumentation ins = InstrumentationRegistry.getInstrumentation();
    for (int i = 0; i < 20 && b[0] == null; i++) {
      ins.runOnMainSync(() -> {
        for (Activity a : ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(Stage.RESUMED)) {
          View v = a.getWindow().getDecorView().findFocus();
          if (v != null) b[0] = v.onCreateInputConnection(new EditorInfo());
        }
      });
      if (b[0] == null) bekle(250);
    }
    if (b[0] == null) return "YAPILMADI odakta yazı alanı yok";
    // Metin tek seferde girilir (klavyenin öneri, sesle yazma ve kaydırarak yazma girişi gibi). Harf harf girilince ekrandaki Google klavyesi araya girip yazılan sözcüğü taslak işaretliyor,
    // sonraki harf bütün sözcüğün yerine geçiyordu (koşu 51688869430, Android 14: "Turev15soru" yerine "ruo"). Önce klavyenin taslağı kapatılır.
    ins.runOnMainSync(() -> {
      b[0].finishComposingText();
      if (sil > 0) { b[0].setSelection(sil, sil); b[0].deleteSurroundingText(sil, 0); }
      if (yazi != null) b[0].commitText(yazi, 1);
    });
    ins.runOnMainSync(() -> b[0].closeConnection());
    bekle(300);
    return "tamam";
  }

  /**
   * Sol kenardan sağa parmak kaydırması. `input swipe` ayrı bir süreçtir; yüklü cihazda ara hareketleri geciktiriyor ve sistem hareketi hiç başlatmıyordu
   * (koşu 51949716876: "onGestureFinished called while no gesture is started"). Burada her ara hareketin zamanı hareketin kendi süresine göre yazılır.
   */
  private static void kenardan(int en, float y, int sure) throws Exception {
    final int adim = 24;
    long bas = android.os.SystemClock.uptimeMillis();
    for (int i = 0; i <= adim + 1; i++) {
      long an = bas + (long) Math.min(i, adim) * sure / adim + (i > adim ? 8 : 0);
      while (android.os.SystemClock.uptimeMillis() < an) bekle(2);
      int tur = i == 0 ? android.view.MotionEvent.ACTION_DOWN : i > adim ? android.view.MotionEvent.ACTION_UP : android.view.MotionEvent.ACTION_MOVE;
      android.view.MotionEvent h = android.view.MotionEvent.obtain(bas, an, tur, 1 + en * .7f * Math.min(i, adim) / adim, y, 0);
      h.setSource(android.view.InputDevice.SOURCE_TOUCHSCREEN);
      ua().injectInputEvent(h, false);
      h.recycle();
    }
  }

  private static String yap(String k) throws Exception {
    String[] p = k.split("\\|");
    String d = p.length > 1 ? p[1] : "";
    switch (p[0]) {
      case "cihaz": {
        String donanim = sh("getprop ro.hardware") + " " + sh("getprop ro.kernel.qemu") + " " + sh("getprop ro.product.model");
        boolean sanal = donanim.contains("ranchu") || donanim.contains("goldfish") || donanim.contains("sdk_gphone") || sh("getprop ro.boot.qemu").equals("1");
        return (sanal ? "EMULATOR" : "FIZIKSEL") + " " + sh("getprop ro.product.manufacturer") + " " + sh("getprop ro.product.model") + " Android " + sh("getprop ro.build.version.release") + " (" + sh("getprop ro.build.fingerprint") + ")";
      }
      case "ekran":
        sh("mkdir -p " + RESIM);
        sh("screencap -p " + RESIM + "/" + d.replaceAll("[^A-Za-z0-9_-]", "_") + ".png");
        return "tamam";
      case "kilit": {
        sh("input keyevent 223");
        bekle(2000);
        boolean uyudu = !sh("dumpsys power").contains("mWakefulness=Awake");
        bekle(Math.max(0, Long.parseLong(d) * 1000 - 2000));
        sh("input keyevent 224");
        bekle(800);
        String h = oneGetir();
        return !h.isEmpty() ? h : uyudu ? "tamam" : "YAPILMADI ekran kapanmadı";
      }
      case "arka": {
        sh("input keyevent 3");
        bekle(1500);
        boolean gitti = !uygulamaOnde();
        bekle(Long.parseLong(d) * 1000);
        String h = oneGetir();
        return !h.isEmpty() ? h : gitti ? "tamam" : "YAPILMADI uygulama arka plana geçmedi";
      }
      case "yon": {
        boolean istenen = d.equals("1");
        for (int r : new int[] {UiAutomation.ROTATION_FREEZE_0, UiAutomation.ROTATION_FREEZE_90}) {
          ua().setRotation(r);
          for (int i = 0; i < 8; i++) { bekle(500); if (yatayMi() == istenen) return "tamam"; }
        }
        return "YAPILMADI sistem ekranı döndürmedi";
      }
      case "yazi":
        sh("settings put system font_scale " + d);
        bekle(1500);
        return sh("settings get system font_scale").startsWith(d.substring(0, 1)) ? "tamam" : "YAPILMADI yazı boyutu değişmedi";
      // Sistem animasyonları. Test Lab telefonlarında kapalı gelir (matrix-27cq6yy0brwn6); Flutter bunu "hareketi azalt" diye okur ve açılış hiç oynamaz. Öğrencinin telefonundaki olağan durum açıktır.
      case "animasyon": {
        String once = sh("settings get global transition_animation_scale") + "/" + sh("settings get global animator_duration_scale");
        for (String a : new String[] {"window_animation_scale", "transition_animation_scale", "animator_duration_scale"}) sh("settings put global " + a + " " + d);
        bekle(1500);
        return sh("settings get global transition_animation_scale").equals(d) ? "tamam, önce " + once : "YAPILMADI sistem animasyonu değişmedi (" + once + ")";
      }
      case "ucak":
        sh("cmd connectivity airplane-mode " + (d.equals("1") ? "enable" : "disable"));
        bekle(3000);
        // Ayar hemen değişir, ağ sonra kesilir (Android 16 emülatörü, iş 160895740714: istek 3+3 sn sonra hâlâ 401 aldı). Kesilene dek en çok 20 sn beklenir; kesilmezse madde KALDI yazılır.
        if (d.equals("1")) for (int i = 0; i < 20 && !sh("dumpsys connectivity").contains("Active default network: none"); i++) bekle(1000);
        return sh("settings get global airplane_mode_on").equals(d) ? "tamam" : "YAPILMADI uçak modu değişmedi";
      case "sil":
      case "gir":
        return klavye(p[0].equals("sil") ? null : d, p[0].equals("sil") ? Integer.parseInt(d) : 0);
      case "geri":
        sh("input keyevent 4");
        bekle(800);
        if (uygulamaOnde()) return "tamam";
        yap("ekran|A9-uygulama-kapandi");
        oneGetir();   // arka planda kare çizilmez, test sonsuza dek bekler (koşu 51657515610: 27 dk boşa): uygulama öne alınır, madde KALDI yazılır
        return "uygulama kapandi";
      // Ekranın kenarından gerçek dokunuşla geri kaydırma (Android'in hareketle gezinmesi). d: hareketin süresi (ms). Yanıt uygulamanın önde kalıp kalmadığını söyler; ekranın değiştiğine Dart testi bakar.
      case "kaydir": {
        java.util.regex.Matcher e = java.util.regex.Pattern.compile("cur=(\\d+)x(\\d+)").matcher(sh("dumpsys window displays"));
        if (!e.find()) return "YAPILMADI ekran boyu okunamadı";
        int en = Integer.parseInt(e.group(1)), boy = Integer.parseInt(e.group(2));
        kenardan(en, boy / 2f, Integer.parseInt(d));
        bekle(800);
        if (uygulamaOnde()) return "tamam";
        yap("ekran|A9b-uygulama-kapandi");
        oneGetir();
        return "uygulama kapandi";
      }
      // Hareketle gezinme: 1 = aç, 0 = üç düğmeli gezinmeye dön (yalnız testin kendisi açtıysa). Yanıt: "acikti" | "acildi" | "tamam"
      case "hareket": {
        if (d.equals("0")) { sh("cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.threebutton"); bekle(3000); return "tamam"; }
        if (sh("settings get secure navigation_mode").equals("2")) return "acikti";
        sh("cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.gestural");
        for (int i = 0; i < 10; i++) { bekle(1000); if (sh("settings get secure navigation_mode").equals("2")) { bekle(3000); return "acildi"; } }
        return "YAPILMADI bu cihazda hareketle gezinme adb ile açılmadı (navigation_mode=" + sh("settings get secure navigation_mode") + ")";
      }
      case "bol": {
        if (d.equals("0")) {
          sh("am force-stop com.android.settings");
          for (int i = 0; i < 6 && bolunmus(); i++) bekle(1500);
          for (int i = 0; i < 2 && bolunmus(); i++) { ua().setRotation(yatayMi() ? UiAutomation.ROTATION_FREEZE_0 : UiAutomation.ROTATION_FREEZE_90); bekle(2500); }
          ua().setRotation(UiAutomation.ROTATION_FREEZE_0);
          String h = oneGetir();
          return h.isEmpty() ? "tamam" : h;
        }
        String benim = gorev(PAKET);
        sh("am start -W -n com.android.settings/.Settings");
        bekle(2000);
        sh("dumpsys activity service SystemUIService WMShell splitscreen moveToSideStage " + benim + " 1");
        bekle(2500);
        if (!bolunmus()) {
          oneGetir();
          sh("am start -W -f 0x18001000 -n com.android.settings/.Settings");
          bekle(2500);
        }
        if (bolunmus()) return "tamam";
        oneGetir();
        return "YAPILMADI bu cihaz bölünmüş ekrana adb ile geçmedi";
      }
      case "paylasim": {
        String son = "";
        for (int i = 0; i < 40; i++) {
          bekle(500);
          son = onde();
          if (!son.contains(PAKET + "/") && !son.isEmpty()) break;
        }
        boolean acildi = son.matches("(?i).*(chooser|resolver|share|intentresolver).*");
        if (acildi) yap("ekran|B6-paylasim-penceresi");
        for (int i = 0; i < 4 && !uygulamaOnde(); i++) { sh("input keyevent 4"); bekle(1200); }
        String h = oneGetir();
        return !h.isEmpty() ? h : acildi ? "ACILDI " + son : "ACILMADI " + son;
      }
      default:
        return "YAPILMADI bilinmeyen komut " + k;
    }
  }
}
