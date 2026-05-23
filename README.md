# Web Frontend

Aplikasi ini adalah website publik berita dengan tampilan editorial modern yang membaca konten langsung dari PostgreSQL.

## Tujuan Repo

- Menyajikan berita dengan UI nyaman dibaca di desktop dan mobile.
- Mengambil data berita langsung dari database tanpa bergantung ke admin CMS.
- Menjadi fondasi frontend publik sebelum modul admin dikembangkan lebih lanjut.

## Fitur Saat Ini

- **Navbar** modern dengan kategori dinamis dari database, link Beranda / Tentang / Kontak / Jadwal Imsak.
- **Breaking news banner** (opsional) di atas header, teks dan link diatur dari admin via `feature_settings.breaking_news_config`.
- **Pencarian** berita (`/cari?q=...`) dengan pagination.
- **Halaman kategori** (`/kategori/[slug]`) dengan daftar artikel dan pagination.
- **Halaman tag** (`/tag/[slug]`) — artikel per tag, bisa diatur dari admin (CRUD tags).
- **Halaman penulis** (`/penulis/[id]`) — profil penulis dan daftar artikel.
- **Halaman jadwal imsakiyah** (`/jadwal-imsakiyah`) dengan pilihan kota.
- Widget jadwal imsakiyah di homepage yang bisa diaktif/nonaktif dari tabel `feature_settings`.
- **Homepage**: hero, kategori, topik populer (tag), widget imsakiyah, headline + grid + artikel terbaru dengan **pagination**.
- **Detail artikel** (`/berita/[slug]`): metadata, tag (link ke `/tag/[slug]`), author (link ke `/penulis/[id]`), **share** (WhatsApp, X, Facebook), **berita terkait** (satu kategori).
- **Tentang Kami** (`/tentang`) dan **Kontak** (`/kontak`) — teks/email dari `feature_settings.site_config`.
- **Footer** dengan link kategori, Tentang, Kontak, Cari, Jadwal Imsak, dan media sosial (dari `site_config.social_links`).
- Query real dari PostgreSQL (`articles`, `categories`, `users`, `tags`, `article_tags`, `feature_settings`).
- Fallback konten jika database belum terhubung.

## Fitur SEO

- Metadata global + metadata per halaman (home, kategori, artikel).
- Canonical URL per halaman.
- Open Graph + Twitter Card.
- Structured data JSON-LD (`WebSite`, `ItemList`, `NewsArticle`, `BreadcrumbList`).
- `robots.txt` otomatis (`/robots.txt`).
- `sitemap.xml` otomatis (`/sitemap.xml`).
- Halaman pencarian diberi `noindex` agar kualitas indexing tetap baik.

## Setup Database

Jalankan schema dan seed dari folder `database`:

```bash
psql -h <host> -U <user> -d <db_name> -f ../database/schema.sql
psql -h <host> -U <user> -d <db_name> -f ../database/seed.sql
```

## Menambah Kategori/Artikel Langsung dari Database

Contoh tambah kategori:

```sql
INSERT INTO categories (name, slug, description)
VALUES ('Olahraga', 'olahraga', 'Berita dan update olahraga harian');
```

Contoh tambah artikel published:

```sql
INSERT INTO articles (
  title, slug, excerpt, content, status, category_id, author_id, published_at
)
VALUES (
  'Judul Berita Baru',
  'judul-berita-baru',
  'Ringkasan singkat berita.',
  'Isi berita lengkap...',
  'published',
  '<category_uuid>',
  '<author_uuid>',
  NOW()
);
```

Contoh toggle widget imsakiyah di homepage:

```sql
UPDATE feature_settings
SET value_json = jsonb_set(value_json, '{show_on_homepage}', 'true'::jsonb, true)
WHERE setting_key = 'imsakiyah_config';
```

Contoh menonaktifkan fitur imsakiyah:

```sql
UPDATE feature_settings
SET value_json = jsonb_set(value_json, '{enabled}', 'false'::jsonb, true)
WHERE setting_key = 'imsakiyah_config';
```

**Pengaturan situs (footer, tentang, kontak)** — key `site_config`:

```sql
INSERT INTO feature_settings (setting_key, value_json) VALUES (
  'site_config',
  '{"site_name":"Lensa Harian","footer_text":"...","about_text":"...","contact_email":"redaksi@...","show_footer_categories":true,"social_links":[{"label":"Twitter","url":"https://..."}]}'::jsonb
) ON CONFLICT (setting_key) DO UPDATE SET value_json = EXCLUDED.value_json;
```

**Breaking news** — key `breaking_news_config`:

```sql
INSERT INTO feature_settings (setting_key, value_json) VALUES (
  'breaking_news_config',
  '{"enabled":true,"text":"Judul breaking news di sini","link":"/berita/slug-artikel"}'::jsonb
) ON CONFLICT (setting_key) DO UPDATE SET value_json = EXCLUDED.value_json;
```

## Menjalankan Lokal

```bash
npm install
npm run dev
```

Default URL: `http://localhost:3000`

## Konfigurasi Env

Buat `.env.local`:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/media_mvp
SITE_URL=http://localhost:3000
```

Untuk production, ubah `SITE_URL` ke domain final (contoh: `https://lensaharian.com`).

## Build Production

```bash
npm run build
npm run start
```
