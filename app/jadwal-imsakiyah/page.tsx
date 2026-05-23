import type { Metadata } from "next";
import {
  getImsakiyahProvinces,
  getImsakiyahCities,
  getImsakiyahConfig,
  getImsakiyahSchedule
} from "../../lib/cms";
import ImsakiyahFilter from "./filter";

type Props = {
  searchParams: Promise<{ provinsi?: string; kabkota?: string }>;
};

export const metadata: Metadata = {
  title: "Jadwal Imsakiyah dan Buka Puasa",
  description: "Jadwal imsakiyah, subuh, terbit, dhuha, dzuhur, ashar, maghrib, dan isya untuk kota pilihan.",
  alternates: {
    canonical: "/jadwal-imsakiyah"
  },
  openGraph: {
    title: "Jadwal Imsakiyah dan Buka Puasa",
    description: "Lihat jadwal imsakiyah dan waktu sholat harian per kota.",
    url: "/jadwal-imsakiyah"
  }
};

function formatDayDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

export default async function ImsakiyahPage({ searchParams }: Props) {
  const { provinsi, kabkota } = await searchParams;
  const [config, provinces] = await Promise.all([getImsakiyahConfig(), getImsakiyahProvinces()]);

  const activeProvinsi = provinsi && provinces.includes(provinsi) ? provinsi : config.defaultCitySlug;
  const cities = await getImsakiyahCities(activeProvinsi);
  const cityNames = cities.map((c) => c.cityName);
  const activeKabkota =
    kabkota && cityNames.includes(kabkota) ? kabkota : cityNames[0] ?? config.defaultCityName;

  const schedule = await getImsakiyahSchedule(activeProvinsi, activeKabkota);

  return (
    <main className="container page-shell">
      <section className="imsak-page-hero">
        <h1>{config.title} {new Date().getFullYear()}</h1>
        <p>Jadwal imsakiyah dan waktu sholat harian untuk {schedule.cityName} dan sekitarnya.</p>

        <ImsakiyahFilter
          provinces={provinces}
          initialProvince={activeProvinsi}
          cities={cityNames}
          initialCity={activeKabkota}
        />
      </section>

      <section className="imsak-table-wrap" aria-label="Tabel Jadwal Imsakiyah">
        <table className="imsak-table">
          <thead>
            <tr>
              <th>Hari / Tanggal</th>
              <th>Imsak</th>
              <th>Subuh</th>
              <th>Terbit</th>
              <th>Dhuha</th>
              <th>Dzuhur</th>
              <th>Ashar</th>
              <th>Maghrib</th>
              <th>Isya</th>
            </tr>
          </thead>
          <tbody>
            {schedule.entries.map((item) => (
              <tr key={`${schedule.citySlug}-${item.scheduleDate}`}>
                <td>{formatDayDate(item.scheduleDate)}</td>
                <td>{item.imsak}</td>
                <td>{item.subuh}</td>
                <td>{item.terbit}</td>
                <td>{item.dhuha}</td>
                <td>{item.dzuhur}</td>
                <td>{item.ashar}</td>
                <td className="highlight-time">{item.maghrib}</td>
                <td>{item.isya}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="imsak-content">
        <h2>Jadwal Imsakiyah {schedule.cityName} Ramadhan 2026</h2>
        <p>
          Simpan halaman ini untuk akses cepat jadwal imsakiyah dan waktu berbuka harian. Data disiapkan untuk
          membantu perencanaan ibadah selama Ramadhan dengan format yang ringkas dan mudah dibaca.
        </p>
        <p>
          Batas waktu sholat perlu diperhatikan agar ibadah terlaksana tepat waktu. Pastikan jadwal mengikuti wilayah
          kota yang dipilih karena perbedaan menit antar wilayah dapat terjadi.
        </p>
        <ul>
          <li>Subuh: dimulai sejak fajar shadiq hingga terbit matahari.</li>
          <li>Dzuhur: ketika matahari tergelincir hingga masuk waktu ashar.</li>
          <li>Ashar: dari akhir waktu dzuhur hingga menjelang maghrib.</li>
          <li>Maghrib: ketika matahari terbenam, menjadi penanda waktu berbuka puasa.</li>
          <li>Isya: setelah hilangnya mega merah sampai masuk waktu subuh.</li>
        </ul>
        <small>Sumber: {config.source}</small>
      </section>
    </main>
  );
}
