# Rapihin — Aplikasi Manajemen Tugas Personal

> **Kelola Tugasmu Lebih Baik dengan Rapihin.**

**Rapihin** adalah aplikasi manajemen tugas berbasis web yang dirancang dengan antarmuka minimalis, arsitektur _full-stack_ terpisah (_decoupled_), keamanan berlapis, serta pencatatan riwayat perubahan status secara otomatis.

---

## Tautan Live & Akun Demo

| Layanan                                 | URL                                                                                        |
| :-------------------------------------- | :----------------------------------------------------------------------------------------- |
| **Aplikasi Web (Frontend)**             | [https://rapihin-platform.vercel.app](https://rapihin-platform.vercel.app)                 |
| **REST API (Backend)**                  | [https://rapihin-api.vercel.app](https://rapihin-api.vercel.app)                           |
| **Dokumentasi Interaktif (Swagger UI)** | [https://rapihin-api.vercel.app/docs](https://rapihin-api.vercel.app/docs)                 |
| **Spesifikasi OpenAPI (JSON)**          | [https://rapihin-api.vercel.app/openapi.json](https://rapihin-api.vercel.app/openapi.json) |
| **Video Demo & Penjelasan Teknis**      | [https://youtu.be/Zp2Wx1Xnd6Q](https://youtu.be/Zp2Wx1Xnd6Q)                               |

**Kredensial Akun Demo (Sudah Terisi 4 Kategori & 12 Tugas):**

- **Email:** `demo@rapihin.app`
- **Password:** `DemoRapihin123!`

---

## 1. Deskripsi Aplikasi & Tech Stack

### Fitur Utama

- **Autentikasi & Keamanan Sesi:** Registrasi dan login berbasis JWT (`HS256`) dengan _password hashing_ **Argon2id**, proteksi _Route Guard_ dua arah, serta verifikasi sesi otoritatif (`GET /api/v1/auth/me`).
- **Isolasi Data Multi-User (Anti-IDOR):** Setiap kategori, tugas, dan riwayat aktivitas terikat pada pemilik akun; akses lintas pengguna ditolak pada level _query_ dan _authorization_.
- **Manajemen Kategori Kustom:** Buat, ubah nama (dengan validasi konflik duplikat `409`), dan hapus kategori secara aman tanpa menghapus tugas di dalamnya (`ON DELETE SET NULL`).
- **CRUD Tugas & Kontrol Query Server-Side:** Buat, edit (termasuk melepas kategori kembali ke `null`), dan hapus tugas dengan dukungan **filter status** (`TODO`, `IN_PROGRESS`, `DONE`), **filter prioritas** (`HIGH`, `MEDIUM`, `LOW`), **filter kategori**, **pencarian _debounced_**, **pengurutan** (_tenggat terdekat_, _prioritas tertinggi_, _terbaru_), serta **pagination**.
- **Activity Log Otomatis (Slide-Over Drawer):** Setiap pembuatan tugas dan perubahan status dicatat secara atomik ke tabel `task_logs` dan ditampilkan dalam _timeline_ kronologis.
- **Responsif Desktop & Mobile:** Mendukung _sidebar drawer_ dan tata letak adaptif untuk layar kecil hingga desktop.

### Tech Stack

| Lapisan                 | Teknologi                                                                                       |
| :---------------------- | :---------------------------------------------------------------------------------------------- |
| **Frontend**            | Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons, Plus Jakarta Sans                 |
| **Backend**             | Python 3.12, FastAPI, SQLAlchemy, Alembic, Pydantic v2, Argon2id, PyJWT, Pytest                 |
| **Database**            | PostgreSQL 16 (Supabase _Transaction Pooler_ di produksi, `postgres:16-alpine` di Docker lokal) |
| **Deployment & DevOps** | Vercel (Frontend & Serverless API), Docker & Docker Compose (_multi-stage build_)               |

---

## 2. Quick Start via Docker (Direkomendasikan)

Jika **Docker Desktop** sudah terpasang, jalankan seluruh _stack_ (PostgreSQL lokal + Backend + migrasi Alembic + _seeding_ akun demo otomatis + Frontend) hanya dengan **satu perintah**:

```bash
git clone https://github.com/ababiliqbal/rapihin.git
cd rapihin
docker compose up --build
```

Setelah seluruh layanan berstatus aktif:

- **Frontend:** `http://localhost:3000` (langsung bisa login memakai akun `demo@rapihin.app` / `DemoRapihin123!`)
- **Backend Swagger UI:** `http://localhost:8000/docs`

Untuk menghentikan kontainer dan menghapus volume database lokal:

```bash
docker compose down -v
```

> **Catatan:** Mode Docker menggunakan kontainer `postgres:16-alpine` lokal yang terisolasi dan tidak memerlukan akun Supabase atau konfigurasi `.env` tambahan.

---

## 3. Petunjuk Menjalankan Backend (Setup Manual)

### Prasyarat

- Python `3.11+` (direkomendasikan `3.12`)
- PostgreSQL `15+` (lokal atau _managed PostgreSQL_ seperti Supabase)

### Daftar Environment Variables (`backend/.env`)

Salin file templat `backend/.env.example` menjadi `backend/.env`, lalu sesuaikan nilainya (file `.env` tidak ikut diunggah ke repositori):

| Variabel                      | Wajib | Default / Contoh                                   | Keterangan                                                                                                                     |
| :---------------------------- | :---: | :------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                |  Ya   | `postgresql://user:password@host:5432/postgres`    | _Connection string_ PostgreSQL (lihat 2 opsi pengisian di bawah tabel).                                                        |
| `JWT_SECRET_KEY`              |  Ya   | `ganti-dengan-secret-key-acak-minimal-32-karakter` | Kunci rahasia penandatangan token JWT. Generate cepat via terminal: `python -c "import secrets; print(secrets.token_hex(32))"` |
| `JWT_ALGORITHM`               |  Ya   | `HS256`                                            | Algoritma _signing_ JWT. Biarkan `HS256` untuk konfigurasi standar proyek ini.                                                 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` |  Ya   | `60`                                               | Masa berlaku _access token_ JWT dalam satuan menit.                                                                            |
| `CORS_ORIGINS`                |  Ya   | `http://localhost:3000`                            | Daftar origin frontend yang diizinkan, dipisah koma tanpa _trailing slash_.                                                    |

#### Cara Mendapatkan Nilai `DATABASE_URL`

Pilih salah satu opsi berikut sesuai environment yang digunakan:

- **Opsi 1 — PostgreSQL Lokal:**
  1. Pastikan PostgreSQL berjalan di komputer dan buat database baru (misalnya bernama `rapihin`).
  2. Isi sesuai kredensial lokalmu:
     ```env
     DATABASE_URL=postgresql://postgres:<password_lokal>@localhost:5432/rapihin
     ```

- **Opsi 2 — Supabase (Managed PostgreSQL):**
  1. Buka [Supabase Dashboard](https://supabase.com/dashboard) lalu klik **New Project**:
     - Isi **Project name**, pilih **Region** terdekat (misal `Southeast Asia (Singapore)`), dan buat **Database password** yang kuat (simpan password ini).
     - Pada bagian **Data access**, **matikan (uncheck) `Enable Data API`** (backend Rapihin mengakses PostgreSQL langsung melalui SQLAlchemy, bukan klien PostgREST) dan biarkan **`Enable RLS on new tables automatically`** tetap aktif.
  2. Setelah proyek aktif, klik tombol **Connect** → pilih tab **Direct (Connection string)** → pastikan **Type** bernilai **`URI`**.
  3. Pilih **Connection Method** sesuai lingkungan:
     - **Pengembangan lokal, migrasi (`alembic`), & seeding:** Pilih **`Session pooler`** (port `5432`, mendukung jaringan IPv4—_hindari `Direct connection` jika jaringan lokal hanya mendukung IPv4_).
     - **Produksi _serverless_ (Vercel):** Pilih **`Transaction pooler`** (port `6543`) dan tambahkan `?sslmode=require` di akhir URI.
  4. Salin URI yang dihasilkan, lalu ganti `[YOUR-DATABASE-PASSWORD]` dengan password database yang dibuat pada langkah 1:
     ```env
     DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>[.pooler.supabase.com:5432/postgres?sslmode=require]
     ```
     _(Catatan: Jika password mengandung karakter khusus URI seperti `@`, `#`, `:`, `/`, atau `%`, wajib lakukan URL percent-encoding terlebih dahulu—atau gunakan password alfanumerik agar aman dari kesalahan parsing URI.)_

### Instalasi, Migrasi, Seeding & Menjalankan Server

```bash
# 1. Masuk ke direktori backend
cd backend

# 2. Buat dan aktifkan virtual environment
python -m venv .venv
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

# 3. Pasang seluruh dependensi
pip install -r requirements.txt

# 4. Salin templat environment variable dan sesuaikan nilainya
cp .env.example .env

# 5. Jalankan migrasi skema database
alembic upgrade head

# 6. (Opsional) Isi data akun demo secara idempotent
python -m scripts.seed

# 7. Jalankan server pengembangan FastAPI
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Server backend berjalan di `http://localhost:8000`.

### Menjalankan Pengujian Otomatis Backend

```bash
cd backend
pytest
```

---

## 4. Petunjuk Menjalankan Frontend (Setup Manual)

### Prasyarat

- Node.js `20+` dan npm

### Konfigurasi Environment Variables (`frontend/.env.local`)

Salin `frontend/.env.example` menjadi `frontend/.env.local`:

| Variabel              | Wajib | Keterangan                                                                                             |
| :-------------------- | :---: | :----------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` |  Ya   | Base URL backend **tanpa** `/api/v1` dan tanpa _trailing slash_. Contoh lokal: `http://localhost:8000` |

### Instalasi & Menjalankan Aplikasi

```bash
# 1. Masuk ke direktori frontend
cd frontend

# 2. Pasang dependensi
npm install

# 3. Salin templat environment variable
cp .env.example .env.local

# 4. Jalankan server pengembangan Next.js
npm run dev
```

Aplikasi frontend berjalan di `http://localhost:3000`. Untuk verifikasi _build_ produksi:

```bash
npm run build
```

---

## 5. Screenshot Tampilan Aplikasi

### Landing Page

![Landing Page Rapihin](./docs/screenshots/landing.png)

### Halaman Autentikasi (Login)

![Halaman Login Rapihin](./docs/screenshots/login.png)

### Dashboard Utama (Filter, Prioritas, Overdue & Pagination)

![Dashboard Rapihin](./docs/screenshots/dashboard.png)

### Slide-Over Detail Tugas & Activity Log

![Activity Log Drawer Rapihin](./docs/screenshots/activity-drawer.png)

### Tampilan Responsif Mobile

<p align="center">
  <img src="./docs/screenshots/mobile.png" alt="Tampilan Mobile Rapihin" width="320" />
</p>

---

## 6. Dokumentasi API

Dokumentasi lengkap beserta uji coba interaktif tersedia secara otomatis melalui **OpenAPI / Swagger UI**:

- **Produksi:** [https://rapihin-api.vercel.app/docs](https://rapihin-api.vercel.app/docs)
- **Lokal:** `http://localhost:8000/docs`

### Ringkasan Endpoint Utama

Semua endpoint bisnis berada di bawah prefix `/api/v1` dan endpoint terproteksi mewajibkan header `Authorization: Bearer <access_token>`.

| Modul          |  Method  | Endpoint                  | Auth  | Deskripsi                                                                                                       |
| :------------- | :------: | :------------------------ | :---: | :-------------------------------------------------------------------------------------------------------------- |
| **Auth**       |  `POST`  | `/api/v1/auth/register`   | Tidak | Mendaftarkan akun pengguna baru                                                                                 |
| **Auth**       |  `POST`  | `/api/v1/auth/login`      | Tidak | Autentikasi pengguna dan menerbitkan JWT                                                                        |
| **Auth**       |  `GET`   | `/api/v1/auth/me`         |  Ya   | Mengambil profil pengguna dari sesi aktif                                                                       |
| **Categories** |  `GET`   | `/api/v1/categories`      |  Ya   | Mengambil daftar kategori milik pengguna                                                                        |
| **Categories** |  `POST`  | `/api/v1/categories`      |  Ya   | Membuat kategori baru (validasi duplikat `409`)                                                                 |
| **Categories** | `PATCH`  | `/api/v1/categories/{id}` |  Ya   | Mengubah nama kategori                                                                                          |
| **Categories** | `DELETE` | `/api/v1/categories/{id}` |  Ya   | Menghapus kategori (`ON DELETE SET NULL` pada tugas)                                                            |
| **Tasks**      |  `GET`   | `/api/v1/tasks`           |  Ya   | Daftar tugas dengan filter (`status`, `priority`, `category_id`, `search`), `sort_by`, `order`, `page`, `limit` |
| **Tasks**      |  `POST`  | `/api/v1/tasks`           |  Ya   | Membuat tugas baru + mencatat log awal `CREATED`                                                                |
| **Tasks**      |  `GET`   | `/api/v1/tasks/{id}`      |  Ya   | Detail tugas lengkap beserta riwayat `task_logs`                                                                |
| **Tasks**      | `PATCH`  | `/api/v1/tasks/{id}`      |  Ya   | Memperbarui tugas + mencatat `STATUS_CHANGED` jika status berubah                                               |
| **Tasks**      | `DELETE` | `/api/v1/tasks/{id}`      |  Ya   | Menghapus tugas secara permanen                                                                                 |

---

## Struktur Direktori Proyek

```text
rapihin/
├── backend/                # FastAPI, SQLAlchemy, Alembic, Pytest, Seeder & Dockerfile
│   ├── app/                # Routers, schemas, models, services, core security
│   ├── alembic/            # Skrip migrasi database
│   ├── scripts/seed.py     # Idempotent demo data seeder
│   └── tests/              # Suite pengujian integrasi pytest
├── frontend/               # Next.js App Router, TypeScript, Tailwind CSS & Dockerfile
│   └── src/                # Pages, modular components, centralized API client, AuthContext
├── docs/screenshots/       # Aset visual dokumentasi
├── docker-compose.yml      # Orkestrasi db + backend + frontend
└── README.md
```
