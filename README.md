# Adimas Portfolio (Next.js + Strapi) — Full Docker Compose

Website portofolio modern untuk **Adimas Prayoga Pangestu** (System Administrator / DevOps Engineer Enthusiast) dengan arsitektur:

- Frontend: Next.js App Router + TypeScript + TailwindCSS
- CMS: Strapi (self-host) + PostgreSQL
- Jalankan semuanya via Docker & Docker Compose (tanpa install Node/Strapi di server)

## Struktur Proyek

- `frontend/` — aplikasi Next.js
- `cms/` — bootstrap container Strapi
- `seed/` — contoh data JSON awal
- `docs/strapi-content-models.md` — panduan model content + permission
- `docker-compose.yml` — stack production utama
- `docker-compose.prod.yml` — kompatibilitas (opsional, setara production)
- `docker-compose.proxy.yml` — reverse proxy Caddy (custom port)
- `scripts/init-data-dirs.sh` — helper membuat folder bind mount `/data`
- `scripts/backup.sh` — backup postgres + uploads Strapi
- `scripts/install-backup-cron.sh` — pasang cron backup otomatis

## Prasyarat

- Docker
- Docker Compose plugin (`docker compose`)

> Tidak perlu install Node.js, npm, Strapi CLI, atau PostgreSQL di host server.

## Storage Host Path (workspace `/data` folder)

Project ini sudah diset untuk bind mount langsung ke host path:

- `/data-jenkins/portofolio-website-adim/data/postgres`
- `/data-jenkins/portofolio-website-adim/data/strapi`

Tanpa top-level named `volumes:` di compose.

Inisialisasi folder (sekali saja, di server):

- `bash scripts/init-data-dirs.sh`

## 1) Konfigurasi Environment (Production)

Gunakan file `.env` (atau `.env.prod`) dan isi semua nilai production:

- `NEXT_PUBLIC_CMS_URL=https://cms.domainkamu.com`
- `CMS_INTERNAL_URL=http://strapi:1337`
- kredensial postgres dan secret Strapi yang kuat
- domain proxy: `PORTFOLIO_DOMAIN`, `CMS_DOMAIN`, `CADDY_PROXY_PORT`

## 2) Jalankan Semua Service (Production)

Dari root project:

- Build dan start semua container:
  - `docker compose up --build -d`

- Cek status:
  - `docker compose ps`

Akses:
- Frontend: `http://localhost:3000`
- Strapi Admin (lokal server): `http://127.0.0.1:1337/admin`

## 3) First Run Strapi

Pada startup pertama, container `strapi` akan:
1. bootstrap project Strapi TypeScript otomatis (di volume persistent)
2. install dependencies
3. start mode production

Lalu buka `http://localhost:1337/admin` dan buat admin user pertama.

## 4) Setup Content Type + Permission

Ikuti panduan detail di:
- `docs/strapi-content-models.md`

Wajib di role **Public**:
- aktifkan `find`/`findOne` untuk `profile`, `skills`, `experiences`, `projects`, `certifications` (dan `testimonials` jika dipakai).

Jangan aktifkan public write.

## 5) Seed Data Awal

Gunakan file berikut sebagai referensi copy-paste ke Strapi Admin:
- `seed/profile.json`
- `seed/skills.json`
- `seed/experiences.json`
- `seed/projects.json`
- `seed/certifications.json`

> Opsional: bisa diimpor via custom script Strapi nanti jika ingin otomatis penuh.

### Sinkronisasi otomatis projects dari GitHub

Project ini menyediakan script:
- `scripts/sync-github-projects.mjs`

Jalankan tanpa install Node di host (pakai Docker):
- `docker run --rm -v "$PWD":/work -w /work node:20-alpine node scripts/sync-github-projects.mjs BataraKresn`

Hasilnya akan menulis ulang file:
- `seed/projects.json`

Setelah itu, restart service Strapi (atau tunggu seed-watch) agar data tersinkron ke CMS.

## 6) Fitur yang Sudah Dibuat

### Frontend routes (App Router)
- `/` Home (hero + highlights + featured project + latest cert + testimonials optional)
- `/about`
- `/experience` (vertical timeline)
- `/projects` (search + filter by tags)
- `/projects/[slug]` (rich text + gallery)
- `/certifications`
- `/contact` (form ke `/api/contact`)

### Technical
- Dark mode toggle
- SEO metadata per halaman
- Open Graph metadata global
- `sitemap.xml` dan `robots.txt`
- Loading skeleton + empty states
- Service layer typed untuk fetch Strapi REST
- Tombol **Download CV** dari `profile.cvFile`
- Contact form dengan basic validation + honeypot anti-spam

## 7) Operasional Docker

### Lihat log
- `docker compose logs -f frontend`
- `docker compose logs -f strapi`

### Stop service
- `docker compose down`

### Stop + hapus volume (reset total data)
- `docker compose down`
- lalu hapus folder data manual bila benar-benar ingin reset total:
  - `rm -rf /data-jenkins/portofolio-website-adim/data/postgres/* /data-jenkins/portofolio-website-adim/data/strapi/*`

## 8) Reverse Proxy Caddy (Custom Port)

Set nilai berikut di `.env` (atau `.env.prod` jika pakai `--env-file`):
- `PORTFOLIO_DOMAIN`
- `CMS_DOMAIN`
- `CADDY_PROXY_PORT`

Jalankan:
- `docker compose -f docker-compose.yml -f docker-compose.proxy.yml up -d --build`

### Catatan production

- `frontend` memakai image multi-stage (`frontend/Dockerfile`) + Next.js standalone.
- `strapi` berjalan `NODE_ENV=production`.
- Port Strapi dipublish hanya ke localhost server (`127.0.0.1:1337`) agar tidak terbuka langsung ke internet.
- `docker-compose.yml` sudah termasuk hardening dasar: `no-new-privileges`, log rotation, dan resource limits.
- `docker-compose.yml` sudah termasuk hardening dasar: `no-new-privileges` dan log rotation.
- Caddy tidak lagi bind ke 80/443; arahkan Nginx Proxy Manager ke `IP_SERVER:CADDY_PROXY_PORT`.

## 9) Backup Otomatis

Manual backup:
- `bash scripts/backup.sh .env`

Pasang cron harian jam 02:00:
- `bash scripts/install-backup-cron.sh "0 2 * * *"`

Lokasi backup:
- `/data-jenkins/portofolio-website-adim/data/backups/postgres`
- `/data-jenkins/portofolio-website-adim/data/backups/strapi`

Stop service:
- `docker compose down`

## Deploy target

- Frontend: Vercel (gunakan env `NEXT_PUBLIC_CMS_URL` ke domain Strapi publik)
- CMS: VPS/Docker (gunakan compose yang sama, ganti env dan expose sesuai kebutuhan)

---

Kalau mau, langkah berikutnya saya bisa tambahkan:
1. script restore postgres + uploads
2. healthcheck endpoint + alert
3. pipeline CI/CD deploy otomatis
