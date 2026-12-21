# ATC Scan — hava trafiği izleme paneli

React 19 + TypeScript + Vite 7 + Tailwind 4 + TanStack Query + React Router + Leaflet. Vercel'de yayınlanır.
Arayüz dili Türkçe; kod ve tanımlayıcılar İngilizce.

## Komutlar

Yalnızca **npm** kullan.

```sh
npm run dev       # API vekili dahil (vite.config.ts)
npm run build     # tsc -b + vite build
npm run lint
npm run preview
npm run frekans-guncelle  # OurAirports verisinden public/data/frequencies.json üretir
```

Test altyapısı yok. Bir işi bitmiş saymadan önce `build` geçmeli ve arayüz tarayıcıda kontrol edilmeli.

## Yapı

- `server/proxy.ts` — dış API'lere giden tek kapı: izinli yollar, anahtarlar, önbellek süresi.
- `api/proxy.ts` — Vercel fonksiyonu; `vercel.json` `/proxy/:service/:path*` isteklerini buraya yönlendirir.
- `src/lib/axios*.ts` — istemci yalnızca `/proxy/...` adreslerine istek atar.
- `src/routes/nav.ts` — menü ve sayfa başlıkları. Yeni sayfa: `nav.ts`, `elements.tsx`, `AppRouter.tsx`, `app-sidebar.tsx` içindeki ikon.
- `src/hooks/useFlight.ts` — OpenSky verisi; bütün sayfalar tek sorgu önbelleğini paylaşır.
- `src/components/ui/` — shadcn bileşenleri.

## Güvenlik kuralları

- Gizli anahtarlara **asla `VITE_` öneki verme**: Vite bunları tarayıcı paketine gömer. Adlar `.env.example` içinde.
- `.env` commit edilmez.
- Tek istisna `VITE_CARTO_API_KEY`: harita karosu anahtarı tarayıcıda görünmek zorunda.
- Yeni bir dış uç nokta eklerken `server/proxy.ts` içindeki izin listesine dar bir desen ekle; serbest yönlendirme yapma.
- Dış API'den gelen bağlantıları `http(s)` kontrolü olmadan `href`'e koyma.

## Kotalar

OpenSky ve AeroDataBox sınırlıdır (429 döner). OpenSky yenileme süresini 30 saniyenin altına indirme; sorguları her tuş vuruşunda değil form gönderilince çalıştır.

## Tasarım

Arayüz işi yapmadan önce `.claude/skills/frontend-design/SKILL.md` becerisini kullan.

- Konu: kule çalışma masası. İmza öğe `src/components/FlightStrip.tsx` (kâğıt uçuş şeridi). Cesareti yalnızca burada harca, gerisi sade kalsın.
- Renkler `src/index.css` değişkenlerinden gelir; bileşende sabit renk sınıfı kullanma. Mavi = havada/kalkış, sarı (`arrival`) = yerde, kırmızı = yalnızca acil durum (7500/7600/7700).
- Yazı: Barlow (metin), Barlow Condensed (`font-display`: başlık, çağrı kodu). Türkçe harf desteği olmayan yazı tipi ekleme.
- Köşeler 4px, gölge yok, büyük harfli etiket yok. Sayfa başlığı için `PageHeader`.

## Bilinen sınırlar

- `/proxy` uçlarında kimlik doğrulama ve hız sınırı yok; yayındaki adresi bilen biri kotayı tüketebilir.
