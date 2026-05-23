"use client";

import { useState } from "react";

type Props = {
  provinces: string[];
  initialProvince: string;
  cities: string[];
  initialCity: string;
};

export default function ImsakiyahFilter({
  provinces,
  initialProvince,
  cities,
  initialCity
}: Props) {
  const [province, setProvince] = useState(initialProvince);
  const [cityList, setCityList] = useState<string[]>(cities);
  const [city, setCity] = useState(initialCity);

  async function handleProvinceChange(next: string) {
    setProvince(next);
    try {
      const res = await fetch(`/api/imsakiyah/cities?provinsi=${encodeURIComponent(next)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { name: string }[];
      const names = data.map((d) => d.name);
      if (names.length > 0) {
        setCityList(names);
        setCity(names[0]);
      } else {
        setCityList([]);
        setCity("");
      }
    } catch {
      // ignore
    }
  }

  return (
    <form className="imsak-filter" method="get" action="/jadwal-imsakiyah">
      <select
        name="provinsi"
        value={province}
        aria-label="Pilih Provinsi"
        onChange={(e) => handleProvinceChange(e.target.value)}
      >
        {provinces.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <select
        name="kabkota"
        value={city}
        aria-label="Pilih Kabupaten/Kota"
        onChange={(e) => setCity(e.target.value)}
      >
        {cityList.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <button type="submit">Tampilkan</button>
    </form>
  );
}

