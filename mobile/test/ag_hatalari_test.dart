import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:ake_akademi/ui/ortak.dart';
import 'package:ake_akademi/veri/api.dart';
import 'package:ake_akademi/veri/oturum_deposu.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'sahte_sunucu.dart';

/// Ağ hatalarının türleri (zaman aşımı, DNS, TLS, bağlantı kopması), yalnız GET'in bir kez yeniden denenmesi ve
/// hata ayrıntılarında e-posta/kod/oturum anahtarı bulunmaması. Sunucu ve ağ SAHTEDİR (gerçek ağ kullanılmaz).
const _anahtar = SahteSunucu.anahtar;

class _Kayit {
  int istek = 0;
}

AkeApi _kur(_Kayit k, Future<http.Response> Function(http.Request r, int sira) h, {Duration zamanAsimi = const Duration(milliseconds: 80)}) {
  final istemci = MockClient((r) {
    k.istek++;
    return h(r, k.istek);
  });
  return AkeApi(
    taban: 'https://test.ake',
    istemci: istemci,
    depo: BellekDeposu(_anahtar),
    zamanAsimi: zamanAsimi,
    yenidenDenemeBekleme: Duration.zero,
  );
}

Future<Object> _yakala(Future<Object?> f) async {
  try {
    await f;
  } catch (e) {
    return e;
  }
  throw StateError('hata bekleniyordu');
}

http.Response _json(int durum, Map<String, dynamic> m) => http.Response(jsonEncode(m), durum, headers: {'content-type': 'application/json; charset=utf-8'});

void main() {
  final turler = <String, (Object Function(), AgSebep)>{
    'zaman aşımı': (() => TimeoutException('x'), AgSebep.zamanAsimi),
    'DNS (SocketException)': (() => const SocketException("Failed host lookup: 'test.ake'", osError: OSError('No address associated with hostname', 7)), AgSebep.dns),
    'DNS (ClientException sarmalı)': (() => http.ClientException("SocketException: Failed host lookup: 'test.ake' (OS Error: nodename nor servname provided, or not known, errno = 8)"), AgSebep.dns),
    'TLS (HandshakeException)': (() => const HandshakeException('Handshake error in client (OS Error: CERTIFICATE_VERIFY_FAILED: certificate has expired)'), AgSebep.tls),
    'TLS (CertificateException)': (() => const CertificateException('Bad certificate'), AgSebep.tls),
    'bağlantı koptu (ClientException)': (() => http.ClientException('Connection closed before full header was received'), AgSebep.kopma),
    'bağlantı koptu (reset)': (() => const SocketException('Connection reset by peer', osError: OSError('Connection reset by peer', 104)), AgSebep.kopma),
    'ulaşılamıyor (refused)': (() => const SocketException('Connection refused', osError: OSError('Connection refused', 111)), AgSebep.ulasilamadi),
    'ulaşılamıyor (ağ erişilemez)': (() => const SocketException('Network is unreachable', osError: OSError('Network is unreachable', 101)), AgSebep.ulasilamadi),
    'bilinmeyen istisna': (() => http.ClientException('ağ yok'), AgSebep.ulasilamadi),
  };

  group('hata türleri', () {
    turler.forEach((ad, c) {
      test('$ad → HataTuru.ag + agSebep ${c.$2.name}', () async {
        final k = _Kayit(), api = _kur(k, (r, n) async => throw c.$1());
        await api.anahtariYukle();
        final e = await _yakala(api.ozet());
        expect(e, isA<ApiHata>().having((h) => h.tur, 'tur', HataTuru.ag).having((h) => h.agSebep, 'agSebep', c.$2));
      });
    });

    test('gerçek zaman aşımı: yanıt hiç gelmezse zamanAsimi', () async {
      final k = _Kayit(), api = _kur(k, (r, n) => Completer<http.Response>().future, zamanAsimi: const Duration(milliseconds: 40));
      await api.anahtariYukle();
      final e = await _yakala(api.ozet());
      expect(e, isA<ApiHata>().having((h) => h.agSebep, 'agSebep', AgSebep.zamanAsimi));
    });

    test('HTTP hata yanıtları ağ hatası sayılmaz (agSebep yok)', () async {
      final k = _Kayit(), api = _kur(k, (r, n) async => _json(503, {'error': 'gecici'}));
      await api.anahtariYukle();
      final e = await _yakala(api.ozet());
      expect(e, isA<ApiHata>().having((h) => h.tur, 'tur', HataTuru.sunucu).having((h) => h.agSebep, 'agSebep', isNull));
    });
  });

  group('yeniden deneme (yalnız GET, bir kez)', () {
    test('GET ilk denemede bağlantı hatası verirse bir kez yeniden denenir ve başarılı olur', () async {
      final s = SahteSunucu(), k = _Kayit();
      final api = _kur(k, (r, n) async {
        if (n == 1) throw const SocketException('Connection reset by peer', osError: OSError('Connection reset by peer', 104));
        final kopya = http.Request(r.method, r.url)..headers.addAll(r.headers); // MockClient'ın verdiği istek bir kez gönderilmiş olur; yenisini kur
        return http.Response.fromStream(await s.istemci.send(kopya));
      });
      await api.anahtariYukle();
      await api.ozet();
      expect(k.istek, 2);
      expect(s.istekler.length, 1, reason: 'sunucuya yalnız başarılı deneme ulaştı');
    });

    test('GET iki kez de düşerse tam 2 istek atılır (üçüncü deneme yok)', () async {
      final k = _Kayit(), api = _kur(k, (r, n) async => throw TimeoutException('x'));
      await api.anahtariYukle();
      await expectLater(api.ozet(), throwsA(isA<ApiHata>().having((h) => h.agSebep, 'agSebep', AgSebep.zamanAsimi)));
      expect(k.istek, 2);
    });

    test('HTTP 503, 401 ve 404 yanıtları yeniden denenmez', () async {
      for (final d in [503, 401, 404]) {
        final k = _Kayit(), api = _kur(k, (r, n) async => _json(d, {'error': d == 404 ? 'yok' : 'x'}));
        await api.anahtariYukle();
        await _yakala(api.ozet());
        expect(k.istek, 1, reason: 'HTTP $d yeniden denenmemeli');
      }
    });

    final yazmalar = <String, Future<Object?> Function(AkeApi)>{
      'kodGonder (POST)': (a) => a.kodGonder('ogrenci@ornek.com'),
      'kodDogrula (POST)': (a) => a.kodDogrula('ogrenci@ornek.com', '12345678'),
      'cevapVer (POST)': (a) => a.cevapVer(oturum: 'o', soru: 'q1', secim: 1),
      'oturumOlustur (POST)': (a) => a.oturumOlustur(istek: 'x' * 20, adet: 5),
      'bitir (POST)': (a) => a.bitir('o'),
      'kodBagla (POST)': (a) => a.kodBagla('KOD-ORNEK'),
      'magazaDogrula (POST, satın alma)': (a) => a.magazaDogrula('google', 'islem-1'),
      'ilerlemeIsle (POST)': (a) => a.ilerlemeIsle(oturum: 'o', tzDk: 180),
      'veriYaz (PUT)': (a) => a.veriYaz('plan', {'x': 1}, 0),
      'hesapSil (POST)': (a) => a.hesapSil(),
      'aiSor (POST)': (a) => a.aiSor(mesajlar: [
            {'role': 'user', 'content': 'merhaba'}
          ]),
    };
    yazmalar.forEach((ad, cagri) {
      test('$ad bağlantı hatasında OTOMATİK YİNELENMEZ (tam 1 istek)', () async {
        final k = _Kayit(), api = _kur(k, (r, n) async => throw const SocketException('Connection reset by peer', osError: OSError('Connection reset by peer', 104)));
        await api.anahtariYukle();
        await expectLater(cagri(api), throwsA(isA<ApiHata>().having((h) => h.tur, 'tur', HataTuru.ag)));
        expect(k.istek, 1);
      });
    });
  });

  group('sonuç belirsizliği (yazma istekleri)', () {
    test('POST zaman aşımı ve bağlantı kopması: belirsiz = true', () async {
      for (final hata in <Object Function()>[() => TimeoutException('x'), () => http.ClientException('Connection closed before full header was received')]) {
        final k = _Kayit(), api = _kur(k, (r, n) async => throw hata());
        await api.anahtariYukle();
        final e = await _yakala(api.kodGonder('a@b.co'));
        expect(e, isA<ApiHata>().having((h) => h.belirsiz, 'belirsiz', isTrue));
      }
    });

    test('DNS, TLS ve bağlanılamadı: istek sunucuya hiç ulaşmadı → belirsiz = false', () async {
      for (final hata in <Object Function()>[
        () => const SocketException("Failed host lookup: 'test.ake'", osError: OSError('No address associated with hostname', 7)),
        () => const HandshakeException('Handshake error in client'),
        () => const SocketException('Connection refused', osError: OSError('Connection refused', 111)),
      ]) {
        final k = _Kayit(), api = _kur(k, (r, n) async => throw hata());
        await api.anahtariYukle();
        final e = await _yakala(api.kodGonder('a@b.co'));
        expect(e, isA<ApiHata>().having((h) => h.belirsiz, 'belirsiz', isFalse));
      }
    });

    test('GET zaman aşımı belirsiz değildir (okuma, yan etkisi yok)', () async {
      final k = _Kayit(), api = _kur(k, (r, n) async => throw TimeoutException('x'));
      await api.anahtariYukle();
      final e = await _yakala(api.ozet());
      expect(e, isA<ApiHata>().having((h) => h.belirsiz, 'belirsiz', isFalse));
    });
  });

  group('gizlilik: hata ayrıntılarında e-posta, kod ve oturum anahtarı yok', () {
    test('istisna metni e-posta/kod/anahtar içerse bile ApiHata, toString ve ekran metni bunları taşımaz', () async {
      const eposta = 'ogrenci@ornek.com', kod = '12345678';
      final k = _Kayit();
      final api = _kur(
          k,
          (r, n) async => throw http.ClientException(
              'Connection closed: POST https://test.ake/api/hesap/kod-dogrula?eposta=$eposta&kod=$kod Authorization: Bearer $_anahtar',
              Uri.parse('https://test.ake/api/hesap/kod-dogrula?eposta=$eposta&kod=$kod')));
      await api.anahtariYukle();
      final e = await _yakala(api.kodDogrula(eposta, kod));
      final h = e as ApiHata;
      for (final metin in [h.toString(), h.mesaj, h.kod, jsonEncode(h.govde), hataMetni(h), kodGonderHataMetni(h)]) {
        expect(metin, isNot(contains(eposta)));
        expect(metin, isNot(contains(kod)));
        expect(metin, isNot(contains(_anahtar)));
        expect(metin, isNot(contains('Bearer')));
      }
    });
  });

  group('kullanıcıya gösterilen metin', () {
    String m(AgSebep s, {bool belirsiz = false}) => hataMetni(ApiHata(HataTuru.ag, agSebep: s, belirsiz: belirsiz));

    test('her ağ nedeni için ayrı ve kısa metin', () {
      final metinler = {for (final s in AgSebep.values) s: m(s)};
      expect(metinler.values.toSet().length, AgSebep.values.length, reason: 'metinler birbirinden farklı olmalı');
      expect(metinler[AgSebep.zamanAsimi], contains('zamanında'));
      expect(metinler[AgSebep.dns], contains('adres'));
      expect(metinler[AgSebep.tls], contains('Güvenli bağlantı'));
      expect(metinler[AgSebep.kopma], contains('koptu'));
      expect(metinler[AgSebep.ulasilamadi], contains('İnternet bağlantına ulaşılamadı'));
      for (final t in metinler.values) {
        expect(t.length, lessThan(120), reason: 'kısa olmalı: $t');
      }
    });

    test('belirsiz yazma isteği: işlem yapılmış olabileceği söylenir (kesin "olmadı" denmez)', () {
      final t = m(AgSebep.zamanAsimi, belirsiz: true);
      expect(t, contains('yapılmış olabilir'));
      expect(t, isNot(contains('gönderilemedi')));
    });

    test('giriş kodu: zaman aşımı/kopma ve sunucunun eposta_belirsiz yanıtı "e-posta yine de gelmiş olabilir" der, "gönderilemedi" demez', () {
      final adaylar = <ApiHata>[
        const ApiHata(HataTuru.ag, agSebep: AgSebep.zamanAsimi, belirsiz: true),
        const ApiHata(HataTuru.ag, agSebep: AgSebep.kopma, belirsiz: true),
        const ApiHata(HataTuru.sunucu, durum: 504, kod: 'eposta_belirsiz'),
      ];
      for (final h in adaylar) {
        final t = kodGonderHataMetni(h);
        expect(t, contains('gelmiş olabilir'));
        expect(t, contains('spam'));
        expect(t, isNot(contains('gönderilemedi')));
      }
    });

    test('kod doğrulama: cevap gelmediyse kod kullanılmış olabileceği söylenir', () {
      final t = kodDogrulaHataMetni(const ApiHata(HataTuru.ag, agSebep: AgSebep.zamanAsimi, belirsiz: true));
      expect(t, contains('kullanılmış olabilir'));
      expect(t, contains('yeni kod iste'));
      expect(kodDogrulaHataMetni(const ApiHata(HataTuru.ag, agSebep: AgSebep.dns)), hataMetni(const ApiHata(HataTuru.ag, agSebep: AgSebep.dns)));
    });

    test('giriş kodu: DNS/TLS gibi kesin ulaşamama genel metni kullanır', () {
      expect(kodGonderHataMetni(const ApiHata(HataTuru.ag, agSebep: AgSebep.dns)), hataMetni(const ApiHata(HataTuru.ag, agSebep: AgSebep.dns)));
    });
  });
}
