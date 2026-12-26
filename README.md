# StudyRota

*Akademik Dönem ve Başarı Paneli*

**StudyRota**, öğrencilerin dönem içerisindeki derslerini, değerlendirme bileşenlerini, sınav ve teslim tarihlerini yönetebilmesi; notlarını hesaplayabilmesi ve akademik durumunu tek panel üzerinden izleyebilmesi amacıyla **React** ve **Vite** kullanılarak geliştirilmiş bir web uygulamasıdır.

Uygulama; ders ve değerlendirme oluşturma, listeleme, güncelleme ve silme işlemlerinin (**CRUD**) yanı sıra *ağırlıklı/aritmetik ortalama, 100'lük ve 4'lük dönüşüm, farklı harf notu ölçekleri, hedef not hesabı, arama, filtreleme ve yaklaşan etkinlik takibi* özelliklerini sunmaktadır. Veriler tarayıcı hafızasında (`LocalStorage`) saklanır; sunucu veya üyelik gerektirmez.

> Bu proje, **TNC Group & Software Persona — Yazılım Mesleki Geliştirme Programı** kapsamında *Web Geliştirme; JavaScript Projesi* olarak **İrem Karayel** tarafından geliştirilmiştir.

## Canlı Yayın

* **Netlify:** [https://studyrota.netlify.app](https://studyrota.netlify.app)

## Ekran Görüntüleri

Uygulamaya ait ekran görüntüleri `screenshots/` klasöründe yer almaktadır. Görseli açmak için dosya adına tıklayabilirsiniz.

- Genel Bakış — [genel-bakis.png](screenshots/genel-bakis.png) *(Dönem özeti, ortalama, sıradaki ve yaklaşan etkinlikler)*
- Derslerim — [derslerim.png](screenshots/derslerim.png) *(Ders kartları, arama, dönem/öncelik/başarı durumu filtreleri)*
- Ders Detayı — [ders-detay.png](screenshots/ders-detay.png) *(Vize/final/ödev/proje yönetimi ve hedef not hesaplayıcı)*
- Takvim — [takvim.png](screenshots/takvim.png) *(Durum sekmeleri, tür/ders filtreleri ve satır içi hızlı not girişi)*

## Proje İsterleri Karşılama Durumu

| Yönerge İsteri | StudyRota Uygulaması |
| :--- | :--- |
| Modern JS Kütüphanesi | **React 19** (`.jsx`) + **Vite** |
| Veri Saklama | Tarayıcı **`LocalStorage`** (`studyrota_data_v1`) |
| Stil Kütüphanesi / Yaklaşımı | **Pure CSS** (değişken tabanlı tema ve responsive yerleşim) |
| Klasör Yapısı | `src/components`, `src/pages`, `src/constants`, `src/utils`, `src/styles` |
| Ekle (Create) | Yeni ders ve değerlendirme bileşeni ekleme |
| Listeleme (Read) | Dersler, değerlendirmeler ve yaklaşan etkinliklerin listelenmesi |
| Güncelleme (Update) | Ders ve değerlendirme bilgilerini düzenleme + satır içi hızlı not girişi |
| Silme (Delete) | Tekil değerlendirme silme ve bağlı kayıtlarıyla kademeli ders silme |
| Canlı Yayın | **Netlify** (`https://studyrota.netlify.app`) |
| Ekran Görüntüsü | Teslim formuna en az 1 adet proje ekran görüntüsü eklenebilir |

## Özellikler

* **Genel Bakış (Dashboard):** Toplam ders, kredi ağırlıklı veya aritmetik dönem ortalaması, 4'lük karşılık, yaklaşan/geciken etkinlik sayıları, en yakın sınav/teslim kartı ve ders bazlı ilerleme çubukları.
* **Ders Yönetimi:** Ders ekleme, listeleme, düzenleme ve kademeli silme (bağlı değerlendirme kayıtlarıyla birlikte), Türkçe karakter uyumlu arama, dönem/öncelik/başarı durumu filtreleri.
* **Ders Detayı & Hedef Not Hesabı:** Vize, final, quiz, ödev, proje ve diğer bileşenlerin ekleme/güncelleme/silme işlemleri, `%100` ağırlık kontrolü ve farklı hedef notlar için canlı simülasyon.
* **Takvim:** Tüm derslerdeki sınav ve teslim kayıtlarının durum sekmeleri (*Tümü, Yaklaşan, Geciken, Tamamlandı*), arama, ders/tür filtresi ve satır içi hızlı not girişi.
* **Harf Ölçeği Seçici:** `AA / BA / BB` (klasik 9'lu) ve `AA / AB / BA` (genişletilmiş 11'li) ölçekleri arasında anlık geçiş.
* **Örnek Veri & Sıfırlama:** Tek tıkla örnek dönem verisi yükleme veya tüm kayıtları onaylı olarak sıfırlama.

> Not: Harf notu eşikleri varsayılan değerlerdir; üniversite yönetmeliğine göre farklılık gösterebilir.

## Teknolojiler

* **React 19** (JavaScript / `.jsx`)
* **Vite**
* **Pure CSS** (değişken tabanlı tema ve responsive yerleşim)
* **Tarayıcı `LocalStorage`**

## Proje Klasör Yapısı

```text
studyrota/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── constants/    # Harf ölçekleri, bileşen türleri, ders seçenekleri ve örnek veri
    ├── utils/        # Not hesaplama motoru, tarih yardımcıları, LocalStorage ve ID üretici
    ├── components/   # layout, common, courses ve assessments bileşenleri
    ├── pages/        # DashboardPage, CoursesPage, CourseDetailPage ve AssessmentsPage
    └── styles/       # layout.css, components.css ve pages.css
```

## Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

Üretim derlemesi almak için:

```bash
npm run build
```

## Yayınlama

Proje **Netlify** üzerinde `npm run build` derleme komutu ve `dist` yayın klasörü ile yayına alınmıştır.