# Saha Kralı

Telefonda, tarayıcıda oynanan futbol ve teknik direktör kariyeri oyunu. Derleme adımı ve bağımlılık yoktur.

- **Maç:** kaydırarak pas ve şut, dokunarak çalım, kaleciyle kurtarış; serbest vuruş, korner, penaltı serisi.
- **Kariyer:** 6 ülke, 12 lig, 120 kulüp; ülke kupaları, Kıta Şampiyonlar Kupası, iki sezonda bir Dünya Şampiyonası ve milli takım teklifi.
- **Yönetim:** diziliş, oyun anlayışı, transfer, tesisler, altyapı, teknik direktör yetenekleri, iş teklifleri.
- **Editör:** Kariyer > Takım editörü. Kulüp adı, renk, logo ve oyuncu adları değişir; tüm kulüpler tek JSON paketiyle de düzenlenir.

Kulüp, arma ve futbolcular kurgusaldır. Gerçek kulüp logosu ya da futbolcu adıyla mağazada yayınlamak hak sahiplerinden lisans gerektirir.

## Çalıştırma

    npx serve futbol

HTTPS üzerinden yayınlanınca telefonda "Ana ekrana ekle" ile kurulur ve çevrimdışı açılır. Kayıt, tarayıcının localStorage alanındadır. Dosya değişince `sw.js` içindeki sürümü artırın.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `js/data.js` | ülkeler, kulüpler, isim havuzları |
| `js/art.js` | SVG arma, yüz, bayrak |
| `js/world.js` | kariyer mantığı (DOM'suz) |
| `js/pitch.js` | oynanabilir pozisyon motoru |
| `js/match.js` | maç akışı |
| `js/ui.js` | ekranlar |

## Testler (Playwright gerekir)

    node futbol/test/world.test.js
    node futbol/test/e2e.js mac & node futbol/test/e2e.js sezon
    node futbol/test/denge.js
