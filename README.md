# LUMA Frontend

Aplikasi web LUMA (kasir, produk, inventory, pemasaran, karyawan, Chat AI): React 19, TypeScript, Vite, Tailwind, TanStack Query.

## Mulai cepat

```bash
npm install
npm run dev        # VITE_API_BASE_URL = alamat backend berakhiran /api (bawaan: /api)
npm run build
npm test
npm run lint
```

## Struktur folder

```
src/
├── api/          # Satu file per sumber data backend: fungsi request + hook TanStack Query
├── pages/        # Satu folder per halaman: list.tsx, create.tsx, update.tsx, types.ts
├── components/
│   ├── global/   # Komponen yang dipakai banyak halaman (tabel, drawer, filter, pagination)
│   └── <fitur>/  # Komponen dan hook milik satu fitur
├── hooks/        # Hook umum (cabang aktif, pagination, ukuran layar)
├── lib/          # Axios, akses menu, query filter
├── store/        # State global (zustand)
├── utils/        # Fungsi kecil tanpa React
└── icon/         # Ikon SVG
```

## API integrasi

Owner menghubungkan aplikasi luar ke data usahanya lewat x-api-key. Aturan key dan isi salinan usahanya ada di README backend, bagian API integrasi.

| Bagian | Lokasi |
|---|---|
| Profil → **API Integrasi**: buat key (**Uji coba** atau **Data asli**), cabut, **Salin Ulang Data** | `components/profil/api/`, `api/apiKeys.ts` |
| Dokumentasi untuk developer luar, terbuka tanpa login di `/dokumentasi-api` | `pages/dokumentasi-api/`, `components/dokumentasi-api/` |
| **Konsultasi via WhatsApp**: nomor tujuan dan isi pesannya | `lib/consultation.ts` |

Endpoint yang baru dibuka untuk key di backend juga ditambahkan ke `components/dokumentasi-api/endpoints.ts`.

Aturan penulisan kode ada di `CLAUDE.md`.
