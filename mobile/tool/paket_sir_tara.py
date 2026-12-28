#!/usr/bin/env python3
"""APK / AAB / IPA (ya da .app klasörü) içinde gizli anahtar ve yayınlanmaması gereken dosya arar.
Kullanım: python3 tool/paket_sir_tara.py <paket> [--surum]     --surum: mağaza paketi; test/önizleme adresi de hata sayılır.
Bulunan değerin kendisi ASLA yazdırılmaz (günlükler de herkese açıktır); yalnız tür, dosya ve uzunluk yazılır."""
import os, re, sys, zipfile
SIR = {
    "Anthropic anahtarı": rb"sk-ant-[A-Za-z0-9_-]{20,}", "Google API anahtarı": rb"AIza[0-9A-Za-z_-]{35}", "Google OAuth sırrı": rb"GOCSPX-[A-Za-z0-9_-]{20,}",
    "Resend anahtarı": rb"\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}", "GitHub belirteci": rb"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})", "AWS anahtarı": rb"\bAKIA[0-9A-Z]{16}\b",
    "özel anahtar": rb"-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----", "servis hesabı": rb'"private_key_id"\s*:\s*"[0-9a-f]{20,}"', "uzun JWT": rb"\beyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}",
    "sunucu ayar adı": rb"\b(?:ANTHROPIC_API_KEY|RESEND_API_KEY|SHOPIER_PAT|GOOGLE_CLIENT_SECRET|AKE_GIZLI)\b",
}
DOSYA = re.compile(r"(^|/)(\.env[^/]*|\.dev\.vars|key\.properties|[^/]+\.(?:jks|keystore|p12|p8|pfx|pem))$", re.I)
CEVAP = re.compile(r"(^|/)(sorular/.+\.(?:json|js|mjs)|migrations/.+\.sql)$", re.I)
TEST = rb"https://[A-Za-z0-9.-]+\.pages\.dev|http://(?:10\.0\.2\.2|127\.0\.0\.1|localhost)[:/]"
def dosyalar(yol):
    if os.path.isdir(yol):
        for k, _, l in os.walk(yol):
            for d in l:
                p = os.path.join(k, d)
                if not os.path.islink(p): yield os.path.relpath(p, yol), open(p, "rb").read()
        return
    with zipfile.ZipFile(yol) as z:
        for i in z.infolist():
            if not i.is_dir(): yield i.filename, z.read(i)
def tara(yol, surum=False):
    b, n = [], 0
    for ad, v in dosyalar(yol):
        n += 1
        if DOSYA.search(ad): b.append(("yasak dosya", ad, len(v)))
        if CEVAP.search(ad): b.append(("cevap anahtarlı kaynak", ad, len(v)))
        for govde in (v, v.replace(b"\0", b"") if b"\0" in v[:4096] else None):   # iki baytlı metinler (UTF-16) da okunur
            if govde is None: continue
            for tur, d in list(SIR.items()) + ([("test adresi", TEST)] if surum else []):
                m = re.search(d, govde)
                if m and (tur, ad, len(m.group())) not in b: b.append((tur, ad, len(m.group())))
    return n, b
if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if len(a) != 1 or not os.path.exists(a[0]): sys.exit("kullanım: paket_sir_tara.py <paket> [--surum]")
    n, b = tara(a[0], "--surum" in sys.argv)
    if not n: sys.exit("HATA: paket boş ya da okunamadı")
    for tur, ad, u in b: print(f"BULUNDU · {tur} · {ad} · {u} bayt")
    print(f"{n} dosya tarandı, {len(b)} bulgu"); sys.exit(1 if b else 0)
