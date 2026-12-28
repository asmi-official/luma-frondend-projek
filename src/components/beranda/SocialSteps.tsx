const STEPS = [
  { title: 'Hubungkan akunmu', description: 'Masuk di halaman resmi Instagram, Facebook, atau TikTok dan pilih akun yang boleh dipakai. Luma tidak meminta passwordnya.' },
  { title: 'Buat dan setujui konten', description: 'Unggah gambarmu sendiri atau minta dibuatkan AI. Periksa gambar dan captionnya sebelum tayang.' },
  { title: 'Jadwalkan', description: 'Luma memposting pada waktu pilihanmu. Akunnya bisa kamu putuskan kapan saja.' },
]

/** Says what Luma does with a connected account; Meta and TikTok reviewers read it too */
export default function SocialSteps() {
  return (
    <ol className="grid gap-8 lg:grid-cols-3 lg:gap-10">
      {STEPS.map(({ title, description }, index) => (
        <li key={title} className="flex flex-col gap-2 border-t border-[#c9cef5] pt-4">
          <h3 className="text-lg font-semibold text-[#17213a]">
            {index + 1}. {title}
          </h3>
          <p className="text-[15px] leading-[1.6] text-[#5a6577]">{description}</p>
        </li>
      ))}
    </ol>
  )
}
