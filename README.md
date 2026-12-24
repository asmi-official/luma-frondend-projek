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

Aturan penulisan kode ada di `CLAUDE.md`.
