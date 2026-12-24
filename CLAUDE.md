# luma-frontend

Struktur folder dan cara menjalankan ada di `README.md`. Aturan ini berlaku untuk semua yang menulis kode di sini, manusia maupun AI.

## Pola

- Halaman (`pages/`) menyusun komponen dan memegang state halaman. Tampilan besar dipecah ke `components/<fitur>/`, logikanya ke hook `use...`.
- Semua request lewat `src/api/`, dipakai sebagai hook TanStack Query. Komponen tidak memanggil axios langsung.
- Pakai komponen `components/global` sebelum membuat baru: `ListToolbar`, `FilterDropdown`, `Pagination`, `DrawerPanel`, `DialogPanel`, `ResponsiveList`, `EmptyState`, `StatusPill`.
- Daftar memakai `usePagedQuery` + `usePageSize`. Data per cabang memakai `useActiveBranch`.
- Menu baru didaftarkan di `lib/menuAccess.ts`.

## Aturan

- Satu komponen satu tugas. Kalau lewat sekitar 200 baris, pecah. Jangan menambah panjang file yang sudah panjang.
- Teks untuk pengguna berbahasa Indonesia, komentar kode berbahasa Inggris dan menjelaskan alasan.
- Setiap tampilan dicek di lebar 360px dan laptop.
- Hapus `console.log` dan kode yang tidak dipakai.

## Sebelum PR

`npm run build && npm test && npm run lint`
