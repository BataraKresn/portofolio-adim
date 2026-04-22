# Strapi Content Models (Manual Setup)

Dokumen ini menjelaskan struktur collection type/single type yang perlu dibuat di Strapi Admin.

## 1) `profile` (Single Type)
Fields:
- `fullName` (Text, required)
- `headline` (Text, required)
- `summary` (Rich Text, required)
- `location` (Text)
- `email` (Email, required)
- `phone` (Text)
- `github` (Text)
- `linkedin` (Text)
- `photo` (Media, single)
- `cvFile` (Media, single)

## 2) `skills` (Collection Type)
Fields:
- `name` (Text, required)
- `category` (Enumeration):
  - Infrastructure
  - Cloud
  - Virtualization
  - Containers
  - Monitoring
  - Networking
  - DB
  - Other
- `level` (Text, optional)
- `icon` (Text, optional)

## 3) `experiences` (Collection Type)
Fields:
- `company` (Text, required)
- `role` (Text, required)
- `startDate` (Date, required)
- `endDate` (Date, optional)
- `location` (Text, optional)
- `description` (Rich Text)
- `responsibilities` (JSON atau Text repeatable)
- `techStack` (JSON array string atau Text repeatable)

## 4) `projects` (Collection Type)
Fields:
- `title` (Text, required)
- `slug` (UID from title, required)
- `shortDesc` (Text, required)
- `longDesc` (Rich Text)
- `role` (Text)
- `startDate` (Date)
- `endDate` (Date)
- `techStack` (JSON array string atau Text repeatable)
- `links` (JSON, optional): `{ "github": "", "demo": "" }`
- `gallery` (Media, multiple)
- `featured` (Boolean, default false)

## 5) `certifications` (Collection Type)
Fields:
- `title` (Text, required)
- `issuer` (Text, required)
- `date` (Date, required)
- `credentialUrl` (Text, optional)
- `type` (Enumeration): `cert`, `training`

## 6) `testimonials` (Collection Type, optional)
Fields:
- `name` (Text)
- `role` (Text)
- `company` (Text)
- `quote` (Text or Rich Text)

---

## Roles & Permissions (Public)
Di Strapi Admin -> Settings -> Users & Permissions Plugin -> Roles -> Public:

Aktifkan hanya permission `find` dan `findOne` untuk:
- profile
- skills
- experiences
- projects
- certifications
- testimonials (jika digunakan)

Jangan aktifkan create/update/delete untuk public.

> Form contact diproses di Next.js route `/api/contact`, **bukan** write langsung ke Strapi public.

---

## Admin user creation
Saat pertama kali buka `http://localhost:1337/admin`, Strapi akan meminta membuat admin pertama.

Isi sesuai akun admin internal Anda.
