/*
 * Tropical Weather Card for Home Assistant
 * https://github.com/mb26-dev/ha-tropical-weather
 * A weather card built for the tropics: monsoon, heat, cyclones, thunderstorms,
 * tides and what the weather means for your day. MIT License.
 */
const TWC_VERSION = "1.13.0";

// ---------- Translations ----------
// Compact source: every language lists its strings in the order of the *_KEYS arrays below.
// Missing keys fall back to English. Placeholders: {p} {t} {h} {m} {n} {d} {e}
const I18N_KEYS = {
  cond: ["clear-night", "cloudy", "exceptional", "fog", "hail", "lightning", "lightning-rainy", "partlycloudy", "pouring", "rainy", "snowy", "snowy-rainy", "sunny", "windy", "windy-variant", "tropical-monsoon", "tropical-heat", "tropical-cyclone"],
  heat: ["comfortable", "normal", "hot", "danger", "extreme_danger", "caution", "extreme_caution"],
  dew: ["dry", "comfortable", "slightly_humid", "humid", "oppressive"],
  uv: ["low", "moderate", "high", "very_high", "extreme"],
  trend: ["steady", "falling", "falling_fast", "rising", "rising_fast"],
  tab: ["hourly", "daily", "tide", "sources", "radar"],
  extra: ["paws", "paws_ok", "paws_hot", "paws_danger", "walk_from", "best_time", "none_today", "laundry", "dries_until", "dries_all_day", "laundry_bad", "tomorrow", "mosquitoes", "bites", "storm_approach", "storm_away", "storm_steady", "stay_inside", "bites_now", "next_peak", "warning", "valid_until", "sev_extreme", "sev_severe", "sev_moderate", "sev_minor", "more_alerts", "details", "models_agree", "showers_possible", "dengue", "dg_low", "dg_normal", "dg_elevated", "dg_high", "src_gauge", "src_light", "src_camera", "src_model", "beach", "waves", "breeding", "nc_from", "nc_now", "nc_hour", "flood", "fl_saturated", "fl_heavy", "fl_very_heavy", "fl_past", "fl_next", "fl_fc_only", "fl_offline", "fl_thresholds", "activity", "wb_low", "wb_caution", "wb_high", "wb_extreme", "wb_under", "indoor", "in_open", "in_closed", "in_same", "in_until", "in_long", "in_ac", "in_hotter", "in_humid", "in_window", "in_dew", "in_dp", "mold", "mold_hours", "air", "aq_good", "aq_moderate", "aq_usg", "aq_unhealthy", "aq_very", "aq_hazardous", "aq_haze", "aq_sensitive", "aq_bad", "in_air", "sp_title", "sp_burn", "sp_none", "sp_uvskin", "sp_min", "sp_hrs", "sp_safe", "sp_after", "sp_low", "sp_reapply", "sp_no_uv", "sp_no_now", "sp_no_fc", "sp_tip"],
  flat: ["loading", "no_rain", "rain_now", "rain_from", "until", "approx", "beyond_24h", "peak", "temperature", "wind", "humidity", "pressure", "measured", "local", "agree", "now", "today", "rain_probability", "gust", "no_tide", "rising", "falling", "high", "low", "high_tide", "low_tide", "entity_missing", "weather", "daylight_left", "to_sunrise", "sources_note", "feels_like", "heat_index", "mugginess", "uv_max", "lightning", "from", "strikes", "none_nearby", "sea", "water_temp", "tide", "km_away", "to_the", "radar_error", "next_24h", "max"],
};

const I18N_SRC = {
  en: {
    cond: ["Clear night", "Cloudy", "Severe weather", "Fog", "Hail", "Thunderstorm", "Thunderstorm with rain", "Partly cloudy", "Heavy rain", "Rain", "Snow", "Sleet", "Sunny", "Windy", "Windy, cloudy", "Monsoon downpour", "Tropical heat", "Tropical cyclone"],
    heat: ["Comfortable", "Normal", "Hot", "Danger", "Extreme danger", "Caution", "Extreme caution"],
    dew: ["Dry", "Comfortable", "Slightly humid", "Humid", "Oppressive"],
    uv: ["Low", "Moderate", "High", "Very high", "Extreme"],
    trend: ["Steady", "Falling", "Falling fast", "Rising", "Rising fast"],
    tab: ["Hourly", "8 days", "Tides", "Sources", "Radar"],
    bft: ["Calm", "Light air", "Light breeze", "Gentle breeze", "Moderate breeze", "Fresh breeze", "Strong breeze", "Near gale", "Gale", "Strong gale", "Storm", "Violent storm", "Hurricane"],
    flat: ["Loading forecast …", "No rain expected · next 12 h max {p} %", "Rain likely now", "Rain from {t}", "until {t}", "approx. {t}", "beyond 24 h", "peak {p} %", "Temperature", "Wind", "Humidity", "Pressure", "measured", "Local", "agree", "Now", "Today", "Rain probability", "Gust", "No tide entity configured (tide:).", "rising", "falling", "High", "Low", "High tide", "Low tide", "Entity {e} not found", "Weather", "{h} h {m} min daylight left", "{h} h {m} min to sunrise", "Grey dots = weather models, gold = your own sensor. \"agree\" means all values are within tolerance.", "Feels like", "Heat index", "Mugginess", "UV max today", "Lightning", "from {d}", "{n} strikes", "None nearby", "Sea", "Water temp", "Tide", "{d} km away", "to the {d}", "Radar card could not be loaded", "Next 24 h", "max"],
  },
  de: {
    cond: ["Klare Nacht", "Bewölkt", "Unwetter", "Nebel", "Hagel", "Gewitter", "Gewitter mit Regen", "Teilweise bewölkt", "Starkregen", "Regen", "Schnee", "Schneeregen", "Sonnig", "Windig", "Windig, bewölkt", "Monsun-Regenguss", "Tropische Hitze", "Tropischer Wirbelsturm"],
    heat: ["Angenehm", "Normal", "Heiß", "Gefahr", "Extreme Gefahr", "Vorsicht", "Erhöhte Vorsicht"],
    dew: ["Trocken", "Angenehm", "Leicht schwül", "Schwül", "Drückend"],
    uv: ["Niedrig", "Mäßig", "Hoch", "Sehr hoch", "Extrem"],
    trend: ["Stabil", "Fallend", "Stark fallend", "Steigend", "Stark steigend"],
    tab: ["Stündlich", "8 Tage", "Gezeiten", "Quellen", "Radar"],
    bft: ["Windstille", "Leiser Zug", "Leichte Brise", "Schwache Brise", "Mäßige Brise", "Frische Brise", "Starker Wind", "Steifer Wind", "Stürmischer Wind", "Sturm", "Schwerer Sturm", "Orkanartiger Sturm", "Orkan"],
    flat: ["Vorhersage wird geladen …", "Kein Regen erwartet · nächste 12 h max. {p} %", "Jetzt Regen wahrscheinlich", "Regen ab {t}", "bis {t}", "ca. {t}", "über 24 h hinaus", "Spitze {p} %", "Temperatur", "Wind", "Luftfeuchte", "Luftdruck", "gemessen", "Lokal", "einig", "Jetzt", "Heute", "Regenwahrscheinlichkeit", "Böen", "Keine Gezeiten-Entität konfiguriert (tide:).", "steigend", "fallend", "Flut", "Ebbe", "Hochwasser", "Niedrigwasser", "Entität {e} nicht gefunden", "Wetter", "noch {h} h {m} min Tageslicht", "{h} h {m} min bis Sonnenaufgang", "Graue Punkte = Wettermodelle, gold = dein eigener Sensor. „einig“ heißt: alle Werte liegen innerhalb der Toleranz.", "Gefühlt", "Hitzeindex", "Schwüle", "UV max. heute", "Blitze", "aus {d}", "{n} Einschläge", "Keine in der Nähe", "Meer", "Wassertemperatur", "Gezeiten", "{d} km entfernt", "Richtung {d}", "Radarkarte konnte nicht geladen werden", "Nächste 24 h", "max."],
  },
  th: {
    cond: ["ท้องฟ้าแจ่มใส (กลางคืน)", "มีเมฆมาก", "สภาพอากาศรุนแรง", "หมอก", "ลูกเห็บ", "พายุฝนฟ้าคะนอง", "ฝนฟ้าคะนอง", "มีเมฆบางส่วน", "ฝนตกหนัก", "ฝนตก", "หิมะ", "ฝนปนหิมะ", "แดดออก", "ลมแรง", "ลมแรง มีเมฆ", "ฝนมรสุม", "ร้อนจัด", "พายุหมุนเขตร้อน"],
    heat: ["สบาย", "ปกติ", "ร้อน", "อันตราย", "อันตรายมาก", "ระวัง", "ระวังมาก"],
    dew: ["แห้ง", "สบาย", "ชื้นเล็กน้อย", "ชื้น", "อบอ้าว"],
    uv: ["ต่ำ", "ปานกลาง", "สูง", "สูงมาก", "รุนแรง"],
    trend: ["คงที่", "ลดลง", "ลดลงเร็ว", "เพิ่มขึ้น", "เพิ่มขึ้นเร็ว"],
    tab: ["รายชั่วโมง", "8 วัน", "น้ำขึ้นน้ำลง", "แหล่งข้อมูล", "เรดาร์"],
    bft: ["ลมสงบ", "ลมเบา", "ลมอ่อน", "ลมโชย", "ลมปานกลาง", "ลมแรงพอควร", "ลมแรง", "ลมแรงมาก", "ลมพายุ", "ลมพายุแรง", "พายุ", "พายุรุนแรง", "พายุเฮอริเคน"],
    flat: ["กำลังโหลดพยากรณ์ …", "ไม่มีฝน · 12 ชม. ข้างหน้า สูงสุด {p} %", "มีโอกาสฝนตกตอนนี้", "ฝนตั้งแต่ {t}", "ถึง {t}", "ประมาณ {t}", "เกิน 24 ชม.", "สูงสุด {p} %", "อุณหภูมิ", "ลม", "ความชื้น", "ความกดอากาศ", "วัดจริง", "ในพื้นที่", "ตรงกัน", "ตอนนี้", "วันนี้", "โอกาสฝน", "ลมกระโชก", "ยังไม่ได้ตั้งค่าเอนทิตีน้ำขึ้นน้ำลง (tide:)", "กำลังขึ้น", "กำลังลง", "น้ำขึ้น", "น้ำลง", "น้ำขึ้นสูงสุด", "น้ำลงต่ำสุด", "ไม่พบเอนทิตี {e}", "สภาพอากาศ", "เหลือแสงกลางวัน {h} ชม. {m} นาที", "อีก {h} ชม. {m} นาที พระอาทิตย์ขึ้น", "จุดสีเทา = แบบจำลองสภาพอากาศ สีทอง = เซ็นเซอร์ของคุณ \"ตรงกัน\" หมายถึงทุกค่าอยู่ในเกณฑ์ที่ยอมรับได้", "รู้สึกเหมือน", "ดัชนีความร้อน", "ความอบอ้าว", "UV สูงสุดวันนี้", "ฟ้าผ่า", "จาก {d}", "{n} ครั้ง", "ไม่มีในบริเวณใกล้เคียง", "ทะเล", "อุณหภูมิน้ำ", "น้ำขึ้นน้ำลง", "ห่าง {d} กม.", "ทิศ {d}", "โหลดการ์ดเรดาร์ไม่ได้", "24 ชม. ข้างหน้า", "สูงสุด"],
  },
  vi: {
    cond: ["Trời quang (đêm)", "Nhiều mây", "Thời tiết khắc nghiệt", "Sương mù", "Mưa đá", "Dông", "Dông kèm mưa", "Có mây rải rác", "Mưa lớn", "Mưa", "Tuyết", "Mưa tuyết", "Nắng", "Có gió", "Có gió, nhiều mây", "Mưa gió mùa", "Nắng nóng nhiệt đới", "Bão nhiệt đới"],
    heat: ["Dễ chịu", "Bình thường", "Nóng", "Nguy hiểm", "Cực kỳ nguy hiểm", "Thận trọng", "Hết sức thận trọng"],
    dew: ["Khô", "Dễ chịu", "Hơi ẩm", "Ẩm", "Oi bức"],
    uv: ["Thấp", "Trung bình", "Cao", "Rất cao", "Cực độ"],
    trend: ["Ổn định", "Giảm", "Giảm nhanh", "Tăng", "Tăng nhanh"],
    tab: ["Theo giờ", "8 ngày", "Thủy triều", "Nguồn", "Radar"],
    bft: ["Lặng gió", "Gió rất nhẹ", "Gió nhẹ", "Gió nhẹ vừa", "Gió vừa", "Gió khá mạnh", "Gió mạnh", "Gió rất mạnh", "Gió bão", "Bão", "Bão mạnh", "Bão rất mạnh", "Siêu bão"],
    flat: ["Đang tải dự báo …", "Không có mưa · 12 giờ tới tối đa {p} %", "Có thể mưa ngay bây giờ", "Mưa từ {t}", "đến {t}", "khoảng {t}", "quá 24 giờ", "cao nhất {p} %", "Nhiệt độ", "Gió", "Độ ẩm", "Áp suất", "đo thực tế", "Tại chỗ", "khớp", "Bây giờ", "Hôm nay", "Khả năng mưa", "Gió giật", "Chưa cấu hình thực thể thủy triều (tide:).", "đang lên", "đang xuống", "Đỉnh triều", "Chân triều", "Triều lên", "Triều xuống", "Không tìm thấy thực thể {e}", "Thời tiết", "còn {h} giờ {m} phút ánh sáng", "{h} giờ {m} phút nữa mặt trời mọc", "Chấm xám = mô hình thời tiết, vàng = cảm biến của bạn. \"khớp\" nghĩa là mọi giá trị nằm trong sai số cho phép.", "Cảm giác như", "Chỉ số nhiệt", "Độ oi bức", "UV cao nhất hôm nay", "Sét", "từ {d}", "{n} lần sét", "Không có gần đây", "Biển", "Nhiệt độ nước", "Thủy triều", "cách {d} km", "về phía {d}", "Không tải được thẻ radar", "24 giờ tới", "tối đa"],
  },
  id: {
    cond: ["Cerah (malam)", "Berawan", "Cuaca ekstrem", "Kabut", "Hujan es", "Badai petir", "Badai petir disertai hujan", "Berawan sebagian", "Hujan lebat", "Hujan", "Salju", "Hujan salju", "Cerah", "Berangin", "Berangin, berawan", "Hujan monsun", "Panas tropis", "Siklon tropis"],
    heat: ["Nyaman", "Normal", "Panas", "Bahaya", "Sangat berbahaya", "Waspada", "Sangat waspada"],
    dew: ["Kering", "Nyaman", "Agak lembap", "Lembap", "Gerah"],
    uv: ["Rendah", "Sedang", "Tinggi", "Sangat tinggi", "Ekstrem"],
    trend: ["Stabil", "Turun", "Turun cepat", "Naik", "Naik cepat"],
    tab: ["Per jam", "8 hari", "Pasang surut", "Sumber", "Radar"],
    bft: ["Tenang", "Angin sangat lemah", "Angin lemah", "Angin pelan", "Angin sedang", "Angin segar", "Angin kuat", "Angin sangat kuat", "Angin ribut", "Angin ribut kuat", "Badai", "Badai hebat", "Topan"],
    flat: ["Memuat prakiraan …", "Tidak ada hujan · 12 jam ke depan maks. {p} %", "Kemungkinan hujan sekarang", "Hujan mulai {t}", "sampai {t}", "sekitar {t}", "lebih dari 24 jam", "puncak {p} %", "Suhu", "Angin", "Kelembapan", "Tekanan udara", "terukur", "Lokal", "sesuai", "Sekarang", "Hari ini", "Peluang hujan", "Embusan", "Entitas pasang surut belum diatur (tide:).", "naik", "turun", "Pasang", "Surut", "Air pasang", "Air surut", "Entitas {e} tidak ditemukan", "Cuaca", "{h} j {m} mnt siang tersisa", "{h} j {m} mnt menuju matahari terbit", "Titik abu-abu = model cuaca, emas = sensor Anda sendiri. \"sesuai\" berarti semua nilai dalam batas toleransi.", "Terasa seperti", "Indeks panas", "Kegerahan", "UV maks. hari ini", "Petir", "dari {d}", "{n} sambaran", "Tidak ada di sekitar", "Laut", "Suhu air", "Pasang surut", "{d} km jauhnya", "ke arah {d}", "Kartu radar tidak dapat dimuat", "24 jam ke depan", "maks."],
  },
  ms: {
    cond: ["Cerah (malam)", "Mendung", "Cuaca ekstrem", "Kabus", "Hujan batu", "Ribut petir", "Ribut petir dengan hujan", "Sebahagian berawan", "Hujan lebat", "Hujan", "Salji", "Hujan salji", "Cerah", "Berangin", "Berangin, berawan", "Hujan monsun", "Panas tropika", "Siklon tropika"],
    heat: ["Selesa", "Biasa", "Panas", "Bahaya", "Amat berbahaya", "Berhati-hati", "Amat berhati-hati"],
    dew: ["Kering", "Selesa", "Agak lembap", "Lembap", "Bahang"],
    uv: ["Rendah", "Sederhana", "Tinggi", "Sangat tinggi", "Melampau"],
    trend: ["Stabil", "Menurun", "Menurun pantas", "Meningkat", "Meningkat pantas"],
    tab: ["Setiap jam", "8 hari", "Pasang surut", "Sumber", "Radar"],
    bft: ["Tenang", "Angin sangat perlahan", "Angin perlahan", "Angin lembut", "Angin sederhana", "Angin segar", "Angin kuat", "Angin sangat kuat", "Angin ribut", "Ribut kuat", "Ribut", "Ribut dahsyat", "Taufan"],
    flat: ["Memuatkan ramalan …", "Tiada hujan dijangka · 12 jam akan datang maks. {p} %", "Kemungkinan hujan sekarang", "Hujan dari {t}", "hingga {t}", "kira-kira {t}", "melebihi 24 jam", "puncak {p} %", "Suhu", "Angin", "Kelembapan", "Tekanan udara", "diukur", "Tempatan", "sepadan", "Sekarang", "Hari ini", "Kebarangkalian hujan", "Tiupan", "Entiti pasang surut belum ditetapkan (tide:).", "naik", "turun", "Pasang", "Surut", "Air pasang", "Air surut", "Entiti {e} tidak dijumpai", "Cuaca", "{h} j {m} min siang lagi", "{h} j {m} min ke matahari terbit", "Titik kelabu = model cuaca, emas = sensor anda sendiri. \"sepadan\" bermaksud semua nilai dalam had toleransi.", "Terasa seperti", "Indeks haba", "Kebahangan", "UV maks. hari ini", "Kilat", "dari {d}", "{n} panahan", "Tiada berdekatan", "Laut", "Suhu air", "Pasang surut", "{d} km jauhnya", "ke arah {d}", "Kad radar tidak dapat dimuatkan", "24 jam akan datang", "maks."],
  },
  fil: {
    cond: ["Maaliwalas na gabi", "Maulap", "Matinding panahon", "Hamog", "Graniso", "Kulog at kidlat", "Kulog, kidlat at ulan", "Bahagyang maulap", "Malakas na ulan", "Ulan", "Niyebe", "Ulan na may niyebe", "Maaraw", "Mahangin", "Mahangin at maulap", "Ulan ng habagat", "Matinding init", "Bagyo"],
    heat: ["Komportable", "Normal", "Mainit", "Mapanganib", "Labis na mapanganib", "Mag-ingat", "Labis na pag-iingat"],
    dew: ["Tuyo", "Komportable", "Medyo maalinsangan", "Maalinsangan", "Napakaalinsangan"],
    uv: ["Mababa", "Katamtaman", "Mataas", "Napakataas", "Matindi"],
    trend: ["Matatag", "Bumababa", "Mabilis bumaba", "Tumataas", "Mabilis tumaas"],
    tab: ["Bawat oras", "8 araw", "Taog at kati", "Pinagmulan", "Radar"],
    bft: ["Kalmado", "Napakahinang hangin", "Mahinang simoy", "Banayad na simoy", "Katamtamang simoy", "Sariwang simoy", "Malakas na simoy", "Halos unos", "Unos", "Malakas na unos", "Bagyo", "Matinding bagyo", "Super bagyo"],
    flat: ["Kinukuha ang forecast …", "Walang inaasahang ulan · susunod na 12 oras max {p} %", "Malamang umulan ngayon", "Ulan mula {t}", "hanggang {t}", "mga {t}", "lampas 24 oras", "rurok {p} %", "Temperatura", "Hangin", "Halumigmig", "Presyon", "nasukat", "Lokal", "tugma", "Ngayon", "Ngayong araw", "Tsansa ng ulan", "Bugso", "Walang naka-configure na tide entity (tide:).", "tumataas", "bumababa", "Taog", "Kati", "Taog", "Kati", "Hindi nakita ang entity {e}", "Panahon", "{h} h {m} min na liwanag pa", "{h} h {m} min bago sumikat ang araw", "Abong tuldok = mga weather model, ginto = sarili mong sensor. Ang \"tugma\" ay nangangahulugang pasok sa tolerance ang lahat ng halaga.", "Pakiramdam ay", "Heat index", "Alinsangan", "Pinakamataas na UV ngayon", "Kidlat", "mula {d}", "{n} tama", "Wala sa malapit", "Dagat", "Temperatura ng tubig", "Taog at kati", "{d} km ang layo", "sa {d}", "Hindi ma-load ang radar card", "Susunod na 24 oras", "max"],
  },
  km: {
    cond: ["មេឃស្រឡះពេលយប់", "មានពពកច្រើន", "អាកាសធាតុធ្ងន់ធ្ងរ", "អ័ព្ទ", "ព្រឹល", "ផ្គររន្ទះ", "ផ្គររន្ទះ និងភ្លៀង", "មានពពកខ្លះ", "ភ្លៀងខ្លាំង", "ភ្លៀង", "ព្រិល", "ភ្លៀងលាយព្រិល", "មានពន្លឺថ្ងៃ", "មានខ្យល់", "មានខ្យល់ និងពពក", "ភ្លៀងមូសុង", "កំដៅត្រូពិច", "ព្យុះត្រូពិច"],
    heat: ["ស្រួល", "ធម្មតា", "ក្ដៅ", "គ្រោះថ្នាក់", "គ្រោះថ្នាក់ខ្លាំង", "ប្រុងប្រយ័ត្ន", "ប្រុងប្រយ័ត្នខ្ពស់"],
    dew: ["ស្ងួត", "ស្រួល", "សើមបន្តិច", "សើម", "ហប់"],
    uv: ["ទាប", "មធ្យម", "ខ្ពស់", "ខ្ពស់ណាស់", "ខ្លាំងបំផុត"],
    trend: ["ថេរ", "កំពុងធ្លាក់", "ធ្លាក់លឿន", "កំពុងឡើង", "ឡើងលឿន"],
    tab: ["តាមម៉ោង", "8 ថ្ងៃ", "ជំនោរ", "ប្រភព", "រ៉ាដា"],
    bft: ["គ្មានខ្យល់", "ខ្យល់ស្រាលបំផុត", "ខ្យល់ស្រាល", "ខ្យល់រំភើយ", "ខ្យល់មធ្យម", "ខ្យល់ស្រស់", "ខ្យល់ខ្លាំង", "ខ្យល់ខ្លាំងណាស់", "ខ្យល់ព្យុះ", "ខ្យល់ព្យុះខ្លាំង", "ព្យុះ", "ព្យុះខ្លាំង", "ព្យុះកម្រិតខ្ពស់បំផុត"],
    flat: ["កំពុងផ្ទុកការព្យាករ …", "គ្មានភ្លៀង · 12 ម៉ោងខាងមុខ អតិបរមា {p} %", "អាចភ្លៀងឥឡូវនេះ", "ភ្លៀងចាប់ពី {t}", "ដល់ {t}", "ប្រហែល {t}", "លើស 24 ម៉ោង", "ខ្ពស់បំផុត {p} %", "សីតុណ្ហភាព", "ខ្យល់", "សំណើម", "សម្ពាធខ្យល់", "វាស់ផ្ទាល់", "មូលដ្ឋាន", "ស៊ីគ្នា", "ឥឡូវ", "ថ្ងៃនេះ", "ឱកាសភ្លៀង", "ខ្យល់បក់ខ្លាំង", "មិនទាន់កំណត់ entity ជំនោរ (tide:)។", "កំពុងឡើង", "កំពុងស្រក", "ទឹកឡើង", "ទឹកស្រក", "ទឹកឡើងខ្ពស់", "ទឹកស្រកទាប", "រកមិនឃើញ entity {e}", "អាកាសធាតុ", "នៅសល់ពន្លឺថ្ងៃ {h} ម៉ោង {m} នាទី", "{h} ម៉ោង {m} នាទីទៀតថ្ងៃរះ", "ចំណុចប្រផេះ = គំរូអាកាសធាតុ, មាស = ឧបករណ៍ចាប់សញ្ញារបស់អ្នក។ \"ស៊ីគ្នា\" មានន័យថាតម្លៃទាំងអស់ស្ថិតក្នុងកម្រិតអនុញ្ញាត។", "អារម្មណ៍ដូច", "សន្ទស្សន៍កំដៅ", "ភាពហប់", "UV ខ្ពស់បំផុតថ្ងៃនេះ", "រន្ទះ", "ពី {d}", "{n} ដង", "គ្មាននៅជិត", "សមុទ្រ", "សីតុណ្ហភាពទឹក", "ជំនោរ", "ចម្ងាយ {d} គម", "ទិស {d}", "មិនអាចផ្ទុកកាតរ៉ាដាបាន", "24 ម៉ោងខាងមុខ", "អតិបរមា"],
  },
  lo: {
    cond: ["ທ້ອງຟ້າແຈ່ມໃສ (ກາງຄືນ)", "ມີເມກຫຼາຍ", "ສະພາບອາກາດຮຸນແຮງ", "ໝອກ", "ໝາກເຫັບ", "ພາຍຸຟ້າຮ້ອງ", "ພາຍຸຟ້າຮ້ອງມີຝົນ", "ມີເມກບາງສ່ວນ", "ຝົນຕົກໜັກ", "ຝົນຕົກ", "ຫິມະ", "ຝົນປົນຫິມະ", "ແດດອອກ", "ລົມແຮງ", "ລົມແຮງ ມີເມກ", "ຝົນມໍລະສຸມ", "ຮ້ອນຈັດ", "ພາຍຸໝູນເຂດຮ້ອນ"],
    heat: ["ສະບາຍ", "ປົກກະຕິ", "ຮ້ອນ", "ອັນຕະລາຍ", "ອັນຕະລາຍຫຼາຍ", "ລະວັງ", "ລະວັງຫຼາຍ"],
    dew: ["ແຫ້ງ", "ສະບາຍ", "ຊຸ່ມເລັກນ້ອຍ", "ຊຸ່ມ", "ອົບເອົ້າ"],
    uv: ["ຕ່ຳ", "ປານກາງ", "ສູງ", "ສູງຫຼາຍ", "ຮຸນແຮງ"],
    trend: ["ຄົງທີ່", "ຫຼຸດລົງ", "ຫຼຸດລົງໄວ", "ເພີ່ມຂຶ້ນ", "ເພີ່ມຂຶ້ນໄວ"],
    tab: ["ລາຍຊົ່ວໂມງ", "8 ມື້", "ນ້ຳຂຶ້ນນ້ຳລົງ", "ແຫຼ່ງຂໍ້ມູນ", "ເຣດາ"],
    bft: ["ລົມສະຫງົບ", "ລົມອ່ອນຫຼາຍ", "ລົມອ່ອນ", "ລົມພັດເບົາ", "ລົມປານກາງ", "ລົມຂ້ອນຂ້າງແຮງ", "ລົມແຮງ", "ລົມແຮງຫຼາຍ", "ລົມພາຍຸ", "ລົມພາຍຸແຮງ", "ພາຍຸ", "ພາຍຸຮຸນແຮງ", "ພາຍຸເຮີຣິເຄນ"],
    flat: ["ກຳລັງໂຫຼດການພະຍາກອນ …", "ບໍ່ມີຝົນ · 12 ຊມ. ຂ້າງໜ້າ ສູງສຸດ {p} %", "ອາດມີຝົນຕອນນີ້", "ຝົນຕັ້ງແຕ່ {t}", "ຮອດ {t}", "ປະມານ {t}", "ເກີນ 24 ຊມ.", "ສູງສຸດ {p} %", "ອຸນຫະພູມ", "ລົມ", "ຄວາມຊຸ່ມ", "ຄວາມກົດອາກາດ", "ວັດແທກຈິງ", "ທ້ອງຖິ່ນ", "ກົງກັນ", "ຕອນນີ້", "ມື້ນີ້", "ໂອກາດຝົນ", "ລົມກະໂຊກ", "ຍັງບໍ່ໄດ້ຕັ້ງຄ່າ entity ນ້ຳຂຶ້ນນ້ຳລົງ (tide:).", "ກຳລັງຂຶ້ນ", "ກຳລັງລົງ", "ນ້ຳຂຶ້ນ", "ນ້ຳລົງ", "ນ້ຳຂຶ້ນສູງສຸດ", "ນ້ຳລົງຕ່ຳສຸດ", "ບໍ່ພົບ entity {e}", "ສະພາບອາກາດ", "ເຫຼືອແສງກາງເວັນ {h} ຊມ. {m} ນາທີ", "ອີກ {h} ຊມ. {m} ນາທີ ຕາເວັນຂຶ້ນ", "ຈຸດສີເທົາ = ແບບຈຳລອງອາກາດ, ສີຄຳ = ເຊັນເຊີຂອງທ່ານ. \"ກົງກັນ\" ໝາຍເຖິງທຸກຄ່າຢູ່ໃນເກນ.", "ຮູ້ສຶກຄື", "ດັດຊະນີຄວາມຮ້ອນ", "ຄວາມອົບເອົ້າ", "UV ສູງສຸດມື້ນີ້", "ຟ້າຜ່າ", "ຈາກ {d}", "{n} ຄັ້ງ", "ບໍ່ມີໃກ້ຄຽງ", "ທະເລ", "ອຸນຫະພູມນ້ຳ", "ນ້ຳຂຶ້ນນ້ຳລົງ", "ຫ່າງ {d} ກມ.", "ທິດ {d}", "ໂຫຼດບັດເຣດາບໍ່ໄດ້", "24 ຊມ. ຂ້າງໜ້າ", "ສູງສຸດ"],
  },
  my: {
    cond: ["ကောင်းကင်ကြည်လင် (ည)", "တိမ်ထူ", "ပြင်းထန်သောရာသီဥတု", "မြူ", "မိုးသီး", "မိုးကြိုးမုန်တိုင်း", "မိုးကြိုးနှင့်မိုးရွာ", "တိမ်အနည်းငယ်", "မိုးသည်းထန်", "မိုးရွာ", "နှင်း", "မိုးနှင့်နှင်း", "နေသာ", "လေပြင်း", "လေပြင်း တိမ်ထူ", "မုတ်သုံမိုးသည်း", "အပူပိုင်းပူပြင်း", "အပူပိုင်းဆိုင်ကလုန်း"],
    heat: ["သက်တောင့်သက်သာ", "ပုံမှန်", "ပူ", "အန္တရာယ်", "အလွန်အန္တရာယ်", "သတိ", "အထူးသတိ"],
    dew: ["ခြောက်သွေ့", "သက်တောင့်သက်သာ", "အနည်းငယ်စိုထိုင်း", "စိုထိုင်း", "အိုက်စပ်"],
    uv: ["နိမ့်", "အသင့်အတင့်", "မြင့်", "အလွန်မြင့်", "အလွန်အမင်း"],
    trend: ["တည်ငြိမ်", "ကျဆင်း", "အမြန်ကျဆင်း", "တက်", "အမြန်တက်"],
    tab: ["နာရီအလိုက်", "8 ရက်", "ဒီရေ", "ရင်းမြစ်", "ရေဒါ"],
    bft: ["လေငြိမ်", "လေအလွန်နု", "လေနု", "လေညင်း", "လေအသင့်", "လေလတ်", "လေပြင်း", "လေအလွန်ပြင်း", "လေမုန်တိုင်း", "လေမုန်တိုင်းပြင်း", "မုန်တိုင်း", "မုန်တိုင်းကြီး", "ဟာရီကိန်း"],
    flat: ["ခန့်မှန်းချက် ဖွင့်နေသည် …", "မိုးမရွာ · နောက် 12 နာရီ အများဆုံး {p} %", "ယခု မိုးရွာနိုင်", "{t} မှ မိုးရွာ", "{t} အထိ", "{t} ခန့်", "24 နာရီ ကျော်", "အမြင့်ဆုံး {p} %", "အပူချိန်", "လေ", "စိုထိုင်းဆ", "လေဖိအား", "တိုင်းတာထား", "ဒေသတွင်း", "ကိုက်ညီ", "ယခု", "ယနေ့", "မိုးရွာနိုင်ခြေ", "လေဆောင့်", "ဒီရေ entity မသတ်မှတ်ရသေး (tide:)။", "တက်နေ", "ကျနေ", "ဒီရေတက်", "ဒီရေကျ", "ဒီရေအမြင့်ဆုံး", "ဒီရေအနိမ့်ဆုံး", "entity {e} ကို မတွေ့ပါ", "ရာသီဥတု", "နေ့အလင်း {h} နာရီ {m} မိနစ် ကျန်", "နေထွက်ရန် {h} နာရီ {m} မိနစ်", "မီးခိုးရောင်အစက် = ရာသီဥတုမော်ဒယ်များ၊ ရွှေရောင် = သင့်ကိုယ်ပိုင်အာရုံခံကိရိယာ။ \"ကိုက်ညီ\" ဆိုသည်မှာ တန်ဖိုးအားလုံး ခွင့်ပြုအတိုင်းအတာအတွင်း ရှိသည်။", "ခံစားရသည်မှာ", "အပူညွှန်းကိန်း", "အိုက်စပ်မှု", "ယနေ့ UV အမြင့်ဆုံး", "လျှပ်စီး", "{d} မှ", "{n} ကြိမ်", "အနီးတွင် မရှိ", "ပင်လယ်", "ရေအပူချိန်", "ဒီရေ", "{d} ကီလိုမီတာ အကွာ", "{d} ဘက်", "ရေဒါကတ်ကို မဖွင့်နိုင်ပါ", "နောက် 24 နာရီ", "အများဆုံး"],
  },
  "zh-Hans": {
    cond: ["晴（夜间）", "阴", "恶劣天气", "雾", "冰雹", "雷暴", "雷阵雨", "多云", "大雨", "雨", "雪", "雨夹雪", "晴", "有风", "有风，多云", "季风暴雨", "热带酷热", "热带气旋"],
    heat: ["舒适", "正常", "炎热", "危险", "极度危险", "注意", "高度注意"],
    dew: ["干燥", "舒适", "略潮湿", "潮湿", "闷热"],
    uv: ["低", "中等", "高", "很高", "极高"],
    trend: ["平稳", "下降", "快速下降", "上升", "快速上升"],
    tab: ["逐小时", "8天", "潮汐", "数据源", "雷达"],
    bft: ["无风", "软风", "轻风", "微风", "和风", "清风", "强风", "疾风", "大风", "烈风", "狂风", "暴风", "飓风"],
    flat: ["正在加载预报 …", "预计无雨 · 未来12小时最高 {p} %", "现在可能下雨", "{t} 起有雨", "至 {t}", "约 {t}", "超过24小时", "峰值 {p} %", "温度", "风", "湿度", "气压", "实测", "本地", "一致", "现在", "今天", "降雨概率", "阵风", "未配置潮汐实体 (tide:)。", "涨潮中", "落潮中", "高潮", "低潮", "高潮", "低潮", "未找到实体 {e}", "天气", "白昼剩余 {h} 小时 {m} 分", "距日出 {h} 小时 {m} 分", "灰点 = 天气模型，金色 = 你自己的传感器。“一致”表示所有数值都在容差范围内。", "体感", "炎热指数", "闷热度", "今日最高紫外线", "闪电", "来自{d}", "{n} 次", "附近无", "海", "水温", "潮汐", "距离 {d} 公里", "位于{d}方向", "无法加载雷达卡片", "未来24小时", "最高"],
  },
  "zh-Hant": {
    cond: ["晴（夜間）", "陰", "惡劣天氣", "霧", "冰雹", "雷暴", "雷陣雨", "多雲", "大雨", "雨", "雪", "雨夾雪", "晴", "有風", "有風，多雲", "季風暴雨", "熱帶酷熱", "熱帶氣旋"],
    heat: ["舒適", "正常", "炎熱", "危險", "極度危險", "注意", "高度注意"],
    dew: ["乾燥", "舒適", "略潮濕", "潮濕", "悶熱"],
    uv: ["低", "中等", "高", "很高", "極高"],
    trend: ["平穩", "下降", "快速下降", "上升", "快速上升"],
    tab: ["逐時", "8天", "潮汐", "資料來源", "雷達"],
    bft: ["無風", "軟風", "輕風", "微風", "和風", "清風", "強風", "疾風", "大風", "烈風", "狂風", "暴風", "颶風"],
    flat: ["正在載入預報 …", "預計無雨 · 未來12小時最高 {p} %", "現在可能下雨", "{t} 起有雨", "至 {t}", "約 {t}", "超過24小時", "峰值 {p} %", "溫度", "風", "濕度", "氣壓", "實測", "本地", "一致", "現在", "今天", "降雨機率", "陣風", "未設定潮汐實體 (tide:)。", "漲潮中", "退潮中", "滿潮", "乾潮", "滿潮", "乾潮", "找不到實體 {e}", "天氣", "日照剩餘 {h} 小時 {m} 分", "距日出 {h} 小時 {m} 分", "灰點 = 天氣模型，金色 = 你自己的感測器。「一致」表示所有數值都在容許範圍內。", "體感", "炎熱指數", "悶熱度", "今日最高紫外線", "閃電", "來自{d}", "{n} 次", "附近無", "海", "水溫", "潮汐", "距離 {d} 公里", "位於{d}方向", "無法載入雷達卡片", "未來24小時", "最高"],
  },
  ja: {
    cond: ["晴れ（夜）", "曇り", "荒天", "霧", "ひょう", "雷", "雷雨", "晴れ時々曇り", "大雨", "雨", "雪", "みぞれ", "晴れ", "風が強い", "風が強く曇り", "モンスーンの豪雨", "熱帯の猛暑", "熱帯サイクロン"],
    heat: ["快適", "通常", "暑い", "危険", "極めて危険", "注意", "厳重警戒"],
    dew: ["乾燥", "快適", "やや蒸し暑い", "蒸し暑い", "非常に蒸し暑い"],
    uv: ["弱い", "中程度", "強い", "非常に強い", "極端に強い"],
    trend: ["安定", "下降", "急降下", "上昇", "急上昇"],
    tab: ["1時間ごと", "8日間", "潮汐", "ソース", "レーダー"],
    bft: ["静穏", "至軽風", "軽風", "軟風", "和風", "疾風", "雄風", "強風", "疾強風", "大強風", "全強風", "暴風", "台風級"],
    flat: ["予報を読み込み中 …", "雨の予報なし · 今後12時間の最大 {p} %", "今すぐ雨の可能性", "{t} から雨", "{t} まで", "{t} 頃", "24時間以上", "ピーク {p} %", "気温", "風", "湿度", "気圧", "実測", "ローカル", "一致", "現在", "今日", "降水確率", "突風", "潮汐エンティティが未設定です (tide:)。", "上げ潮", "下げ潮", "満潮", "干潮", "満潮", "干潮", "エンティティ {e} が見つかりません", "天気", "日没まで {h} 時間 {m} 分", "日の出まで {h} 時間 {m} 分", "灰色の点 = 気象モデル、金色 = あなたのセンサー。「一致」はすべての値が許容範囲内であることを示します。", "体感", "暑さ指数", "蒸し暑さ", "今日の最大UV", "落雷", "{d}から", "{n} 回", "付近になし", "海", "水温", "潮汐", "{d} km 先", "{d}方向", "レーダーカードを読み込めません", "今後24時間", "最大"],
  },
  ko: {
    cond: ["맑은 밤", "흐림", "악천후", "안개", "우박", "뇌우", "비를 동반한 뇌우", "구름 조금", "폭우", "비", "눈", "진눈깨비", "맑음", "바람", "바람, 흐림", "몬순 폭우", "열대 폭염", "열대 저기압"],
    heat: ["쾌적", "보통", "더움", "위험", "매우 위험", "주의", "경고"],
    dew: ["건조", "쾌적", "약간 습함", "습함", "무더움"],
    uv: ["낮음", "보통", "높음", "매우 높음", "위험"],
    trend: ["안정", "하강", "급하강", "상승", "급상승"],
    tab: ["시간별", "8일", "조석", "출처", "레이더"],
    bft: ["고요", "실바람", "남실바람", "산들바람", "건들바람", "흔들바람", "된바람", "센바람", "큰바람", "큰센바람", "노대바람", "왕바람", "싹쓸바람"],
    flat: ["예보 불러오는 중 …", "비 예보 없음 · 향후 12시간 최대 {p} %", "지금 비 올 가능성", "{t}부터 비", "{t}까지", "약 {t}", "24시간 이후", "최고 {p} %", "기온", "바람", "습도", "기압", "실측", "현지", "일치", "지금", "오늘", "강수 확률", "돌풍", "조석 엔티티가 설정되지 않았습니다 (tide:).", "밀물", "썰물", "만조", "간조", "만조", "간조", "엔티티 {e}을(를) 찾을 수 없습니다", "날씨", "일몰까지 {h}시간 {m}분", "일출까지 {h}시간 {m}분", "회색 점 = 기상 모델, 금색 = 내 센서. '일치'는 모든 값이 허용 범위 안에 있다는 뜻입니다.", "체감", "열지수", "불쾌감", "오늘 최대 UV", "낙뢰", "{d}에서", "{n}회", "주변 없음", "바다", "수온", "조석", "{d} km 거리", "{d} 방향", "레이더 카드를 불러올 수 없습니다", "향후 24시간", "최대"],
  },
  hi: {
    cond: ["साफ़ रात", "बादल छाए", "गंभीर मौसम", "कोहरा", "ओले", "आंधी-तूफ़ान", "बारिश के साथ आंधी-तूफ़ान", "आंशिक बादल", "भारी बारिश", "बारिश", "बर्फ़", "बर्फ़ के साथ बारिश", "धूप", "तेज़ हवा", "तेज़ हवा, बादल", "मानसूनी मूसलाधार बारिश", "उष्णकटिबंधीय गर्मी", "उष्णकटिबंधीय चक्रवात"],
    heat: ["आरामदायक", "सामान्य", "गर्म", "ख़तरा", "अत्यधिक ख़तरा", "सावधानी", "अत्यधिक सावधानी"],
    dew: ["शुष्क", "आरामदायक", "थोड़ी नमी", "नम", "उमस भरा"],
    uv: ["कम", "मध्यम", "उच्च", "बहुत उच्च", "अत्यधिक"],
    trend: ["स्थिर", "गिर रहा", "तेज़ी से गिर रहा", "बढ़ रहा", "तेज़ी से बढ़ रहा"],
    tab: ["प्रति घंटा", "8 दिन", "ज्वार", "स्रोत", "रडार"],
    bft: ["शांत", "हल्की हवा", "हल्का झोंका", "मंद समीर", "मध्यम समीर", "ताज़ा समीर", "तेज़ समीर", "लगभग आंधी", "आंधी", "तेज़ आंधी", "तूफ़ान", "भीषण तूफ़ान", "हरिकेन"],
    flat: ["पूर्वानुमान लोड हो रहा है …", "बारिश की संभावना नहीं · अगले 12 घंटे अधिकतम {p} %", "अभी बारिश संभव", "{t} से बारिश", "{t} तक", "लगभग {t}", "24 घंटे से आगे", "शिखर {p} %", "तापमान", "हवा", "नमी", "वायुदाब", "मापा गया", "स्थानीय", "मेल खाते", "अभी", "आज", "बारिश की संभावना", "झोंके", "ज्वार एंटिटी कॉन्फ़िगर नहीं है (tide:)।", "चढ़ रहा", "उतर रहा", "ज्वार", "भाटा", "ज्वार", "भाटा", "एंटिटी {e} नहीं मिली", "मौसम", "{h} घं {m} मि दिन का उजाला बाकी", "सूर्योदय में {h} घं {m} मि", "धूसर बिंदु = मौसम मॉडल, सुनहरा = आपका अपना सेंसर। \"मेल खाते\" का अर्थ है सभी मान सहनशीलता के भीतर हैं।", "महसूस", "ताप सूचकांक", "उमस", "आज अधिकतम UV", "बिजली", "{d} से", "{n} बार", "आसपास कोई नहीं", "समुद्र", "पानी का तापमान", "ज्वार-भाटा", "{d} किमी दूर", "{d} की ओर", "रडार कार्ड लोड नहीं हो सका", "अगले 24 घंटे", "अधिकतम"],
  },
  bn: {
    cond: ["পরিষ্কার রাত", "মেঘলা", "তীব্র আবহাওয়া", "কুয়াশা", "শিলাবৃষ্টি", "বজ্রঝড়", "বৃষ্টিসহ বজ্রঝড়", "আংশিক মেঘলা", "ভারী বৃষ্টি", "বৃষ্টি", "তুষার", "বৃষ্টি ও তুষার", "রৌদ্রোজ্জ্বল", "ঝোড়ো হাওয়া", "ঝোড়ো হাওয়া ও মেঘলা", "মৌসুমি ভারী বর্ষণ", "গ্রীষ্মমণ্ডলীয় গরম", "ঘূর্ণিঝড়"],
    heat: ["আরামদায়ক", "স্বাভাবিক", "গরম", "বিপজ্জনক", "অত্যন্ত বিপজ্জনক", "সতর্কতা", "বিশেষ সতর্কতা"],
    dew: ["শুষ্ক", "আরামদায়ক", "সামান্য আর্দ্র", "আর্দ্র", "ভ্যাপসা"],
    uv: ["নিম্ন", "মাঝারি", "উচ্চ", "অতি উচ্চ", "চরম"],
    trend: ["স্থির", "কমছে", "দ্রুত কমছে", "বাড়ছে", "দ্রুত বাড়ছে"],
    tab: ["প্রতি ঘণ্টা", "8 দিন", "জোয়ার-ভাটা", "উৎস", "রাডার"],
    bft: ["শান্ত", "মৃদু বাতাস", "হালকা বাতাস", "মৃদুমন্দ বাতাস", "মাঝারি বাতাস", "তাজা বাতাস", "প্রবল বাতাস", "প্রায় ঝড়", "ঝড়", "প্রবল ঝড়", "ঝঞ্ঝা", "প্রচণ্ড ঝঞ্ঝা", "হারিকেন"],
    flat: ["পূর্বাভাস লোড হচ্ছে …", "বৃষ্টির সম্ভাবনা নেই · আগামী 12 ঘণ্টায় সর্বোচ্চ {p} %", "এখন বৃষ্টি হতে পারে", "{t} থেকে বৃষ্টি", "{t} পর্যন্ত", "প্রায় {t}", "24 ঘণ্টার পরে", "সর্বোচ্চ {p} %", "তাপমাত্রা", "বাতাস", "আর্দ্রতা", "বায়ুচাপ", "পরিমাপকৃত", "স্থানীয়", "মিলছে", "এখন", "আজ", "বৃষ্টির সম্ভাবনা", "দমকা হাওয়া", "জোয়ারের এনটিটি কনফিগার করা নেই (tide:)।", "বাড়ছে", "নামছে", "জোয়ার", "ভাটা", "জোয়ার", "ভাটা", "এনটিটি {e} পাওয়া যায়নি", "আবহাওয়া", "দিনের আলো বাকি {h} ঘ {m} মি", "সূর্যোদয়ের {h} ঘ {m} মি বাকি", "ধূসর বিন্দু = আবহাওয়া মডেল, সোনালি = আপনার নিজের সেন্সর। \"মিলছে\" মানে সব মান সহনসীমার মধ্যে।", "অনুভূত", "তাপ সূচক", "ভ্যাপসা ভাব", "আজ সর্বোচ্চ UV", "বজ্রপাত", "{d} থেকে", "{n} বার", "কাছাকাছি নেই", "সমুদ্র", "পানির তাপমাত্রা", "জোয়ার-ভাটা", "{d} কিমি দূরে", "{d} দিকে", "রাডার কার্ড লোড করা যায়নি", "আগামী 24 ঘণ্টা", "সর্বোচ্চ"],
  },
  ne: {
    cond: ["सफा रात", "बादल लागेको", "गम्भीर मौसम", "हुस्सु", "असिना", "चट्याङसहितको आँधी", "वर्षासहित चट्याङ", "आंशिक बादल", "भारी वर्षा", "वर्षा", "हिउँ", "हिउँमिश्रित वर्षा", "घमाइलो", "हावाहुरी", "हावाहुरी र बादल", "मनसुनी मुसलधारे वर्षा", "उष्ण गर्मी", "उष्णकटिबन्धीय चक्रवात"],
    heat: ["आरामदायी", "सामान्य", "गर्मी", "खतरा", "अत्यन्त खतरा", "सावधानी", "विशेष सावधानी"],
    dew: ["सुख्खा", "आरामदायी", "अलि ओसिलो", "ओसिलो", "उकुसमुकुस"],
    uv: ["न्यून", "मध्यम", "उच्च", "धेरै उच्च", "अत्यधिक"],
    trend: ["स्थिर", "घट्दै", "छिटो घट्दै", "बढ्दै", "छिटो बढ्दै"],
    tab: ["प्रति घण्टा", "8 दिन", "ज्वारभाटा", "स्रोत", "रडार"],
    bft: ["शान्त", "अति मन्द हावा", "मन्द हावा", "हल्का हावा", "मध्यम हावा", "ताजा हावा", "बलियो हावा", "लगभग आँधी", "आँधी", "बलियो आँधी", "तुफान", "भीषण तुफान", "हरिकेन"],
    flat: ["पूर्वानुमान लोड हुँदैछ …", "वर्षा अपेक्षित छैन · अर्को 12 घण्टा अधिकतम {p} %", "अहिले वर्षा सम्भव", "{t} बाट वर्षा", "{t} सम्म", "लगभग {t}", "24 घण्टाभन्दा पछि", "उच्चतम {p} %", "तापक्रम", "हावा", "आर्द्रता", "वायुचाप", "मापन गरिएको", "स्थानीय", "मिल्छ", "अहिले", "आज", "वर्षाको सम्भावना", "हावाको झोक्का", "ज्वारभाटा एन्टिटी कन्फिगर गरिएको छैन (tide:)।", "बढ्दै", "घट्दै", "ज्वार", "भाटा", "ज्वार", "भाटा", "एन्टिटी {e} भेटिएन", "मौसम", "दिनको उज्यालो {h} घ {m} मि बाँकी", "सूर्योदयसम्म {h} घ {m} मि", "खैरो थोप्ला = मौसम मोडेल, सुनौलो = तपाईंको आफ्नै सेन्सर। \"मिल्छ\" को अर्थ सबै मान सहनसीमाभित्र छन्।", "महसुस", "ताप सूचकांक", "उकुसमुकुस", "आज अधिकतम UV", "चट्याङ", "{d} बाट", "{n} पटक", "नजिक छैन", "समुद्र", "पानीको तापक्रम", "ज्वारभाटा", "{d} किमी टाढा", "{d} तर्फ", "रडार कार्ड लोड गर्न सकिएन", "अर्को 24 घण्टा", "अधिकतम"],
  },
  si: {
    cond: ["පැහැදිලි රාත්‍රිය", "වලාකුළු සහිත", "දැඩි කාලගුණය", "මීදුම", "හිම කැට", "ගිගුරුම් සහිත කුණාටු", "වැසි සහිත ගිගුරුම්", "අර්ධ වශයෙන් වලාකුළු", "තද වැසි", "වැසි", "හිම", "හිම සහිත වැසි", "හිරු එළිය", "සුළං සහිත", "සුළං සහ වලාකුළු", "මෝසම් තද වැසි", "නිවර්තන උෂ්ණත්වය", "නිවර්තන සුළි කුණාටුව"],
    heat: ["සුවපහසු", "සාමාන්‍ය", "උණුසුම්", "අනතුරුදායක", "අතිශය අනතුරුදායක", "අවධානයෙන්", "දැඩි අවධානයෙන්"],
    dew: ["වියළි", "සුවපහසු", "තරමක් තෙතමනය", "තෙතමනය", "අපහසු උණුසුම"],
    uv: ["අඩු", "මධ්‍යම", "ඉහළ", "ඉතා ඉහළ", "අධික"],
    trend: ["ස්ථාවර", "පහත වැටේ", "ශීඝ්‍රයෙන් පහත වැටේ", "ඉහළ යයි", "ශීඝ්‍රයෙන් ඉහළ යයි"],
    tab: ["පැයෙන් පැය", "දින 8", "උදම", "මූලාශ්‍ර", "රේඩාර්"],
    bft: ["නිසල", "ඉතා මඳ සුළං", "මඳ සුළං", "සෞම්‍ය සුළං", "මධ්‍යම සුළං", "නැවුම් සුළං", "තද සුළං", "කුණාටු ආසන්න", "කුණාටු සුළං", "තද කුණාටු සුළං", "කුණාටුව", "දරුණු කුණාටුව", "සුළි කුණාටුව"],
    flat: ["අනාවැකි පූරණය වෙමින් …", "වැසි අපේක්ෂා නොකෙරේ · ඊළඟ පැය 12 උපරිම {p} %", "දැන් වැසි ඇති විය හැක", "{t} සිට වැසි", "{t} දක්වා", "දළ වශයෙන් {t}", "පැය 24 ඉක්මවා", "උපරිම {p} %", "උෂ්ණත්වය", "සුළඟ", "ආර්ද්‍රතාවය", "වායු පීඩනය", "මැනූ", "දේශීය", "ගැළපේ", "දැන්", "අද", "වැසි සම්භාවිතාව", "සුළං රැල්ල", "උදම් entity සකසා නැත (tide:).", "ඉහළ යයි", "පහළ යයි", "උදම", "බාදිය", "උදම", "බාදිය", "entity {e} සොයාගත නොහැක", "කාලගුණය", "දිවා ආලෝකය පැය {h} මිනි {m} ඉතිරියි", "හිරු උදාවට පැය {h} මිනි {m}", "අළු තිත් = කාලගුණ ආකෘති, රන්වන් = ඔබේම සංවේදකය. \"ගැළපේ\" යනු සියලු අගයන් ඉවසීම් සීමාව තුළ ඇති බවයි.", "දැනෙන්නේ", "තාප දර්ශකය", "අපහසු උණුසුම", "අද උපරිම UV", "අකුණු", "{d} සිට", "{n} වතාවක්", "අසල නැත", "මුහුද", "ජල උෂ්ණත්වය", "උදම", "කි.මී. {d} දුරින්", "{d} දෙසට", "රේඩාර් කාඩ්පත පූරණය කළ නොහැක", "ඊළඟ පැය 24", "උපරිම"],
  },
  ta: {
    cond: ["தெளிவான இரவு", "மேகமூட்டம்", "கடும் வானிலை", "மூடுபனி", "ஆலங்கட்டி", "இடியுடன் கூடிய புயல்", "இடி மழை", "ஓரளவு மேகமூட்டம்", "கனமழை", "மழை", "பனி", "பனியுடன் மழை", "வெயில்", "காற்று வீசும்", "காற்றுடன் மேகமூட்டம்", "பருவமழை கனமழை", "வெப்பமண்டல வெப்பம்", "வெப்பமண்டல சூறாவளி"],
    heat: ["இதமானது", "இயல்பு", "வெப்பம்", "ஆபத்து", "மிகுந்த ஆபத்து", "எச்சரிக்கை", "மிகுந்த எச்சரிக்கை"],
    dew: ["உலர்ந்த", "இதமானது", "சற்று ஈரப்பதம்", "ஈரப்பதம்", "புழுக்கம்"],
    uv: ["குறைவு", "மிதமான", "அதிகம்", "மிக அதிகம்", "தீவிரம்"],
    trend: ["நிலையானது", "குறைகிறது", "வேகமாகக் குறைகிறது", "அதிகரிக்கிறது", "வேகமாக அதிகரிக்கிறது"],
    tab: ["மணிநேரம்", "8 நாட்கள்", "அலைகள்", "மூலங்கள்", "ரேடார்"],
    bft: ["அமைதி", "மிக மெல்லிய காற்று", "மெல்லிய காற்று", "இளங்காற்று", "மிதமான காற்று", "புதிய காற்று", "பலத்த காற்று", "கிட்டத்தட்ட புயல்", "புயல் காற்று", "கடும் புயல் காற்று", "புயல்", "கடும் புயல்", "சூறாவளி"],
    flat: ["முன்னறிவிப்பு ஏற்றப்படுகிறது …", "மழை எதிர்பார்க்கப்படவில்லை · அடுத்த 12 மணி அதிகபட்சம் {p} %", "இப்போது மழை வாய்ப்பு", "{t} முதல் மழை", "{t} வரை", "சுமார் {t}", "24 மணிக்கு மேல்", "உச்சம் {p} %", "வெப்பநிலை", "காற்று", "ஈரப்பதம்", "காற்றழுத்தம்", "அளவிடப்பட்டது", "உள்ளூர்", "ஒத்துப்போகிறது", "இப்போது", "இன்று", "மழை வாய்ப்பு", "காற்று வீச்சு", "அலை entity அமைக்கப்படவில்லை (tide:).", "ஏறுகிறது", "இறங்குகிறது", "உயர் அலை", "தாழ் அலை", "உயர் அலை", "தாழ் அலை", "entity {e} கிடைக்கவில்லை", "வானிலை", "பகல் வெளிச்சம் {h} ம {m} நி மீதம்", "சூரிய உதயத்திற்கு {h} ம {m} நி", "சாம்பல் புள்ளிகள் = வானிலை மாதிரிகள், தங்கம் = உங்கள் சொந்த சென்சார். \"ஒத்துப்போகிறது\" என்றால் எல்லா மதிப்புகளும் வரம்புக்குள் உள்ளன.", "உணர்வு", "வெப்பக் குறியீடு", "புழுக்கம்", "இன்று அதிகபட்ச UV", "மின்னல்", "{d} இலிருந்து", "{n} முறை", "அருகில் இல்லை", "கடல்", "நீர் வெப்பநிலை", "அலைகள்", "{d} கிமீ தொலைவில்", "{d} திசையில்", "ரேடார் அட்டையை ஏற்ற முடியவில்லை", "அடுத்த 24 மணி", "அதிகபட்சம்"],
  },
};

// v0.9 additions: tropical day insights and thunderstorm tracking (same order as I18N_KEYS.extra)
const I18N_EXTRA = {
  "en": ["Asphalt / paws", "OK for walks", "Hot – keep walks short", "Too hot for paws", "walks from {t}", "Best time outside", "No good window", "Laundry", "dries until {t}", "dries all day", "won't dry outside", "tomorrow", "Mosquitoes", "most bites {t}", "Thunderstorm approaching from {d} · overhead in ~{m} min", "moving away", "not moving closer", "Stay indoors until {t} (30/30 rule)", "Peak biting time now", "next peak {t}", "Weather warning", "until {t}", "Extreme", "Severe", "Moderate", "Advisory", "+{n} more", "Details", "{n} of {m} models", "Showers possible from {t}", "Dengue {p}: {l} · {n} cases in 4 weeks", "below normal", "normal", "elevated", "high", "Rain gauge", "Light sensor", "Camera", "Forecast", "Beach time", "Waves {w} m", "Breeding: {l}", "Rain from approx. {t} · approx. {m} min", "Raining now · stops approx. {t}", "Raining for the next hour", "Flood risk", "Ground saturated", "Heavy rain", "Very heavy rain", "{m} mm in {h} h", "+{m} mm next 6 h", "No rain gauge · forecast only", "Rain gauge offline · forecast only", "Heavy rain ≥ {a} mm, very heavy ≥ {b} mm in 24 h", "Run / work outside", "Low risk", "Caution", "High risk", "Cancel hard training", "WBGT < {w}", "Indoor", "Open windows", "Keep windows closed", "Airing makes little difference", "open now until ~{t}", "drier outside for the next 24 h", "run AC / dehumidifier", "feels hotter outside", "more humid outside", "airing window {t}", "Dew point outside {o} · inside {i}", "dew point {d}", "Mould", "{h} h ≥ {p} % in 24 h", "Air quality", "Good", "Moderate", "Unhealthy for sensitive groups", "Unhealthy", "Very unhealthy", "Hazardous", "Haze · keep windows closed", "Air: sensitive groups limit time outside", "Air unhealthy · no good window", "outside air is poor", "Sun protection", "to sunburn · skin type {s}", "No sunburn risk", "UV {u} · skin type {s}", "{m} min", "{h} h", "UV-safe before {a} · after {b}", "UV-safe after {b}", "UV stays below 3", "Reapply sunscreen every 2 h and after swimming", "No UV in the forecast", "No current UV value", "No hourly UV in the forecast", "Estimate for unprotected skin type {s}, not medical advice"],

  "de": ["Asphalt / Pfoten", "OK für Gassi", "Heiß – nur kurz raus", "Zu heiß für Pfoten", "Gassi ab {t}", "Beste Zeit draußen", "Kein gutes Fenster", "Wäsche", "trocknet bis {t}", "trocknet den ganzen Tag", "trocknet draußen nicht", "morgen", "Mücken", "meiste Stiche {t}", "Gewitter zieht aus {d} heran · in ca. {m} min hier", "zieht ab", "kommt nicht näher", "Drinnen bleiben bis {t} (30/30-Regel)", "Jetzt Hauptstechzeit", "nächste Stechzeit {t}", "Wetterwarnung", "bis {t}", "Extrem", "Unwetter", "Markant", "Hinweis", "+{n} weitere", "Details", "{n} von {m} Modellen", "Schauer möglich ab {t}", "Dengue {p}: {l} · {n} Fälle in 4 Wochen", "unter normal", "normal", "erhöht", "hoch", "Regenmesser", "Lichtsensor", "Kamera", "Vorhersage", "Strandzeit", "Wellen {w} m", "Brutdruck: {l}", "Regen ab ca. {t} · ca. {m} Min", "Es regnet · endet ca. {t}", "Regen die nächste Stunde", "Überflutungsrisiko", "Boden gesättigt", "Starkregen", "Sehr starker Regen", "{m} mm in {h} h", "+{m} mm in den nächsten 6 h", "Kein Regenmesser · nur Vorhersage", "Regenmesser offline · nur Vorhersage", "Starkregen ≥ {a} mm, sehr stark ≥ {b} mm in 24 h", "Laufen / Arbeiten draußen", "Geringes Risiko", "Vorsicht", "Hohes Risiko", "Hartes Training absagen", "WBGT < {w}", "Innen", "Fenster auf", "Fenster zu lassen", "Lüften bringt kaum etwas", "jetzt auf bis ca. {t}", "draußen 24 h trockener", "Klima / Entfeuchter an", "draußen gefühlt heißer", "draußen schwüler", "Lüftungsfenster {t}", "Taupunkt außen {o} · innen {i}", "Taupunkt {d}", "Schimmel", "{h} h ≥ {p} % in 24 h", "Luftqualität", "Gut", "Mäßig", "Ungesund für empfindliche Gruppen", "Ungesund", "Sehr ungesund", "Gefährlich", "Dunst · Fenster geschlossen halten", "Luft: Empfindliche bleiben besser kürzer draußen", "Luft ungesund · kein gutes Fenster", "Außenluft ist schlecht", "Sonnenschutz", "bis Sonnenbrand · Hauttyp {s}", "Kein Sonnenbrand-Risiko", "UV {u} · Hauttyp {s}", "{m} min", "{h} h", "UV-sicher vor {a} · nach {b}", "UV-sicher nach {b}", "UV bleibt unter 3", "Alle 2 h und nach dem Baden nachcremen", "Kein UV in der Vorhersage", "Kein aktueller UV-Wert", "Kein stündliches UV in der Vorhersage", "Schätzung für ungeschützte Haut, Hauttyp {s}, keine medizinische Beratung"],

  "th": ["ยางมะตอย / อุ้งเท้า", "พาเดินเล่นได้", "ร้อน – เดินสั้นๆ", "ร้อนเกินไปสำหรับอุ้งเท้า", "เดินเล่นได้ตั้งแต่ {t}", "ช่วงเวลาที่ดีที่สุดนอกบ้าน", "ไม่มีช่วงที่เหมาะ", "ตากผ้า", "แห้งได้ถึง {t}", "แห้งได้ทั้งวัน", "ตากข้างนอกไม่แห้ง", "พรุ่งนี้", "ยุง", "ยุงกัดมากช่วง {t}", "พายุฝนฟ้าคะนองกำลังเข้ามาจากทิศ {d} · ถึงในราว {m} นาที", "กำลังเคลื่อนออกไป", "ไม่ได้เข้าใกล้", "อยู่ในอาคารจนถึง {t} (กฎ 30/30)", "ตอนนี้ยุงกัดมาก", "ช่วงยุงกัดถัดไป {t}", "ประกาศเตือนภัย", "ถึง {t}", "รุนแรงมาก", "รุนแรง", "ปานกลาง", "แจ้งเตือน", "+{n} รายการ", "รายละเอียด", "{n} จาก {m} แบบจำลอง", "อาจมีฝนตั้งแต่ {t}", "ไข้เลือดออก {p}: {l} · {n} ราย ใน 4 สัปดาห์", "ต่ำกว่าปกติ", "ปกติ", "สูงกว่าปกติ", "สูง", "เครื่องวัดฝน", "เซ็นเซอร์แสง", "กล้อง", "พยากรณ์", "เวลาเที่ยวทะเล", "คลื่น {w} ม.", "การเพาะพันธุ์: {l}", "ฝนตกราว {t} · ประมาณ {m} นาที", "ฝนกำลังตก · หยุดราว {t}", "ฝนตกตลอดชั่วโมงหน้า", "ความเสี่ยงน้ำท่วม", "ดินอิ่มน้ำ", "ฝนตกหนัก", "ฝนตกหนักมาก", "{m} มม. ใน {h} ชม.", "+{m} มม. ใน 6 ชม. ข้างหน้า", "ไม่มีเครื่องวัดน้ำฝน · ใช้พยากรณ์เท่านั้น", "เครื่องวัดน้ำฝนออฟไลน์ · ใช้พยากรณ์เท่านั้น", "ฝนหนัก ≥ {a} มม., หนักมาก ≥ {b} มม. ใน 24 ชม.", "วิ่ง / ทำงานกลางแจ้ง", "ความเสี่ยงต่ำ", "ระวัง", "ความเสี่ยงสูง", "งดการฝึกหนัก", "WBGT < {w}", "ในบ้าน", "เปิดหน้าต่าง", "ปิดหน้าต่างไว้", "เปิดระบายอากาศแทบไม่ช่วย", "เปิดได้ตอนนี้ถึงประมาณ {t}", "ข้างนอกแห้งกว่าตลอด 24 ชม.", "เปิดแอร์ / เครื่องลดความชื้น", "ข้างนอกรู้สึกร้อนกว่า", "ข้างนอกชื้นกว่า", "ช่วงระบายอากาศ {t}", "จุดน้ำค้างนอก {o} · ใน {i}", "จุดน้ำค้าง {d}", "เชื้อรา", "{h} ชม. ≥ {p} % ใน 24 ชม.", "คุณภาพอากาศ", "ดี", "ปานกลาง", "มีผลต่อกลุ่มเสี่ยง", "มีผลต่อสุขภาพ", "มีผลต่อสุขภาพมาก", "อันตราย", "หมอกควัน · ปิดหน้าต่างไว้", "อากาศ: กลุ่มเสี่ยงควรลดเวลานอกบ้าน", "อากาศไม่ดีต่อสุขภาพ · ไม่มีช่วงที่เหมาะ", "อากาศภายนอกไม่ดี", "ป้องกันแดด", "จนผิวไหม้ · ผิวประเภท {s}", "ไม่เสี่ยงผิวไหม้", "UV {u} · ผิวประเภท {s}", "{m} นาที", "{h} ชม.", "UV ปลอดภัยก่อน {a} · หลัง {b}", "UV ปลอดภัยหลัง {b}", "UV ต่ำกว่า 3 ตลอด", "ทาครีมกันแดดซ้ำทุก 2 ชม. และหลังว่ายน้ำ", "ไม่มีค่า UV ในพยากรณ์", "ไม่มีค่า UV ปัจจุบัน", "ไม่มี UV รายชั่วโมงในพยากรณ์", "ค่าประมาณสำหรับผิวที่ไม่ได้ป้องกัน ประเภท {s} ไม่ใช่คำแนะนำทางการแพทย์"],

  "vi": ["Mặt đường / chân thú cưng", "Đi dạo được", "Nóng – chỉ đi ngắn", "Quá nóng cho chân", "đi dạo từ {t}", "Thời điểm ra ngoài tốt nhất", "Không có khung giờ tốt", "Phơi đồ", "khô đến {t}", "khô cả ngày", "phơi ngoài không khô", "ngày mai", "Muỗi", "đốt nhiều nhất {t}", "Dông đang đến từ hướng {d} · tới đây sau ~{m} phút", "đang đi xa", "không tiến lại gần", "Ở trong nhà đến {t} (quy tắc 30/30)", "Đang là giờ muỗi đốt nhiều", "đợt đốt tiếp theo {t}", "Cảnh báo thời tiết", "đến {t}", "Cực kỳ nguy hiểm", "Nguy hiểm", "Trung bình", "Lưu ý", "+{n} cảnh báo khác", "Chi tiết", "{n}/{m} mô hình", "Có thể có mưa rào từ {t}", "Sốt xuất huyết {p}: {l} · {n} ca trong 4 tuần", "dưới mức thường", "bình thường", "tăng", "cao", "Máy đo mưa", "Cảm biến ánh sáng", "Camera", "Dự báo", "Giờ đi biển", "Sóng {w} m", "Sinh sản: {l}", "Mưa từ khoảng {t} · khoảng {m} phút", "Đang mưa · tạnh khoảng {t}", "Mưa trong giờ tới", "Nguy cơ ngập lụt", "Đất bão hòa nước", "Mưa to", "Mưa rất to", "{m} mm trong {h} giờ", "+{m} mm trong 6 giờ tới", "Không có máy đo mưa · chỉ dự báo", "Máy đo mưa ngoại tuyến · chỉ dự báo", "Mưa to ≥ {a} mm, rất to ≥ {b} mm trong 24 giờ", "Chạy bộ / làm việc ngoài trời", "Rủi ro thấp", "Thận trọng", "Rủi ro cao", "Hủy tập luyện nặng", "WBGT < {w}", "Trong nhà", "Mở cửa sổ", "Đóng cửa sổ", "Mở cửa ít tác dụng", "mở ngay đến khoảng {t}", "ngoài trời khô hơn trong 24 giờ tới", "bật điều hòa / máy hút ẩm", "ngoài trời cảm giác nóng hơn", "ngoài trời ẩm hơn", "khung giờ thông gió {t}", "Điểm sương ngoài {o} · trong {i}", "điểm sương {d}", "Nấm mốc", "{h} giờ ≥ {p} % trong 24 giờ", "Chất lượng không khí", "Tốt", "Trung bình", "Không tốt cho nhóm nhạy cảm", "Không tốt cho sức khỏe", "Rất không tốt", "Nguy hại", "Khói mù · đóng cửa sổ", "Không khí: nhóm nhạy cảm nên hạn chế ra ngoài", "Không khí xấu · không có khung giờ tốt", "không khí bên ngoài kém", "Chống nắng", "đến khi cháy nắng · loại da {s}", "Không có nguy cơ cháy nắng", "UV {u} · loại da {s}", "{m} phút", "{h} giờ", "UV an toàn trước {a} · sau {b}", "UV an toàn sau {b}", "UV dưới 3", "Thoa lại kem chống nắng mỗi 2 giờ và sau khi bơi", "Dự báo không có UV", "Không có giá trị UV hiện tại", "Dự báo không có UV theo giờ", "Ước tính cho da không được bảo vệ, loại {s}, không phải lời khuyên y tế"],

  "id": ["Aspal / kaki hewan", "Aman untuk jalan-jalan", "Panas – jalan singkat saja", "Terlalu panas untuk kaki", "jalan-jalan mulai {t}", "Waktu terbaik di luar", "Tidak ada waktu yang baik", "Jemuran", "kering sampai {t}", "kering seharian", "tidak akan kering di luar", "besok", "Nyamuk", "paling banyak gigitan {t}", "Badai petir mendekat dari {d} · tiba dalam ~{m} mnt", "menjauh", "tidak mendekat", "Tetap di dalam sampai {t} (aturan 30/30)", "Sekarang puncak gigitan", "puncak berikutnya {t}", "Peringatan cuaca", "hingga {t}", "Ekstrem", "Berat", "Sedang", "Imbauan", "+{n} lainnya", "Detail", "{n} dari {m} model", "Kemungkinan hujan mulai {t}", "DBD {p}: {l} · {n} kasus dalam 4 minggu", "di bawah normal", "normal", "meningkat", "tinggi", "Penakar hujan", "Sensor cahaya", "Kamera", "Prakiraan", "Waktu ke pantai", "Ombak {w} m", "Perkembangbiakan: {l}", "Hujan mulai sekitar {t} · sekitar {m} menit", "Sedang hujan · reda sekitar {t}", "Hujan selama satu jam ke depan", "Risiko banjir", "Tanah jenuh air", "Hujan lebat", "Hujan sangat lebat", "{m} mm dalam {h} jam", "+{m} mm 6 jam ke depan", "Tanpa penakar hujan · hanya prakiraan", "Penakar hujan offline · hanya prakiraan", "Hujan lebat ≥ {a} mm, sangat lebat ≥ {b} mm dalam 24 jam", "Lari / kerja di luar", "Risiko rendah", "Waspada", "Risiko tinggi", "Batalkan latihan berat", "WBGT < {w}", "Dalam ruangan", "Buka jendela", "Tutup jendela", "Membuka jendela hampir tak berguna", "buka sekarang sampai ~{t}", "di luar lebih kering 24 jam ke depan", "nyalakan AC / dehumidifier", "di luar terasa lebih panas", "di luar lebih lembap", "waktu ventilasi {t}", "Titik embun luar {o} · dalam {i}", "titik embun {d}", "Jamur", "{h} jam ≥ {p} % dalam 24 jam", "Kualitas udara", "Baik", "Sedang", "Tidak sehat bagi kelompok sensitif", "Tidak sehat", "Sangat tidak sehat", "Berbahaya", "Kabut asap · tutup jendela", "Udara: kelompok sensitif batasi waktu di luar", "Udara tidak sehat · tidak ada waktu yang baik", "udara luar buruk", "Perlindungan matahari", "hingga kulit terbakar · tipe kulit {s}", "Tidak ada risiko terbakar", "UV {u} · tipe kulit {s}", "{m} menit", "{h} jam", "UV aman sebelum {a} · setelah {b}", "UV aman setelah {b}", "UV tetap di bawah 3", "Oleskan ulang tabir surya tiap 2 jam dan setelah berenang", "Tidak ada UV dalam prakiraan", "Tidak ada nilai UV saat ini", "Tidak ada UV per jam dalam prakiraan", "Perkiraan untuk kulit tanpa pelindung, tipe {s}, bukan saran medis"],

  "ms": ["Asfalt / tapak kaki", "Selamat untuk berjalan", "Panas – jalan sekejap", "Terlalu panas untuk tapak kaki", "berjalan dari {t}", "Masa terbaik di luar", "Tiada masa yang sesuai", "Jemuran", "kering hingga {t}", "kering sepanjang hari", "tidak akan kering di luar", "esok", "Nyamuk", "paling banyak gigitan {t}", "Ribut petir menghampiri dari {d} · tiba dalam ~{m} min", "semakin menjauh", "tidak menghampiri", "Kekal di dalam hingga {t} (peraturan 30/30)", "Kini waktu puncak gigitan", "puncak seterusnya {t}", "Amaran cuaca", "hingga {t}", "Ekstrem", "Teruk", "Sederhana", "Nasihat", "+{n} lagi", "Butiran", "{n} daripada {m} model", "Kemungkinan hujan dari {t}", "Denggi {p}: {l} · {n} kes dalam 4 minggu", "bawah normal", "normal", "meningkat", "tinggi", "Tolok hujan", "Sensor cahaya", "Kamera", "Ramalan", "Masa ke pantai", "Ombak {w} m", "Pembiakan: {l}", "Hujan dari kira-kira {t} · kira-kira {m} minit", "Sedang hujan · reda kira-kira {t}", "Hujan sepanjang jam berikutnya", "Risiko banjir", "Tanah tepu air", "Hujan lebat", "Hujan sangat lebat", "{m} mm dalam {h} jam", "+{m} mm 6 jam akan datang", "Tiada tolok hujan · ramalan sahaja", "Tolok hujan luar talian · ramalan sahaja", "Hujan lebat ≥ {a} mm, sangat lebat ≥ {b} mm dalam 24 jam", "Lari / kerja di luar", "Risiko rendah", "Berhati-hati", "Risiko tinggi", "Batalkan latihan berat", "WBGT < {w}", "Dalam rumah", "Buka tingkap", "Tutup tingkap", "Membuka tingkap kurang berkesan", "buka sekarang hingga ~{t}", "di luar lebih kering 24 jam akan datang", "pasang penghawa dingin / penyahlembap", "di luar terasa lebih panas", "di luar lebih lembap", "masa pengudaraan {t}", "Titik embun luar {o} · dalam {i}", "titik embun {d}", "Kulat", "{h} jam ≥ {p} % dalam 24 jam", "Kualiti udara", "Baik", "Sederhana", "Tidak sihat bagi kumpulan sensitif", "Tidak sihat", "Sangat tidak sihat", "Berbahaya", "Jerebu · tutup tingkap", "Udara: kumpulan sensitif hadkan masa di luar", "Udara tidak sihat · tiada masa yang sesuai", "udara luar tidak baik", "Perlindungan matahari", "hingga kulit terbakar · jenis kulit {s}", "Tiada risiko terbakar", "UV {u} · jenis kulit {s}", "{m} minit", "{h} jam", "UV selamat sebelum {a} · selepas {b}", "UV selamat selepas {b}", "UV kekal di bawah 3", "Sapu semula pelindung matahari setiap 2 jam dan selepas berenang", "Tiada UV dalam ramalan", "Tiada nilai UV semasa", "Tiada UV setiap jam dalam ramalan", "Anggaran untuk kulit tanpa perlindungan, jenis {s}, bukan nasihat perubatan"],

  "fil": ["Aspalto / paa", "Okay maglakad", "Mainit – saglit lang", "Masyadong mainit para sa paa", "lakad mula {t}", "Pinakamagandang oras sa labas", "Walang magandang oras", "Sampay", "tuyo hanggang {t}", "tuyo buong araw", "hindi matutuyo sa labas", "bukas", "Lamok", "pinakamaraming kagat {t}", "Paparating ang kulog at kidlat mula {d} · nandito sa ~{m} min", "papalayo", "hindi lumalapit", "Manatili sa loob hanggang {t} (30/30 rule)", "Rurok ng kagat ngayon", "susunod na rurok {t}", "Babala sa panahon", "hanggang {t}", "Matindi", "Malubha", "Katamtaman", "Abiso", "+{n} pa", "Detalye", "{n} sa {m} modelo", "Posibleng umulan mula {t}", "Dengue {p}: {l} · {n} kaso sa 4 linggo", "mas mababa sa normal", "normal", "tumataas", "mataas", "Panukat ng ulan", "Light sensor", "Kamera", "Taya ng panahon", "Oras sa beach", "Alon {w} m", "Pagdami: {l}", "Ulan mula bandang {t} · mga {m} min", "Umuulan · titila bandang {t}", "Uulan sa susunod na oras", "Panganib ng baha", "Babad na ang lupa", "Malakas na ulan", "Napakalakas na ulan", "{m} mm sa {h} oras", "+{m} mm sa susunod na 6 oras", "Walang rain gauge · forecast lang", "Offline ang rain gauge · forecast lang", "Malakas ≥ {a} mm, napakalakas ≥ {b} mm sa 24 oras", "Takbo / trabaho sa labas", "Mababang panganib", "Mag-ingat", "Mataas na panganib", "Kanselahin ang mabigat na ensayo", "WBGT < {w}", "Sa loob", "Buksan ang bintana", "Isara ang bintana", "Halos walang epekto ang pagbukas", "buksan ngayon hanggang ~{t}", "mas tuyo sa labas sa susunod na 24 oras", "i-on ang AC / dehumidifier", "mas mainit ang pakiramdam sa labas", "mas maalinsangan sa labas", "oras ng pagpapahangin {t}", "Dew point sa labas {o} · sa loob {i}", "dew point {d}", "Amag", "{h} oras ≥ {p} % sa 24 oras", "Kalidad ng hangin", "Mabuti", "Katamtaman", "Hindi mabuti para sa sensitibo", "Hindi mabuti sa kalusugan", "Lubhang hindi mabuti", "Mapanganib", "Usok-ulap · isara ang bintana", "Hangin: bawasan ng sensitibo ang oras sa labas", "Masamang hangin · walang magandang oras", "masama ang hangin sa labas", "Proteksyon sa araw", "bago masunog ang balat · uri ng balat {s}", "Walang panganib ng sunburn", "UV {u} · uri ng balat {s}", "{m} min", "{h} oras", "Ligtas sa UV bago {a} · pagkatapos {b}", "Ligtas sa UV pagkatapos {b}", "Mananatiling mas mababa sa 3 ang UV", "Maglagay muli ng sunscreen bawat 2 oras at pagkatapos lumangoy", "Walang UV sa forecast", "Walang kasalukuyang UV", "Walang UV kada oras sa forecast", "Tantya para sa balat na walang proteksyon, uri {s}, hindi payong medikal"],

  "km": ["កៅស៊ូផ្លូវ / ជើងសត្វ", "ដើរលេងបាន", "ក្ដៅ – ដើរខ្លីៗ", "ក្ដៅពេកសម្រាប់ជើងសត្វ", "ដើរលេងចាប់ពី {t}", "ពេលល្អបំផុតនៅខាងក្រៅ", "គ្មានពេលល្អ", "ហាលខោអាវ", "ស្ងួតដល់ {t}", "ស្ងួតពេញមួយថ្ងៃ", "ហាលខាងក្រៅមិនស្ងួត", "ថ្ងៃស្អែក", "មូស", "ខាំច្រើនបំផុត {t}", "ផ្គររន្ទះកំពុងមកពីទិស {d} · មកដល់ប្រហែល {m} នាទី", "កំពុងរសាត់ចេញ", "មិនខិតមកជិត", "នៅក្នុងផ្ទះរហូតដល់ {t} (ច្បាប់ 30/30)", "ឥឡូវជាពេលមូសខាំខ្លាំង", "ពេលខាំខ្លាំងបន្ទាប់ {t}", "ការព្រមានអាកាសធាតុ", "ដល់ {t}", "ធ្ងន់ធ្ងរខ្លាំង", "ធ្ងន់ធ្ងរ", "មធ្យម", "ការជូនដំណឹង", "+{n} ទៀត", "ព័ត៌មានលម្អិត", "{n} ក្នុង {m} គំរូ", "អាចមានភ្លៀងចាប់ពី {t}", "គ្រុនឈាម {p}: {l} · {n} ករណីក្នុង 4 សប្ដាហ៍", "ទាបជាងធម្មតា", "ធម្មតា", "កើនឡើង", "ខ្ពស់", "ឧបករណ៍វាស់ទឹកភ្លៀង", "ឧបករណ៍ចាប់ពន្លឺ", "កាមេរ៉ា", "ការព្យាករណ៍", "ពេលទៅឆ្នេរ", "រលក {w} ម", "ការបង្កាត់ពូជ: {l}", "ភ្លៀងប្រហែល {t} · ប្រហែល {m} នាទី", "កំពុងភ្លៀង · ឈប់ប្រហែល {t}", "ភ្លៀងពេញមួយម៉ោងខាងមុខ", "ហានិភ័យទឹកជំនន់", "ដីឆ្អែតទឹក", "ភ្លៀងខ្លាំង", "ភ្លៀងខ្លាំងណាស់", "{m} មម ក្នុង {h} ម៉ោង", "+{m} មម ក្នុង 6 ម៉ោងខាងមុខ", "គ្មានឧបករណ៍វាស់ទឹកភ្លៀង · តែការព្យាករ", "ឧបករណ៍វាស់ទឹកភ្លៀងដាច់ · តែការព្យាករ", "ភ្លៀងខ្លាំង ≥ {a} មម, ខ្លាំងណាស់ ≥ {b} មម ក្នុង 24 ម៉ោង", "រត់ / ធ្វើការនៅខាងក្រៅ", "ហានិភ័យទាប", "ប្រុងប្រយ័ត្ន", "ហានិភ័យខ្ពស់", "លុបចោលការហ្វឹកហាត់ធ្ងន់", "WBGT < {w}", "ក្នុងផ្ទះ", "បើកបង្អួច", "បិទបង្អួច", "ការបើកខ្យល់មិនសូវជួយ", "បើកឥឡូវរហូតដល់ប្រហែល {t}", "ខាងក្រៅស្ងួតជាងក្នុង 24 ម៉ោងខាងមុខ", "បើកម៉ាស៊ីនត្រជាក់ / ម៉ាស៊ីនបន្ថយសំណើម", "ខាងក្រៅមានអារម្មណ៍ក្ដៅជាង", "ខាងក្រៅសើមជាង", "ពេលបញ្ចេញខ្យល់ {t}", "ចំណុចទឹកសន្សើមខាងក្រៅ {o} · ខាងក្នុង {i}", "ចំណុចទឹកសន្សើម {d}", "ផ្សិត", "{h} ម៉ោង ≥ {p} % ក្នុង 24 ម៉ោង", "គុណភាពខ្យល់", "ល្អ", "មធ្យម", "មិនល្អសម្រាប់ក្រុមងាយរងគ្រោះ", "មិនល្អសម្រាប់សុខភាព", "មិនល្អខ្លាំង", "គ្រោះថ្នាក់", "ផ្សែងអ័ព្ទ · បិទបង្អួច", "ខ្យល់៖ ក្រុមងាយរងគ្រោះគួរកាត់បន្ថយពេលនៅខាងក្រៅ", "ខ្យល់មិនល្អ · គ្មានពេលល្អ", "ខ្យល់ខាងក្រៅមិនល្អ", "ការការពារពន្លឺថ្ងៃ", "រហូតដល់រលាកស្បែក · ប្រភេទស្បែក {s}", "គ្មានហានិភ័យរលាកស្បែក", "UV {u} · ប្រភេទស្បែក {s}", "{m} នាទី", "{h} ម៉ោង", "UV មានសុវត្ថិភាពមុន {a} · ក្រោយ {b}", "UV មានសុវត្ថិភាពក្រោយ {b}", "UV នៅក្រោម 3", "លាបឡេការពារពន្លឺថ្ងៃឡើងវិញរៀងរាល់ 2 ម៉ោង និងក្រោយហែលទឹក", "គ្មាន UV ក្នុងការព្យាករ", "គ្មានតម្លៃ UV បច្ចុប្បន្ន", "គ្មាន UV តាមម៉ោងក្នុងការព្យាករ", "ការប៉ាន់ស្មានសម្រាប់ស្បែកគ្មានការការពារ ប្រភេទ {s} មិនមែនជាដំបូន្មានវេជ្ជសាស្ត្រទេ"],

  "lo": ["ຢາງປູທາງ / ຕີນສັດ", "ພາຍ່າງຫຼິ້ນໄດ້", "ຮ້ອນ – ຍ່າງສັ້ນໆ", "ຮ້ອນເກີນໄປສຳລັບຕີນ", "ຍ່າງຫຼິ້ນໄດ້ຕັ້ງແຕ່ {t}", "ເວລາທີ່ດີທີ່ສຸດຢູ່ນອກ", "ບໍ່ມີຊ່ວງທີ່ເໝາະ", "ຕາກເຄື່ອງ", "ແຫ້ງໄດ້ຮອດ {t}", "ແຫ້ງໄດ້ໝົດມື້", "ຕາກຂ້າງນອກບໍ່ແຫ້ງ", "ມື້ອື່ນ", "ຍຸງ", "ກັດຫຼາຍສຸດ {t}", "ພາຍຸຟ້າຮ້ອງກຳລັງມາຈາກທິດ {d} · ຮອດປະມານ {m} ນາທີ", "ກຳລັງເຄື່ອນອອກໄປ", "ບໍ່ໄດ້ເຂົ້າໃກ້", "ຢູ່ໃນເຮືອນຈົນຮອດ {t} (ກົດ 30/30)", "ຕອນນີ້ຍຸງກັດຫຼາຍ", "ຊ່ວງຍຸງກັດຕໍ່ໄປ {t}", "ແຈ້ງເຕືອນສະພາບອາກາດ", "ຮອດ {t}", "ຮຸນແຮງຫຼາຍ", "ຮຸນແຮງ", "ປານກາງ", "ແຈ້ງການ", "+{n} ລາຍການ", "ລາຍລະອຽດ", "{n} ຈາກ {m} ແບບຈຳລອງ", "ອາດມີຝົນຕັ້ງແຕ່ {t}", "ໄຂ້ເລືອດອອກ {p}: {l} · {n} ຄົນໃນ 4 ອາທິດ", "ຕ່ຳກວ່າປົກກະຕິ", "ປົກກະຕິ", "ເພີ່ມຂຶ້ນ", "ສູງ", "ເຄື່ອງວັດນ້ຳຝົນ", "ເຊັນເຊີແສງ", "ກ້ອງ", "ການພະຍາກອນ", "ເວລາໄປຫາດ", "ຄື້ນ {w} ມ", "ການແຜ່ພັນ: {l}", "ຝົນຕົກປະມານ {t} · ປະມານ {m} ນາທີ", "ຝົນກຳລັງຕົກ · ເຊົາປະມານ {t}", "ຝົນຕົກຕະຫຼອດຊົ່ວໂມງໜ້າ", "ຄວາມສ່ຽງນ້ຳຖ້ວມ", "ດິນອີ່ມນ້ຳ", "ຝົນຕົກໜັກ", "ຝົນຕົກໜັກຫຼາຍ", "{m} ມມ. ໃນ {h} ຊມ.", "+{m} ມມ. ໃນ 6 ຊມ. ຂ້າງໜ້າ", "ບໍ່ມີເຄື່ອງວັດນ້ຳຝົນ · ພະຍາກອນເທົ່ານັ້ນ", "ເຄື່ອງວັດນ້ຳຝົນອອບລາຍ · ພະຍາກອນເທົ່ານັ້ນ", "ຝົນໜັກ ≥ {a} ມມ., ໜັກຫຼາຍ ≥ {b} ມມ. ໃນ 24 ຊມ.", "ແລ່ນ / ເຮັດວຽກກາງແຈ້ງ", "ຄວາມສ່ຽງຕ່ຳ", "ລະວັງ", "ຄວາມສ່ຽງສູງ", "ຍົກເລີກການຝຶກໜັກ", "WBGT < {w}", "ໃນເຮືອນ", "ເປີດປ່ອງຢ້ຽມ", "ປິດປ່ອງຢ້ຽມໄວ້", "ການເປີດລະບາຍອາກາດບໍ່ຊ່ວຍຫຼາຍ", "ເປີດໄດ້ດຽວນີ້ຮອດປະມານ {t}", "ຂ້າງນອກແຫ້ງກວ່າຕະຫຼອດ 24 ຊມ.", "ເປີດແອ / ເຄື່ອງຫຼຸດຄວາມຊຸ່ມ", "ຂ້າງນອກຮູ້ສຶກຮ້ອນກວ່າ", "ຂ້າງນອກຊຸ່ມກວ່າ", "ຊ່ວງລະບາຍອາກາດ {t}", "ຈຸດນ້ຳຄ້າງນອກ {o} · ໃນ {i}", "ຈຸດນ້ຳຄ້າງ {d}", "ເຊື້ອລາ", "{h} ຊມ. ≥ {p} % ໃນ 24 ຊມ.", "ຄຸນນະພາບອາກາດ", "ດີ", "ປານກາງ", "ບໍ່ດີຕໍ່ກຸ່ມສ່ຽງ", "ບໍ່ດີຕໍ່ສຸຂະພາບ", "ບໍ່ດີຫຼາຍ", "ອັນຕະລາຍ", "ໝອກຄວັນ · ປິດປ່ອງຢ້ຽມ", "ອາກາດ: ກຸ່ມສ່ຽງຄວນຫຼຸດເວລາຢູ່ນອກ", "ອາກາດບໍ່ດີ · ບໍ່ມີຊ່ວງທີ່ເໝາະ", "ອາກາດຂ້າງນອກບໍ່ດີ", "ປ້ອງກັນແດດ", "ຈົນຜິວໄໝ້ · ຜິວປະເພດ {s}", "ບໍ່ມີຄວາມສ່ຽງຜິວໄໝ້", "UV {u} · ຜິວປະເພດ {s}", "{m} ນາທີ", "{h} ຊມ.", "UV ປອດໄພກ່ອນ {a} · ຫຼັງ {b}", "UV ປອດໄພຫຼັງ {b}", "UV ຕ່ຳກວ່າ 3 ຕະຫຼອດ", "ທາຄີມກັນແດດຄືນທຸກ 2 ຊມ. ແລະ ຫຼັງລອຍນ້ຳ", "ບໍ່ມີ UV ໃນການພະຍາກອນ", "ບໍ່ມີຄ່າ UV ປັດຈຸບັນ", "ບໍ່ມີ UV ລາຍຊົ່ວໂມງໃນການພະຍາກອນ", "ຄ່າປະມານສຳລັບຜິວທີ່ບໍ່ໄດ້ປ້ອງກັນ ປະເພດ {s} ບໍ່ແມ່ນຄຳແນະນຳທາງການແພດ"],

  "my": ["ကတ္တရာလမ်း / ခြေဖဝါး", "လမ်းလျှောက်ရန် အဆင်ပြေ", "ပူ – ခဏသာ လျှောက်ပါ", "ခြေဖဝါးအတွက် အလွန်ပူ", "{t} မှ လမ်းလျှောက်နိုင်", "အပြင်ထွက်ရန် အကောင်းဆုံးအချိန်", "သင့်တော်သောအချိန် မရှိ", "အဝတ်လှန်း", "{t} အထိ ခြောက်မည်", "တစ်နေကုန် ခြောက်မည်", "အပြင်တွင် မခြောက်ပါ", "မနက်ဖြန်", "ခြင်", "{t} တွင် အကိုက်အများဆုံး", "{d} မှ မိုးကြိုးမုန်တိုင်း လာနေသည် · ~{m} မိနစ်အတွင်း ရောက်မည်", "ဝေးသွားနေသည်", "နီးမလာပါ", "{t} အထိ အိမ်ထဲတွင်နေပါ (30/30 စည်းမျဉ်း)", "ယခု ခြင်ကိုက်အများဆုံးအချိန်", "နောက်ကိုက်ချိန် {t}", "ရာသီဥတု သတိပေးချက်", "{t} အထိ", "အလွန်ပြင်းထန်", "ပြင်းထန်", "အသင့်အတင့်", "အသိပေးချက်", "+{n} ခု ထပ်မံ", "အသေးစိတ်", "မော်ဒယ် {m} ခုအနက် {n} ခု", "{t} မှ မိုးရွာနိုင်", "သွေးလွန်တုပ်ကွေး {p}: {l} · ၄ ပတ်အတွင်း {n} ဦး", "ပုံမှန်အောက်", "ပုံမှန်", "မြင့်တက်", "မြင့်", "မိုးရေချိန်ကိရိယာ", "အလင်းအာရုံခံကိရိယာ", "ကင်မရာ", "ခန့်မှန်းချက်", "ကမ်းခြေ အချိန်", "လှိုင်း {w} မီ", "ပေါက်ပွားမှု: {l}", "{t} ခန့်မှ မိုးရွာ · {m} မိနစ်ခန့်", "မိုးရွာနေ · {t} ခန့် တိတ်မည်", "နောက်တစ်နာရီ မိုးရွာမည်", "ရေကြီးနိုင်ခြေ", "မြေကြီး ရေဝနေပြီ", "မိုးသည်းထန်", "မိုးအလွန်သည်းထန်", "{h} နာရီအတွင်း {m} မမ", "နောက် 6 နာရီ +{m} မမ", "မိုးရေချိန်ကိရိယာ မရှိ · ခန့်မှန်းချက်သာ", "မိုးရေချိန်ကိရိယာ အော့ဖ်လိုင်း · ခန့်မှန်းချက်သာ", "24 နာရီအတွင်း သည်းထန် ≥ {a} မမ၊ အလွန်သည်းထန် ≥ {b} မမ", "ပြေး / အပြင်မှာ အလုပ်လုပ်", "အန္တရာယ် နည်း", "သတိထား", "အန္တရာယ် မြင့်", "ပြင်းထန်သော လေ့ကျင့်မှု ဖျက်သိမ်းပါ", "WBGT < {w}", "အိမ်တွင်း", "ပြတင်းပေါက်ဖွင့်ပါ", "ပြတင်းပေါက် ပိတ်ထားပါ", "လေဝင်လေထွက်ပေးခြင်း အကျိုးနည်း", "ယခုမှ {t} ခန့်အထိ ဖွင့်ပါ", "နောက် 24 နာရီ အပြင်က ပိုခြောက်", "အဲကွန်း / အစိုဓာတ်လျှော့စက် ဖွင့်ပါ", "အပြင်မှာ ပိုပူသလို ခံစားရ", "အပြင်မှာ ပိုစိုထိုင်း", "လေဝင်လေထွက်ချိန် {t}", "နှင်းရည်မှတ် အပြင် {o} · အတွင်း {i}", "နှင်းရည်မှတ် {d}", "မှို", "24 နာရီအတွင်း {h} နာရီ ≥ {p} %", "လေထုအရည်အသွေး", "ကောင်း", "အသင့်အတင့်", "ထိခိုက်လွယ်သူများအတွက် မကောင်း", "ကျန်းမာရေးနှင့် မညီ", "အလွန်မကောင်း", "အန္တရာယ်ရှိ", "မီးခိုးမြူ · ပြတင်းပေါက်ပိတ်ထားပါ", "လေ: ထိခိုက်လွယ်သူများ အပြင်ချိန်လျှော့ပါ", "လေမကောင်း · သင့်တော်သောအချိန်မရှိ", "အပြင်လေ မကောင်း", "နေရောင်ကာကွယ်မှု", "အသားအရေ နေလောင်သည်အထိ · အသားအရေအမျိုးအစား {s}", "နေလောင်နိုင်ခြေ မရှိ", "UV {u} · အသားအရေအမျိုးအစား {s}", "{m} မိနစ်", "{h} နာရီ", "{a} မတိုင်မီ · {b} နောက်ပိုင်း UV လုံခြုံ", "{b} နောက်ပိုင်း UV လုံခြုံ", "UV 3 အောက်တွင်ရှိနေမည်", "နေကာခရင်မ် 2 နာရီတိုင်းနှင့် ရေကူးပြီးနောက် ပြန်လိမ်းပါ", "ခန့်မှန်းချက်တွင် UV မပါ", "လက်ရှိ UV တန်ဖိုး မရှိ", "ခန့်မှန်းချက်တွင် နာရီအလိုက် UV မပါ", "ကာကွယ်မထားသော အသားအရေ အမျိုးအစား {s} အတွက် ခန့်မှန်းချက်သာ၊ ဆေးဘက်ဆိုင်ရာ အကြံပြုချက် မဟုတ်ပါ"],

  "zh-Hans": ["沥青 / 爪垫", "适合遛狗", "炎热 – 短时散步", "对爪垫太烫", "{t} 起可遛狗", "最佳户外时段", "没有合适时段", "晾衣", "可晾干至 {t}", "全天可晾干", "户外晾不干", "明天", "蚊子", "叮咬高峰 {t}", "雷暴正从{d}方向逼近 · 约 {m} 分钟后到达", "正在远离", "未靠近", "请待在室内至 {t}（30/30 规则）", "现在是叮咬高峰", "下次高峰 {t}", "天气预警", "至 {t}", "特别严重", "严重", "较重", "提示", "另有 {n} 条", "详情", "{m} 个模型中 {n} 个", "{t} 起可能有阵雨", "登革热 {p}：{l} · 4周内 {n} 例", "低于常年", "正常", "偏高", "高", "雨量计", "光照传感器", "摄像头", "预报", "海滩时段", "浪高 {w} 米", "滋生: {l}", "约 {t} 起有雨 · 约 {m} 分钟", "正在下雨 · 约 {t} 停", "未来一小时持续下雨", "洪涝风险", "土壤已饱和", "大雨", "暴雨", "{h} 小时 {m} 毫米", "未来 6 小时 +{m} 毫米", "无雨量计 · 仅预报", "雨量计离线 · 仅预报", "24 小时 ≥ {a} 毫米为大雨，≥ {b} 毫米为暴雨", "跑步 / 户外工作", "低风险", "注意", "高风险", "取消高强度训练", "WBGT < {w}", "室内", "开窗", "保持关窗", "开窗通风作用不大", "现在可开到约 {t}", "未来 24 小时室外更干燥", "开空调 / 除湿机", "室外体感更热", "室外更潮湿", "通风时段 {t}", "露点 室外 {o} · 室内 {i}", "露点 {d}", "霉菌", "24 小时内 {h} 小时 ≥ {p} %", "空气质量", "良好", "中等", "对敏感人群不健康", "不健康", "非常不健康", "危险", "霾 · 请关窗", "空气：敏感人群减少户外时间", "空气不健康 · 没有合适时段", "室外空气差", "防晒", "至晒伤 · 皮肤类型 {s}", "无晒伤风险", "UV {u} · 皮肤类型 {s}", "{m} 分钟", "{h} 小时", "{a} 前 · {b} 后紫外线安全", "{b} 后紫外线安全", "紫外线保持在 3 以下", "每 2 小时及游泳后补涂防晒霜", "预报中没有紫外线数据", "没有当前紫外线值", "预报中没有逐小时紫外线", "针对未防护的 {s} 型皮肤的估算，并非医疗建议"],

  "zh-Hant": ["瀝青 / 腳掌", "適合遛狗", "炎熱 – 短時散步", "對腳掌太燙", "{t} 起可遛狗", "最佳戶外時段", "沒有合適時段", "晾衣", "可晾乾至 {t}", "全天可晾乾", "戶外晾不乾", "明天", "蚊子", "叮咬高峰 {t}", "雷暴正從{d}方向逼近 · 約 {m} 分鐘後到達", "正在遠離", "未靠近", "請待在室內至 {t}（30/30 規則）", "現在是叮咬高峰", "下次高峰 {t}", "天氣警報", "至 {t}", "極嚴重", "嚴重", "中度", "提示", "另有 {n} 則", "詳情", "{m} 個模型中 {n} 個", "{t} 起可能有陣雨", "登革熱 {p}：{l} · 4週內 {n} 例", "低於常年", "正常", "偏高", "高", "雨量計", "光照感測器", "攝影機", "預報", "海灘時段", "浪高 {w} 公尺", "孳生: {l}", "約 {t} 起有雨 · 約 {m} 分鐘", "正在下雨 · 約 {t} 停", "未來一小時持續下雨", "洪澇風險", "土壤已飽和", "大雨", "豪雨", "{h} 小時 {m} 毫米", "未來 6 小時 +{m} 毫米", "無雨量計 · 僅預報", "雨量計離線 · 僅預報", "24 小時 ≥ {a} 毫米為大雨，≥ {b} 毫米為豪雨", "跑步 / 戶外工作", "低風險", "注意", "高風險", "取消高強度訓練", "WBGT < {w}", "室內", "開窗", "保持關窗", "開窗通風作用不大", "現在可開到約 {t}", "未來 24 小時室外更乾燥", "開冷氣 / 除濕機", "室外體感更熱", "室外更潮濕", "通風時段 {t}", "露點 室外 {o} · 室內 {i}", "露點 {d}", "黴菌", "24 小時內 {h} 小時 ≥ {p} %", "空氣品質", "良好", "普通", "對敏感族群不健康", "不健康", "非常不健康", "危害", "霾 · 請關窗", "空氣：敏感族群減少戶外時間", "空氣不健康 · 沒有合適時段", "室外空氣差", "防曬", "至曬傷 · 皮膚類型 {s}", "無曬傷風險", "UV {u} · 皮膚類型 {s}", "{m} 分鐘", "{h} 小時", "{a} 前 · {b} 後紫外線安全", "{b} 後紫外線安全", "紫外線維持在 3 以下", "每 2 小時及游泳後補擦防曬乳", "預報中沒有紫外線資料", "沒有目前紫外線值", "預報中沒有逐時紫外線", "針對未防護的 {s} 型皮膚的估算，並非醫療建議"],

  "ja": ["路面 / 肉球", "散歩OK", "暑い – 短めに", "肉球には熱すぎ", "{t} から散歩可", "外出のベストタイム", "適した時間なし", "洗濯物", "{t} まで乾く", "一日中乾く", "外では乾かない", "明日", "蚊", "刺されやすい時間 {t}", "雷雨が{d}から接近中 · 約 {m} 分で到達", "遠ざかっています", "接近していません", "{t} まで屋内に（30/30ルール）", "今が刺されやすい時間", "次のピーク {t}", "気象警報", "{t} まで", "特別警報級", "警報級", "注意報級", "情報", "ほか {n} 件", "詳細", "{m}モデル中{n}", "{t} からにわか雨の可能性", "デング熱 {p}：{l} · 4週間で {n} 件", "平年以下", "平年並み", "やや多い", "多い", "雨量計", "照度センサー", "カメラ", "予報", "ビーチ日和", "波 {w} m", "発生: {l}", "{t} 頃から雨 · 約 {m} 分", "雨 · {t} 頃にやむ", "この1時間は雨", "浸水リスク", "地盤が飽和", "大雨", "非常に激しい雨", "{h} 時間で {m} mm", "今後 6 時間 +{m} mm", "雨量計なし · 予報のみ", "雨量計オフライン · 予報のみ", "24 時間で大雨 ≥ {a} mm、非常に激しい雨 ≥ {b} mm", "ランニング / 屋外作業", "低リスク", "注意", "高リスク", "激しい運動は中止", "WBGT < {w}", "室内", "窓を開ける", "窓は閉めたまま", "換気の効果は小さい", "今から {t} ごろまで開ける", "今後 24 時間は外の方が乾燥", "エアコン / 除湿機を使用", "外の方が暑く感じる", "外の方が蒸し暑い", "換気タイム {t}", "露点 屋外 {o} · 室内 {i}", "露点 {d}", "カビ", "24 時間中 {h} 時間 ≥ {p} %", "大気質", "良好", "普通", "敏感な人に不健康", "不健康", "非常に不健康", "危険", "煙霧 · 窓を閉めて", "空気: 敏感な人は外出を控えめに", "空気が不健康 · 適した時間なし", "外の空気が悪い", "日焼け対策", "日焼けまで · スキンタイプ {s}", "日焼けのリスクなし", "UV {u} · スキンタイプ {s}", "{m} 分", "{h} 時間", "UV 安全: {a} 前 · {b} 以降", "UV 安全: {b} 以降", "UV は 3 未満のまま", "日焼け止めは 2 時間ごとと泳いだ後に塗り直し", "予報に UV がありません", "現在の UV 値がありません", "予報に時間ごとの UV がありません", "無防備な肌（スキンタイプ {s}）の目安で、医療上の助言ではありません"],

  "ko": ["아스팔트 / 발바닥", "산책 가능", "더움 – 짧게 산책", "발바닥에 너무 뜨거움", "{t}부터 산책 가능", "외출하기 좋은 시간", "적당한 시간 없음", "빨래", "{t}까지 마름", "하루 종일 마름", "밖에서는 안 마름", "내일", "모기", "물림 최다 {t}", "뇌우가 {d} 방향에서 접근 중 · 약 {m}분 후 도달", "멀어지는 중", "접근하지 않음", "{t}까지 실내에 머무르세요 (30/30 규칙)", "지금 물림 최다 시간", "다음 최다 시간 {t}", "기상 특보", "{t}까지", "매우 심각", "심각", "보통", "안내", "외 {n}건", "자세히", "모델 {m}개 중 {n}개", "{t}부터 소나기 가능", "뎅기열 {p}: {l} · 4주간 {n}건", "평년 이하", "평년 수준", "증가", "높음", "강우량계", "조도 센서", "카메라", "예보", "해변 시간", "파도 {w} m", "번식: {l}", "{t}경부터 비 · 약 {m}분", "비 오는 중 · {t}경 그침", "앞으로 한 시간 동안 비", "침수 위험", "땅이 포화됨", "호우", "매우 강한 비", "{h}시간 동안 {m} mm", "향후 6시간 +{m} mm", "우량계 없음 · 예보만", "우량계 오프라인 · 예보만", "24시간 호우 ≥ {a} mm, 매우 강함 ≥ {b} mm", "달리기 / 야외 작업", "낮은 위험", "주의", "높은 위험", "강도 높은 운동 취소", "WBGT < {w}", "실내", "창문 열기", "창문 닫아 두기", "환기 효과 적음", "지금부터 {t}경까지 열기", "향후 24시간 바깥이 더 건조", "에어컨 / 제습기 사용", "바깥 체감온도가 더 높음", "바깥이 더 습함", "환기 시간 {t}", "이슬점 실외 {o} · 실내 {i}", "이슬점 {d}", "곰팡이", "24시간 중 {h}시간 ≥ {p} %", "대기질", "좋음", "보통", "민감군에 나쁨", "나쁨", "매우 나쁨", "위험", "연무 · 창문을 닫으세요", "공기: 민감군은 외출 시간 줄이기", "공기 나쁨 · 적당한 시간 없음", "바깥 공기가 나쁨", "자외선 차단", "화상까지 · 피부 유형 {s}", "햇볕 화상 위험 없음", "UV {u} · 피부 유형 {s}", "{m}분", "{h}시간", "UV 안전: {a} 이전 · {b} 이후", "UV 안전: {b} 이후", "UV 3 미만 유지", "선크림은 2시간마다, 수영 후 다시 바르기", "예보에 UV 없음", "현재 UV 값 없음", "예보에 시간별 UV 없음", "보호하지 않은 피부 유형 {s} 기준 추정치이며 의학적 조언이 아닙니다"],

  "hi": ["डामर / पंजे", "टहलने के लिए ठीक", "गर्म – छोटी सैर", "पंजों के लिए बहुत गर्म", "{t} से टहलें", "बाहर जाने का सबसे अच्छा समय", "कोई अच्छा समय नहीं", "कपड़े सुखाना", "{t} तक सूखेंगे", "पूरे दिन सूखेंगे", "बाहर नहीं सूखेंगे", "कल", "मच्छर", "सबसे ज़्यादा काटते हैं {t}", "{d} से आंधी-तूफ़ान आ रहा है · लगभग {m} मिनट में यहाँ", "दूर जा रहा है", "पास नहीं आ रहा", "{t} तक घर के अंदर रहें (30/30 नियम)", "अभी काटने का चरम समय", "अगला चरम समय {t}", "मौसम चेतावनी", "{t} तक", "अत्यंत गंभीर", "गंभीर", "मध्यम", "सलाह", "+{n} और", "विवरण", "{m} में से {n} मॉडल", "{t} से बौछारें संभव", "डेंगू {p}: {l} · 4 सप्ताह में {n} मामले", "सामान्य से कम", "सामान्य", "बढ़ा हुआ", "उच्च", "वर्षामापी", "प्रकाश सेंसर", "कैमरा", "पूर्वानुमान", "समुद्र तट का समय", "लहरें {w} मी", "प्रजनन: {l}", "लगभग {t} से बारिश · लगभग {m} मिनट", "बारिश हो रही है · लगभग {t} तक थमेगी", "अगले एक घंटे बारिश", "बाढ़ का जोखिम", "ज़मीन पानी से भरी", "भारी बारिश", "बहुत भारी बारिश", "{h} घंटे में {m} मिमी", "अगले 6 घंटे +{m} मिमी", "वर्षामापी नहीं · केवल पूर्वानुमान", "वर्षामापी ऑफ़लाइन · केवल पूर्वानुमान", "24 घंटे में भारी ≥ {a} मिमी, बहुत भारी ≥ {b} मिमी", "दौड़ / बाहर काम", "कम जोखिम", "सावधानी", "उच्च जोखिम", "कड़ा अभ्यास रद्द करें", "WBGT < {w}", "घर के अंदर", "खिड़कियाँ खोलें", "खिड़कियाँ बंद रखें", "हवा देने से खास फ़र्क नहीं", "अभी ~{t} तक खोलें", "अगले 24 घंटे बाहर ज़्यादा सूखा", "AC / डीह्यूमिडिफ़ायर चलाएँ", "बाहर ज़्यादा गर्म महसूस होता है", "बाहर ज़्यादा उमस", "हवा देने का समय {t}", "ओसांक बाहर {o} · अंदर {i}", "ओसांक {d}", "फफूंद", "24 घंटे में {h} घंटे ≥ {p} %", "वायु गुणवत्ता", "अच्छी", "मध्यम", "संवेदनशील समूहों के लिए अस्वस्थ", "अस्वस्थ", "बहुत अस्वस्थ", "खतरनाक", "धुंध · खिड़कियाँ बंद रखें", "हवा: संवेदनशील लोग बाहर कम समय रहें", "हवा अस्वस्थ · कोई अच्छा समय नहीं", "बाहर की हवा खराब है", "धूप से बचाव", "सनबर्न तक · त्वचा प्रकार {s}", "सनबर्न का खतरा नहीं", "UV {u} · त्वचा प्रकार {s}", "{m} मिनट", "{h} घंटे", "UV सुरक्षित {a} से पहले · {b} के बाद", "UV सुरक्षित {b} के बाद", "UV 3 से नीचे रहेगा", "हर 2 घंटे और तैरने के बाद सनस्क्रीन दोबारा लगाएँ", "पूर्वानुमान में UV नहीं", "वर्तमान UV मान नहीं", "पूर्वानुमान में घंटेवार UV नहीं", "बिना सुरक्षा वाली त्वचा प्रकार {s} का अनुमान, चिकित्सा सलाह नहीं"],

  "bn": ["পিচ রাস্তা / থাবা", "হাঁটার জন্য ঠিক আছে", "গরম – অল্প হাঁটুন", "থাবার জন্য খুব গরম", "{t} থেকে হাঁটা যাবে", "বাইরে যাওয়ার সেরা সময়", "ভালো সময় নেই", "কাপড় শুকানো", "{t} পর্যন্ত শুকাবে", "সারাদিন শুকাবে", "বাইরে শুকাবে না", "আগামীকাল", "মশা", "সবচেয়ে বেশি কামড়ায় {t}", "{d} দিক থেকে বজ্রঝড় এগিয়ে আসছে · প্রায় {m} মিনিটে পৌঁছাবে", "দূরে সরে যাচ্ছে", "কাছে আসছে না", "{t} পর্যন্ত ঘরে থাকুন (30/30 নিয়ম)", "এখন কামড়ের সর্বোচ্চ সময়", "পরবর্তী সর্বোচ্চ সময় {t}", "আবহাওয়া সতর্কতা", "{t} পর্যন্ত", "অত্যন্ত গুরুতর", "গুরুতর", "মাঝারি", "পরামর্শ", "+আরও {n}টি", "বিস্তারিত", "{m}টির মধ্যে {n}টি মডেল", "{t} থেকে বৃষ্টির সম্ভাবনা", "ডেঙ্গু {p}: {l} · ৪ সপ্তাহে {n}টি কেস", "স্বাভাবিকের নিচে", "স্বাভাবিক", "বেড়েছে", "উচ্চ", "বৃষ্টিমাপক", "আলো সেন্সর", "ক্যামেরা", "পূর্বাভাস", "সৈকতের সময়", "ঢেউ {w} মি", "প্রজনন: {l}", "প্রায় {t} থেকে বৃষ্টি · প্রায় {m} মিনিট", "বৃষ্টি হচ্ছে · প্রায় {t} এ থামবে", "আগামী এক ঘণ্টা বৃষ্টি", "বন্যার ঝুঁকি", "মাটি জলে পরিপূর্ণ", "ভারী বৃষ্টি", "অতি ভারী বৃষ্টি", "{h} ঘণ্টায় {m} মিমি", "পরের 6 ঘণ্টা +{m} মিমি", "বৃষ্টিমাপক নেই · শুধু পূর্বাভাস", "বৃষ্টিমাপক অফলাইন · শুধু পূর্বাভাস", "24 ঘণ্টায় ভারী ≥ {a} মিমি, অতি ভারী ≥ {b} মিমি", "দৌড় / বাইরে কাজ", "কম ঝুঁকি", "সতর্কতা", "উচ্চ ঝুঁকি", "কঠোর অনুশীলন বাতিল করুন", "WBGT < {w}", "ঘরের ভিতরে", "জানালা খুলুন", "জানালা বন্ধ রাখুন", "বাতাস চলাচলে তেমন লাভ নেই", "এখন ~{t} পর্যন্ত খুলুন", "আগামী 24 ঘণ্টা বাইরে বেশি শুষ্ক", "AC / ডিহিউমিডিফায়ার চালান", "বাইরে বেশি গরম লাগে", "বাইরে বেশি আর্দ্র", "বাতাস চলাচলের সময় {t}", "শিশিরাঙ্ক বাইরে {o} · ভিতরে {i}", "শিশিরাঙ্ক {d}", "ছত্রাক", "24 ঘণ্টায় {h} ঘণ্টা ≥ {p} %", "বায়ুর মান", "ভালো", "মাঝারি", "সংবেদনশীলদের জন্য অস্বাস্থ্যকর", "অস্বাস্থ্যকর", "খুব অস্বাস্থ্যকর", "বিপজ্জনক", "ধোঁয়াশা · জানালা বন্ধ রাখুন", "বায়ু: সংবেদনশীলরা বাইরে কম সময় থাকুন", "বায়ু অস্বাস্থ্যকর · ভালো সময় নেই", "বাইরের বাতাস খারাপ", "রোদ থেকে সুরক্ষা", "রোদে পোড়া পর্যন্ত · ত্বকের ধরন {s}", "রোদে পোড়ার ঝুঁকি নেই", "UV {u} · ত্বকের ধরন {s}", "{m} মিনিট", "{h} ঘণ্টা", "UV নিরাপদ {a}-এর আগে · {b}-এর পরে", "UV নিরাপদ {b}-এর পরে", "UV 3-এর নিচে থাকবে", "প্রতি 2 ঘণ্টায় ও সাঁতারের পর আবার সানস্ক্রিন লাগান", "পূর্বাভাসে UV নেই", "বর্তমান UV মান নেই", "পূর্বাভাসে ঘণ্টাভিত্তিক UV নেই", "সুরক্ষাহীন ত্বক, ধরন {s}-এর জন্য আনুমানিক, চিকিৎসা পরামর্শ নয়"],

  "ne": ["पिच सडक / पन्जा", "हिँडाउन ठीक", "गर्मी – छोटो हिँडाइ", "पन्जाका लागि धेरै तातो", "{t} बाट हिँडाउनुहोस्", "बाहिर जाने उत्तम समय", "राम्रो समय छैन", "लुगा सुकाउने", "{t} सम्म सुक्छ", "दिनभर सुक्छ", "बाहिर सुक्दैन", "भोलि", "लामखुट्टे", "सबैभन्दा बढी टोक्ने {t}", "{d} बाट चट्याङसहितको आँधी नजिकिँदैछ · करिब {m} मिनेटमा यहाँ", "टाढा जाँदैछ", "नजिक आउँदैन", "{t} सम्म भित्रै बस्नुहोस् (30/30 नियम)", "अहिले टोक्ने चरम समय", "अर्को चरम समय {t}", "मौसम चेतावनी", "{t} सम्म", "अत्यन्त गम्भीर", "गम्भीर", "मध्यम", "सूचना", "+{n} थप", "विवरण", "{m} मध्ये {n} मोडेल", "{t} देखि वर्षाको सम्भावना", "डेंगु {p}: {l} · ४ हप्तामा {n} बिरामी", "सामान्यभन्दा कम", "सामान्य", "बढेको", "उच्च", "वर्षामापक", "प्रकाश सेन्सर", "क्यामेरा", "पूर्वानुमान", "समुद्र तटको समय", "छाल {w} मि", "प्रजनन: {l}", "लगभग {t} देखि वर्षा · लगभग {m} मिनेट", "वर्षा भइरहेको · लगभग {t} मा रोकिन्छ", "अर्को एक घण्टा वर्षा", "बाढीको जोखिम", "जमिन पानीले भरिएको", "भारी वर्षा", "अति भारी वर्षा", "{h} घण्टामा {m} मिमि", "आगामी 6 घण्टा +{m} मिमि", "वर्षामापक छैन · पूर्वानुमान मात्र", "वर्षामापक अफलाइन · पूर्वानुमान मात्र", "24 घण्टामा भारी ≥ {a} मिमि, अति भारी ≥ {b} मिमि", "दौड / बाहिर काम", "कम जोखिम", "सावधानी", "उच्च जोखिम", "कडा अभ्यास रद्द गर्नुहोस्", "WBGT < {w}", "घरभित्र", "झ्याल खोल्नुहोस्", "झ्याल बन्द राख्नुहोस्", "हावा खेलाउँदा खासै फरक पर्दैन", "अहिले ~{t} सम्म खोल्नुहोस्", "अर्को 24 घण्टा बाहिर बढी सुक्खा", "AC / डिह्युमिडिफायर चलाउनुहोस्", "बाहिर बढी तातो महसुस हुन्छ", "बाहिर बढी ओसिलो", "हावा खेलाउने समय {t}", "शीतबिन्दु बाहिर {o} · भित्र {i}", "शीतबिन्दु {d}", "ढुसी", "24 घण्टामा {h} घण्टा ≥ {p} %", "वायुको गुणस्तर", "राम्रो", "मध्यम", "संवेदनशील समूहका लागि अस्वस्थ", "अस्वस्थ", "धेरै अस्वस्थ", "खतरनाक", "धुवाँकुइरो · झ्याल बन्द राख्नुहोस्", "हावा: संवेदनशीलहरू बाहिर कम समय बस्नुहोस्", "हावा अस्वस्थ · राम्रो समय छैन", "बाहिरको हावा खराब छ", "घामबाट सुरक्षा", "घामले पोल्नेसम्म · छालाको प्रकार {s}", "घामले पोल्ने जोखिम छैन", "UV {u} · छालाको प्रकार {s}", "{m} मिनेट", "{h} घण्टा", "UV सुरक्षित {a} अघि · {b} पछि", "UV सुरक्षित {b} पछि", "UV 3 भन्दा तल रहन्छ", "हरेक 2 घण्टा र पौडीपछि सनस्क्रिन फेरि लगाउनुहोस्", "पूर्वानुमानमा UV छैन", "हालको UV मान छैन", "पूर्वानुमानमा घण्टाअनुसार UV छैन", "सुरक्षा नगरिएको छाला, प्रकार {s} का लागि अनुमान, चिकित्सा सल्लाह होइन"],

  "si": ["තාර පාර / පාද", "ඇවිදීමට හොඳයි", "උණුසුම් – කෙටියෙන් ඇවිදින්න", "පාදවලට ඉතා උණුසුම්", "{t} සිට ඇවිදින්න", "එළියට යාමට හොඳම කාලය", "සුදුසු කාලයක් නැත", "රෙදි වියළීම", "{t} දක්වා වියළේ", "දවස පුරා වියළේ", "එළියේ වියළෙන්නේ නැත", "හෙට", "මදුරුවන්", "වැඩිම දෂ්ට කිරීම් {t}", "{d} දෙසින් ගිගුරුම් කුණාටුවක් ළං වෙයි · මිනි {m} කින් පමණ මෙහි", "ඈත් වෙමින්", "ළං නොවේ", "{t} දක්වා ඇතුළත සිටින්න (30/30 රීතිය)", "දැන් දෂ්ට කිරීම් වැඩිම කාලය", "ඊළඟ උපරිම කාලය {t}", "කාලගුණ අනතුරු ඇඟවීම", "{t} දක්වා", "ඉතා දරුණු", "දරුණු", "මධ්‍යම", "උපදෙස්", "+තවත් {n}", "විස්තර", "ආකෘති {m}න් {n}ක්", "{t} සිට වැසි ඇති විය හැක", "ඩෙංගු {p}: {l} · සති 4 තුළ රෝගීන් {n}", "සාමාන්‍යයට අඩු", "සාමාන්‍ය", "ඉහළ ගොස්", "ඉහළ", "වැසි මානය", "ආලෝක සංවේදකය", "කැමරාව", "පුරෝකථනය", "වෙරළ කාලය", "රළ {w} මී", "බෝවීම: {l}", "ආසන්න {t} සිට වැසි · ආසන්න {m} මිනි", "වැසි වැටේ · ආසන්න {t} ට නවතී", "ඉදිරි පැය පුරා වැසි", "ගංවතුර අවදානම", "පස ජලයෙන් සංතෘප්තයි", "අධික වැසි", "ඉතා අධික වැසි", "පැය {h} තුළ මි.මී. {m}", "ඊළඟ පැය 6 +{m} මි.මී.", "වර්ෂාමානයක් නැත · අනාවැකිය පමණි", "වර්ෂාමානය නොබැඳි · අනාවැකිය පමණි", "පැය 24 තුළ අධික ≥ මි.මී. {a}, ඉතා අධික ≥ මි.මී. {b}", "දිවීම / එළිමහනේ වැඩ", "අඩු අවදානම", "ප්‍රවේශම් වන්න", "ඉහළ අවදානම", "දැඩි පුහුණුව අවලංගු කරන්න", "WBGT < {w}", "ගෘහස්ථ", "ජනෙල් අරින්න", "ජනෙල් වසා තබන්න", "වාතාශ්‍රයෙන් වැඩි ප්‍රයෝජනයක් නැත", "දැන් ~{t} දක්වා අරින්න", "ඉදිරි පැය 24 එළිය වඩා වියළියි", "AC / තෙතමනය අඩු කරන යන්ත්‍රය දමන්න", "එළියේ වඩා උණුසුම් ලෙස දැනේ", "එළියේ වඩා තෙතමනය", "වාතාශ්‍රය කාලය {t}", "පිනි අංකය එළිය {o} · ඇතුළ {i}", "පිනි අංකය {d}", "දිලීර", "පැය 24 තුළ පැය {h} ≥ {p} %", "වායු ගුණත්වය", "හොඳයි", "මධ්‍යස්ථ", "සංවේදී කණ්ඩායම්වලට අහිතකර", "අහිතකර", "ඉතා අහිතකර", "අනතුරුදායක", "දුම් මීදුම · ජනෙල් වසා තබන්න", "වාතය: සංවේදී අය එළියේ කාලය අඩු කරන්න", "වාතය අහිතකර · සුදුසු කාලයක් නැත", "පිටත වාතය නරකයි", "හිරු ආරක්ෂාව", "හිරු පිළිස්සෙන තුරු · සම වර්ගය {s}", "හිරු පිළිස්සීමේ අවදානමක් නැත", "UV {u} · සම වර්ගය {s}", "මිනිත්තු {m}", "පැය {h}", "UV ආරක්ෂිතයි {a} ට පෙර · {b} න් පසු", "UV ආරක්ෂිතයි {b} න් පසු", "UV 3 ට අඩුව පවතී", "සෑම පැය 2 කට වරක් සහ පිහිනීමෙන් පසු සන්ස්ක්‍රීන් නැවත ආලේප කරන්න", "අනාවැකියේ UV නැත", "වත්මන් UV අගයක් නැත", "අනාවැකියේ පැයෙන් පැය UV නැත", "ආරක්ෂා නොකළ සම, වර්ගය {s} සඳහා ඇස්තමේන්තුවකි, වෛද්‍ය උපදෙසක් නොවේ"],

  "ta": ["தார் சாலை / பாதம்", "நடைக்கு ஏற்றது", "வெப்பம் – குறுகிய நடை", "பாதங்களுக்கு மிகவும் சூடு", "{t} முதல் நடை", "வெளியே செல்ல சிறந்த நேரம்", "நல்ல நேரம் இல்லை", "துணி காயவைத்தல்", "{t} வரை காயும்", "நாள் முழுவதும் காயும்", "வெளியே காயாது", "நாளை", "கொசுக்கள்", "அதிக கடி {t}", "{d} திசையிலிருந்து இடியுடன் கூடிய புயல் நெருங்குகிறது · சுமார் {m} நிமிடத்தில் இங்கே", "விலகிச் செல்கிறது", "நெருங்கவில்லை", "{t} வரை உள்ளே இருங்கள் (30/30 விதி)", "இப்போது அதிக கடி நேரம்", "அடுத்த உச்ச நேரம் {t}", "வானிலை எச்சரிக்கை", "{t} வரை", "மிகக் கடுமையான", "கடுமையான", "மிதமான", "அறிவுறுத்தல்", "+மேலும் {n}", "விவரங்கள்", "{m} மாதிரிகளில் {n}", "{t} முதல் மழைக்கு வாய்ப்பு", "டெங்கு {p}: {l} · 4 வாரங்களில் {n} பேர்", "இயல்புக்கு குறைவு", "இயல்பு", "அதிகரிப்பு", "அதிகம்", "மழைமானி", "ஒளி உணரி", "கேமரா", "முன்னறிவிப்பு", "கடற்கரை நேரம்", "அலைகள் {w} மீ", "இனப்பெருக்கம்: {l}", "சுமார் {t} முதல் மழை · சுமார் {m} நிமி", "மழை பெய்கிறது · சுமார் {t} நிற்கும்", "அடுத்த ஒரு மணி நேரம் மழை", "வெள்ள அபாயம்", "நிலம் நீரால் நிறைவுற்றது", "கனமழை", "மிகக் கனமழை", "{h} மணி நேரத்தில் {m} மி.மீ.", "அடுத்த 6 மணி நேரம் +{m} மி.மீ.", "மழைமானி இல்லை · முன்னறிவிப்பு மட்டும்", "மழைமானி ஆஃப்லைன் · முன்னறிவிப்பு மட்டும்", "24 மணி நேரத்தில் கனமழை ≥ {a} மி.மீ., மிகக் கனமழை ≥ {b} மி.மீ.", "ஓட்டம் / வெளியில் வேலை", "குறைந்த அபாயம்", "எச்சரிக்கை", "அதிக அபாயம்", "கடும் பயிற்சியை ரத்து செய்யவும்", "WBGT < {w}", "உட்புறம்", "ஜன்னல்களைத் திறக்கவும்", "ஜன்னல்களை மூடி வைக்கவும்", "காற்றோட்டத்தால் பெரிய பயன் இல்லை", "இப்போது ~{t} வரை திறக்கவும்", "அடுத்த 24 மணி நேரம் வெளியே உலர்ந்தது", "AC / ஈரப்பதம் நீக்கியை இயக்கவும்", "வெளியே அதிக வெப்பமாக உணர்கிறது", "வெளியே அதிக ஈரப்பதம்", "காற்றோட்ட நேரம் {t}", "பனிப்புள்ளி வெளியே {o} · உள்ளே {i}", "பனிப்புள்ளி {d}", "பூஞ்சை", "24 மணி நேரத்தில் {h} மணி ≥ {p} %", "காற்றின் தரம்", "நல்லது", "மிதமானது", "உணர்திறன் உள்ளவர்களுக்கு ஆரோக்கியமற்றது", "ஆரோக்கியமற்றது", "மிகவும் ஆரோக்கியமற்றது", "அபாயகரமானது", "புகைமூட்டம் · ஜன்னல்களை மூடி வைக்கவும்", "காற்று: உணர்திறன் உள்ளவர்கள் வெளியே நேரத்தைக் குறைக்கவும்", "காற்று ஆரோக்கியமற்றது · நல்ல நேரம் இல்லை", "வெளிக் காற்று மோசம்", "வெயில் பாதுகாப்பு", "வெயில் எரிச்சல் வரை · தோல் வகை {s}", "வெயில் எரிச்சல் அபாயம் இல்லை", "UV {u} · தோல் வகை {s}", "{m} நிமிடம்", "{h} மணி", "UV பாதுகாப்பானது {a} முன் · {b} பின்", "UV பாதுகாப்பானது {b} பின்", "UV 3 க்குக் கீழே இருக்கும்", "ஒவ்வொரு 2 மணி நேரமும் நீச்சலுக்குப் பின்னும் சன்ஸ்கிரீன் மீண்டும் பூசவும்", "முன்னறிவிப்பில் UV இல்லை", "தற்போதைய UV மதிப்பு இல்லை", "முன்னறிவிப்பில் மணிநேர UV இல்லை", "பாதுகாப்பற்ற தோல் வகை {s} க்கான மதிப்பீடு, மருத்துவ ஆலோசனை அல்ல"],

};

// expand the compact source into nested key objects: I18N.th.cond["cloudy"], I18N.th.heat.normal, I18N.th.feels_like ...
const I18N = {};
for (const [lang, src] of Object.entries(I18N_SRC)) {
  const o = {};
  for (const g of ["cond", "heat", "dew", "uv", "trend", "tab"]) { o[g] = {}; I18N_KEYS[g].forEach((k, i) => { if (src[g] && src[g][i] !== undefined) o[g][k] = src[g][i]; }); }
  if (src.bft) o.bft = src.bft;
  I18N_KEYS.flat.forEach((k, i) => { if (src.flat && src.flat[i] !== undefined) o[k] = src.flat[i]; });
  I18N_KEYS.extra.forEach((k, i) => { const ex = I18N_EXTRA[lang]; if (ex && ex[i] !== undefined) o[k] = ex[i]; });
  I18N[lang] = o;
}

// v1.8 visual editor: labels in the order of I18N_ED_KEYS (missing ones fall back to English), help texts per key
const I18N_ED_KEYS = ["sec_basic", "sec_sensors", "sec_planner", "sec_sea", "sec_alerts", "sec_look", "weather", "name", "sources", "sun", "language", "climate", "temperature", "humidity", "pressure", "pressure_trend", "elevation", "pressure_offset", "solar_radiation", "rain_rate", "illuminance", "illuminance_factor", "illuminance_max", "observed_condition", "wind_gust", "insights", "best_max_feels", "best_max_uv", "breeding", "dengue", "beach", "waves", "beach_max_wave", "beach_max_uv", "nowcast", "sea_temperature", "tide", "lightning_distance", "lightning_counter", "lightning_azimuth", "lightning_alert_km", "cyclone", "cyclone_alert_km", "alerts_auto", "alerts", "alert_areas", "alert_min_severity", "alert_max_age", "show_week", "show_hours", "show_hours_compact", "asset_path", "tropical_mode", "rain_consensus", "glow", "opt_auto", "climate_tropical", "climate_subtropical", "climate_temperate", "sev_minor", "sev_moderate", "sev_severe", "sev_extreme", "radar_note", "flood", "flood_heavy_mm", "flood_very_heavy_mm", "activity", "activity_max_wbgt", "units", "units_metric", "units_imperial", "sec_indoor", "room", "indoor_mold_rh", "air_quality", "pm25", "sun_protection", "skin_type"];
const I18N_ED_SRC = {
  "en": ["Basics", "Own sensors", "Day planner", "Sea & thunderstorms", "Warnings", "Appearance", "Weather entity", "Name", "Weather sources", "Sun entity", "Language", "Climate zone", "Temperature sensor", "Humidity sensor", "Pressure sensor", "Pressure trend sensor", "Elevation", "Pressure offset", "Solar radiation sensor", "Rain gauge (rate or total)", "Illuminance sensor", "Lux per W/m²", "Illuminance sensor maximum", "Observed sky condition", "Wind gust sensor", "Day insights", "Best time outside: max. feels-like", "Best time outside: max. UV", "Mosquito breeding outlook", "Dengue level", "Beach time", "Wave height sensor", "Beach: max. wave height", "Beach: max. UV", "Rain nowcast sensor", "Sea temperature sensor", "Tide sensor", "Lightning distance", "Lightning counter", "Lightning direction", "Thunderstorm alert distance", "Tropical cyclone sensor", "Cyclone alert distance", "Find alert sensors automatically", "Alert entities", "Alert areas", "Minimum severity", "Max. alert age", "Show week strip", "Hours in the hourly tab", "Hours in the compact row", "Icon pack path", "Tropical icons", "Rain outlook from all sources", "Gold glow", "Automatic", "Tropical", "Subtropical", "Temperate", "Minor", "Moderate", "Severe", "Extreme", "The radar tab (radar_card) holds a whole card configuration and is set in the code editor (YAML).", "Flood risk", "Flood: heavy rain from (mm in 24 h)", "Flood: very heavy rain from (mm in 24 h)", "Run / work outside (WBGT)", "Run / work: WBGT limit (°C)", "Units", "Metric (°C, km/h, hPa, mm)", "Imperial (°F, mph, inHg, in)", "Indoor", "Room", "Mould risk from (humidity %)", "Air quality index sensor (AQI)", "PM2.5 sensor (µg/m³)", "Sun protection", "Skin type (Fitzpatrick 1–6)"],

  "de": ["Basis", "Eigene Sensoren", "Tagesplaner", "Meer & Gewitter", "Warnungen", "Aussehen", "Wetter-Entität", "Name", "Wetterquellen", "Sonnen-Entität", "Sprache", "Klimazone", "Temperatursensor", "Feuchtesensor", "Luftdrucksensor", "Drucktendenz-Sensor", "Höhe", "Druck-Korrektur", "Strahlungssensor", "Regenmesser (Rate oder Summe)", "Helligkeitssensor", "Lux pro W/m²", "Maximum des Helligkeitssensors", "Beobachteter Himmel", "Böen-Sensor", "Tageshinweise", "Beste Zeit draußen: max. gefühlt", "Beste Zeit draußen: max. UV", "Mücken-Brutlage", "Dengue-Stufe", "Strandzeit", "Wellenhöhen-Sensor", "Strand: max. Wellenhöhe", "Strand: max. UV", "Regen-Kurzfrist-Sensor", "Wassertemperatur-Sensor", "Gezeiten-Sensor", "Blitz-Entfernung", "Blitz-Zähler", "Blitz-Richtung", "Gewitter-Warnabstand", "Tropensturm-Sensor", "Zyklon-Warnabstand", "Warn-Sensoren automatisch finden", "Warn-Entitäten", "Warngebiete", "Mindest-Schweregrad", "Max. Alter einer Warnung", "Wochenleiste zeigen", "Stunden im Stunden-Reiter", "Stunden in der Kompaktzeile", "Pfad zum Icon-Paket", "Tropische Icons", "Regenaussicht aus allen Quellen", "Goldener Schein", "Automatisch", "Tropisch", "Subtropisch", "Gemäßigt", "Gering", "Mäßig", "Schwer", "Extrem", "Der Radar-Reiter (radar_card) enthält eine ganze Kartenkonfiguration und wird im Code-Editor (YAML) eingestellt.", "Überflutungsrisiko", "Überflutung: Starkregen ab (mm in 24 h)", "Überflutung: sehr starker Regen ab (mm in 24 h)", "Laufen / Arbeiten draußen (WBGT)", "Laufen / Arbeiten: WBGT-Grenze (°C)", "Einheiten", "Metrisch (°C, km/h, hPa, mm)", "Imperial (°F, mph, inHg, in)", "Innen", "Raum", "Schimmelrisiko ab (Feuchte %)", "Luftqualitätsindex-Sensor (AQI)", "PM2.5-Sensor (µg/m³)", "Sonnenschutz", "Hauttyp (Fitzpatrick 1–6)"],

  "th": ["พื้นฐาน", "เซ็นเซอร์ของคุณ", "วางแผนวัน", "ทะเลและพายุฝนฟ้าคะนอง", "คำเตือน", "รูปลักษณ์", "เอนทิตีสภาพอากาศ", "ชื่อ", "แหล่งข้อมูลสภาพอากาศ", "เอนทิตีดวงอาทิตย์", "ภาษา", "เขตภูมิอากาศ", "เซ็นเซอร์อุณหภูมิ", "เซ็นเซอร์ความชื้น", "เซ็นเซอร์ความกดอากาศ", "เซ็นเซอร์แนวโน้มความกดอากาศ", "ความสูง", "ค่าชดเชยความกดอากาศ", "เซ็นเซอร์รังสีดวงอาทิตย์", "มาตรวัดฝน (อัตราหรือยอดรวม)", "เซ็นเซอร์ความสว่าง", "ลักซ์ต่อ W/m²", "ค่าสูงสุดของเซ็นเซอร์ความสว่าง", "สภาพท้องฟ้าที่สังเกต", "เซ็นเซอร์ลมกระโชก", "คำแนะนำประจำวัน", "เวลาออกนอกบ้าน: อุณหภูมิที่รู้สึกสูงสุด", "เวลาออกนอกบ้าน: UV สูงสุด", "แนวโน้มการเพาะพันธุ์ยุง", "ระดับไข้เลือดออก", "เวลาเที่ยวทะเล", "เซ็นเซอร์ความสูงคลื่น", "ทะเล: ความสูงคลื่นสูงสุด", "ทะเล: UV สูงสุด", "เซ็นเซอร์พยากรณ์ฝนระยะสั้น", "เซ็นเซอร์อุณหภูมิน้ำทะเล", "เซ็นเซอร์น้ำขึ้นน้ำลง", "ระยะฟ้าผ่า", "ตัวนับฟ้าผ่า", "ทิศทางฟ้าผ่า", "ระยะเตือนพายุฝนฟ้าคะนอง", "เซ็นเซอร์พายุหมุนเขตร้อน", "ระยะเตือนพายุหมุน", "ค้นหาเซ็นเซอร์คำเตือนอัตโนมัติ", "เอนทิตีคำเตือน", "พื้นที่คำเตือน", "ความรุนแรงขั้นต่ำ", "อายุคำเตือนสูงสุด", "แสดงแถบสัปดาห์", "จำนวนชั่วโมงในแท็บรายชั่วโมง", "จำนวนชั่วโมงในแถวย่อ", "พาธชุดไอคอน", "ไอคอนเขตร้อน", "แนวโน้มฝนจากทุกแหล่ง", "แสงสีทอง", "อัตโนมัติ", "เขตร้อน", "กึ่งเขตร้อน", "เขตอบอุ่น", "เล็กน้อย", "ปานกลาง", "รุนแรง", "รุนแรงมาก", null, "ความเสี่ยงน้ำท่วม", "น้ำท่วม: ฝนหนักตั้งแต่ (มม. ใน 24 ชม.)", "น้ำท่วม: ฝนหนักมากตั้งแต่ (มม. ใน 24 ชม.)", "วิ่ง / ทำงานกลางแจ้ง (WBGT)", "วิ่ง / ทำงาน: เกณฑ์ WBGT (°C)", "หน่วย", "เมตริก (°C, km/h, hPa, mm)", "อิมพีเรียล (°F, mph, inHg, in)", "ในบ้าน", "ห้อง", "เสี่ยงเชื้อราตั้งแต่ (ความชื้น %)", "เซ็นเซอร์ดัชนีคุณภาพอากาศ (AQI)", "เซ็นเซอร์ PM2.5 (µg/m³)", "ป้องกันแดด", "ประเภทผิว (Fitzpatrick 1–6)"],

  "vi": ["Cơ bản", "Cảm biến riêng", "Lập kế hoạch ngày", "Biển & giông bão", "Cảnh báo", "Giao diện", "Thực thể thời tiết", "Tên", "Nguồn thời tiết", "Thực thể mặt trời", "Ngôn ngữ", "Vùng khí hậu", "Cảm biến nhiệt độ", "Cảm biến độ ẩm", "Cảm biến áp suất", "Cảm biến xu hướng áp suất", "Độ cao", "Bù áp suất", "Cảm biến bức xạ mặt trời", "Máy đo mưa (cường độ hoặc tổng)", "Cảm biến độ rọi", "Lux trên W/m²", "Giá trị tối đa của cảm biến độ rọi", "Bầu trời quan sát", "Cảm biến gió giật", "Gợi ý trong ngày", "Thời gian ra ngoài: cảm nhận tối đa", "Thời gian ra ngoài: UV tối đa", "Dự báo muỗi sinh sản", "Mức sốt xuất huyết", "Giờ đi biển", "Cảm biến độ cao sóng", "Biển: sóng cao tối đa", "Biển: UV tối đa", "Cảm biến mưa ngắn hạn", "Cảm biến nhiệt độ nước biển", "Cảm biến thủy triều", "Khoảng cách sét", "Bộ đếm sét", "Hướng sét", "Khoảng cách cảnh báo giông", "Cảm biến bão nhiệt đới", "Khoảng cách cảnh báo bão", "Tự động tìm cảm biến cảnh báo", "Thực thể cảnh báo", "Khu vực cảnh báo", "Mức nghiêm trọng tối thiểu", "Thời hạn cảnh báo tối đa", "Hiện dải tuần", "Số giờ ở thẻ theo giờ", "Số giờ ở hàng thu gọn", "Đường dẫn bộ biểu tượng", "Biểu tượng nhiệt đới", "Dự báo mưa từ mọi nguồn", "Viền vàng phát sáng", "Tự động", "Nhiệt đới", "Cận nhiệt đới", "Ôn đới", "Nhẹ", "Trung bình", "Nghiêm trọng", "Cực đoan", null, "Nguy cơ ngập lụt", "Ngập lụt: mưa to từ (mm trong 24 giờ)", "Ngập lụt: mưa rất to từ (mm trong 24 giờ)", "Chạy bộ / làm việc ngoài trời (WBGT)", "Chạy / làm việc: ngưỡng WBGT (°C)", "Đơn vị", "Hệ mét (°C, km/h, hPa, mm)", "Hệ Anh (°F, mph, inHg, in)", "Trong nhà", "Phòng", "Nguy cơ nấm mốc từ (độ ẩm %)", "Cảm biến chỉ số chất lượng không khí (AQI)", "Cảm biến PM2.5 (µg/m³)", "Chống nắng", "Loại da (Fitzpatrick 1–6)"],

  "id": ["Dasar", "Sensor sendiri", "Perencana hari", "Laut & badai petir", "Peringatan", "Tampilan", "Entitas cuaca", "Nama", "Sumber cuaca", "Entitas matahari", "Bahasa", "Zona iklim", "Sensor suhu", "Sensor kelembapan", "Sensor tekanan", "Sensor tren tekanan", "Ketinggian", "Koreksi tekanan", "Sensor radiasi matahari", "Penakar hujan (laju atau total)", "Sensor iluminasi", "Lux per W/m²", "Maksimum sensor iluminasi", "Kondisi langit teramati", "Sensor hembusan angin", "Wawasan harian", "Waktu terbaik di luar: maks. terasa", "Waktu terbaik di luar: maks. UV", "Prakiraan perkembangbiakan nyamuk", "Tingkat DBD", "Waktu pantai", "Sensor tinggi gelombang", "Pantai: maks. tinggi gelombang", "Pantai: maks. UV", "Sensor hujan jangka pendek", "Sensor suhu laut", "Sensor pasang surut", "Jarak petir", "Penghitung petir", "Arah petir", "Jarak peringatan badai petir", "Sensor siklon tropis", "Jarak peringatan siklon", "Cari sensor peringatan otomatis", "Entitas peringatan", "Wilayah peringatan", "Tingkat keparahan minimum", "Umur maks. peringatan", "Tampilkan strip minggu", "Jam di tab per jam", "Jam di baris ringkas", "Jalur paket ikon", "Ikon tropis", "Prakiraan hujan dari semua sumber", "Cahaya emas", "Otomatis", "Tropis", "Subtropis", "Sedang", "Ringan", "Sedang", "Parah", "Ekstrem", null, "Risiko banjir", "Banjir: hujan lebat mulai (mm dalam 24 jam)", "Banjir: hujan sangat lebat mulai (mm dalam 24 jam)", "Lari / kerja di luar (WBGT)", "Lari / kerja: batas WBGT (°C)", "Satuan", "Metrik (°C, km/h, hPa, mm)", "Imperial (°F, mph, inHg, in)", "Dalam ruangan", "Ruangan", "Risiko jamur mulai (kelembapan %)", "Sensor indeks kualitas udara (AQI)", "Sensor PM2.5 (µg/m³)", "Perlindungan matahari", "Tipe kulit (Fitzpatrick 1–6)"],

  "ms": ["Asas", "Sensor sendiri", "Perancang hari", "Laut & ribut petir", "Amaran", "Rupa", "Entiti cuaca", "Nama", "Sumber cuaca", "Entiti matahari", "Bahasa", "Zon iklim", "Sensor suhu", "Sensor kelembapan", "Sensor tekanan", "Sensor arah aliran tekanan", "Ketinggian", "Pembetulan tekanan", "Sensor sinaran suria", "Tolok hujan (kadar atau jumlah)", "Sensor pencahayaan", "Lux per W/m²", "Maksimum sensor pencahayaan", "Keadaan langit dicerap", "Sensor tiupan angin", "Panduan harian", "Masa terbaik di luar: maks. terasa", "Masa terbaik di luar: maks. UV", "Ramalan pembiakan nyamuk", "Tahap denggi", "Masa pantai", "Sensor ketinggian ombak", "Pantai: maks. ketinggian ombak", "Pantai: maks. UV", "Sensor hujan jangka pendek", "Sensor suhu laut", "Sensor pasang surut", "Jarak kilat", "Pembilang kilat", "Arah kilat", "Jarak amaran ribut petir", "Sensor siklon tropika", "Jarak amaran siklon", "Cari sensor amaran secara automatik", "Entiti amaran", "Kawasan amaran", "Tahap keterukan minimum", "Umur maks. amaran", "Tunjuk jalur minggu", "Jam dalam tab setiap jam", "Jam dalam baris padat", "Laluan pek ikon", "Ikon tropika", "Ramalan hujan daripada semua sumber", "Cahaya emas", "Automatik", "Tropika", "Subtropika", "Sederhana", "Kecil", "Sederhana", "Teruk", "Ekstrem", null, "Risiko banjir", "Banjir: hujan lebat dari (mm dalam 24 jam)", "Banjir: hujan sangat lebat dari (mm dalam 24 jam)", "Lari / kerja di luar (WBGT)", "Lari / kerja: had WBGT (°C)", "Unit", "Metrik (°C, km/h, hPa, mm)", "Imperial (°F, mph, inHg, in)", "Dalam rumah", "Bilik", "Risiko kulat bermula (kelembapan %)", "Sensor indeks kualiti udara (AQI)", "Sensor PM2.5 (µg/m³)", "Perlindungan matahari", "Jenis kulit (Fitzpatrick 1–6)"],

  "fil": ["Batayan", "Sariling sensor", "Tagaplano ng araw", "Dagat at bagyong may kidlat", "Mga babala", "Itsura", "Weather entity", "Pangalan", "Mga pinagmulan ng panahon", "Sun entity", "Wika", "Klimang sona", "Sensor ng temperatura", "Sensor ng halumigmig", "Sensor ng presyon", "Sensor ng takbo ng presyon", "Taas", "Pagwawasto ng presyon", "Sensor ng radyasyon ng araw", "Panukat ng ulan (bilis o kabuuan)", "Sensor ng liwanag", "Lux bawat W/m²", "Pinakamataas ng sensor ng liwanag", "Napansing kalagayan ng langit", "Sensor ng bugso ng hangin", "Mga payo sa araw", "Pinakamagandang oras sa labas: max. pakiramdam", "Pinakamagandang oras sa labas: max. UV", "Pananaw sa pagpaparami ng lamok", "Antas ng dengue", "Oras sa dalampasigan", "Sensor ng taas ng alon", "Dalampasigan: max. taas ng alon", "Dalampasigan: max. UV", "Sensor ng ulan sa maikling panahon", "Sensor ng temperatura ng dagat", "Sensor ng pagtaas at pagkati", "Layo ng kidlat", "Bilang ng kidlat", "Direksyon ng kidlat", "Layo ng babala sa bagyong may kidlat", "Sensor ng bagyo", "Layo ng babala sa bagyo", "Awtomatikong hanapin ang mga sensor ng babala", "Mga entity ng babala", "Mga lugar ng babala", "Pinakamababang kalubhaan", "Max. tagal ng babala", "Ipakita ang linggo", "Oras sa tab na oras-oras", "Oras sa maikling hanay", "Path ng icon pack", "Tropikal na icon", "Tantiya ng ulan mula sa lahat ng pinagmulan", "Gintong liwanag", "Awtomatiko", "Tropikal", "Subtropikal", "Katamtaman", "Maliit", "Katamtaman", "Malubha", "Matindi", null, "Panganib ng baha", "Baha: malakas na ulan mula (mm sa 24 oras)", "Baha: napakalakas na ulan mula (mm sa 24 oras)", "Takbo / trabaho sa labas (WBGT)", "Takbo / trabaho: limitasyon ng WBGT (°C)", "Mga yunit", "Metric (°C, km/h, hPa, mm)", "Imperial (°F, mph, inHg, in)", "Sa loob", "Kuwarto", "Panganib ng amag mula (halumigmig %)", "Sensor ng air quality index (AQI)", "Sensor ng PM2.5 (µg/m³)", "Proteksyon sa araw", "Uri ng balat (Fitzpatrick 1–6)"],

  "km": ["មូលដ្ឋាន", "ឧបករណ៍ចាប់សញ្ញាផ្ទាល់ខ្លួន", "ផែនការថ្ងៃ", "សមុទ្រ និងព្យុះផ្គររន្ទះ", "ការព្រមាន", "រូបរាង", "អង្គភាពអាកាសធាតុ", "ឈ្មោះ", "ប្រភពអាកាសធាតុ", "អង្គភាពព្រះអាទិត្យ", "ភាសា", "តំបន់អាកាសធាតុ", "ឧបករណ៍ចាប់សីតុណ្ហភាព", "ឧបករណ៍ចាប់សំណើម", "ឧបករណ៍ចាប់សម្ពាធ", "ឧបករណ៍ចាប់និន្នាការសម្ពាធ", "កម្ពស់", "ការកែតម្រូវសម្ពាធ", "ឧបករណ៍ចាប់វិទ្យុសកម្មព្រះអាទិត្យ", "រង្វាស់ទឹកភ្លៀង (អត្រា ឬសរុប)", "ឧបករណ៍ចាប់ពន្លឺ", "Lux ក្នុង W/m²", "អតិបរមានៃឧបករណ៍ចាប់ពន្លឺ", "ស្ថានភាពមេឃដែលបានសង្កេត", "ឧបករណ៍ចាប់ខ្យល់បក់ខ្លាំង", "ការណែនាំប្រចាំថ្ងៃ", "ពេលល្អនៅខាងក្រៅ: អារម្មណ៍អតិបរមា", "ពេលល្អនៅខាងក្រៅ: UV អតិបរមា", "ការពង្រីកពូជមូស", "កម្រិតគ្រុនឈាម", "ពេលទៅឆ្នេរ", "ឧបករណ៍ចាប់កម្ពស់រលក", "ឆ្នេរ: កម្ពស់រលកអតិបរមា", "ឆ្នេរ: UV អតិបរមា", "ឧបករណ៍ចាប់ភ្លៀងរយៈពេលខ្លី", "ឧបករណ៍ចាប់សីតុណ្ហភាពទឹកសមុទ្រ", "ឧបករណ៍ចាប់ជំនោរ", "ចម្ងាយផ្លេកបន្ទោរ", "ការរាប់ផ្លេកបន្ទោរ", "ទិសផ្លេកបន្ទោរ", "ចម្ងាយព្រមានព្យុះផ្គររន្ទះ", "ឧបករណ៍ចាប់ព្យុះត្រូពិច", "ចម្ងាយព្រមានព្យុះ", "ស្វែងរកឧបករណ៍ព្រមានដោយស្វ័យប្រវត្តិ", "អង្គភាពព្រមាន", "តំបន់ព្រមាន", "កម្រិតធ្ងន់ធ្ងរអប្បបរមា", "អាយុការព្រមានអតិបរមា", "បង្ហាញរបារសប្តាហ៍", "ម៉ោងក្នុងផ្ទាំងរាល់ម៉ោង", "ម៉ោងក្នុងជួរសង្ខេប", "ផ្លូវកញ្ចប់រូបតំណាង", "រូបតំណាងត្រូពិច", "ការព្យាករភ្លៀងពីប្រភពទាំងអស់", "ពន្លឺមាស", "ស្វ័យប្រវត្តិ", "ត្រូពិច", "ពាក់កណ្តាលត្រូពិច", "សីតុណ្ហភាពមធ្យម", "តិចតួច", "មធ្យម", "ធ្ងន់ធ្ងរ", "ខ្លាំងបំផុត", null, "ហានិភ័យទឹកជំនន់", "ទឹកជំនន់: ភ្លៀងខ្លាំងចាប់ពី (មម ក្នុង 24 ម៉ោង)", "ទឹកជំនន់: ភ្លៀងខ្លាំងណាស់ចាប់ពី (មម ក្នុង 24 ម៉ោង)", "រត់ / ធ្វើការនៅខាងក្រៅ (WBGT)", "រត់ / ធ្វើការ: កម្រិត WBGT (°C)", "ឯកតា", "ប្រព័ន្ធម៉ែត្រ (°C, km/h, hPa, mm)", "ប្រព័ន្ធអង់គ្លេស (°F, mph, inHg, in)", "ក្នុងផ្ទះ", "បន្ទប់", "ហានិភ័យផ្សិតចាប់ពី (សំណើម %)", "ឧបករណ៍ចាប់សញ្ញាសន្ទស្សន៍គុណភាពខ្យល់ (AQI)", "ឧបករណ៍ចាប់សញ្ញា PM2.5 (µg/m³)", "ការការពារពន្លឺថ្ងៃ", "ប្រភេទស្បែក (Fitzpatrick 1–6)"],

  "lo": ["ພື້ນຖານ", "ເຊັນເຊີຂອງທ່ານ", "ວາງແຜນມື້", "ທະເລ ແລະ ພາຍຸຟ້າຮ້ອງ", "ຄຳເຕືອນ", "ຮູບລັກ", "ເອັນທິຕີສະພາບອາກາດ", "ຊື່", "ແຫຼ່ງສະພາບອາກາດ", "ເອັນທິຕີຕາເວັນ", "ພາສາ", "ເຂດພູມອາກາດ", "ເຊັນເຊີອຸນຫະພູມ", "ເຊັນເຊີຄວາມຊຸ່ມ", "ເຊັນເຊີຄວາມກົດດັນ", "ເຊັນເຊີແນວໂນ້ມຄວາມກົດດັນ", "ຄວາມສູງ", "ການແກ້ໄຂຄວາມກົດດັນ", "ເຊັນເຊີລັງສີຕາເວັນ", "ເຄື່ອງວັດແທກຝົນ (ອັດຕາ ຫຼື ລວມ)", "ເຊັນເຊີຄວາມສະຫວ່າງ", "Lux ຕໍ່ W/m²", "ຄ່າສູງສຸດຂອງເຊັນເຊີຄວາມສະຫວ່າງ", "ສະພາບທ້ອງຟ້າທີ່ສັງເກດ", "ເຊັນເຊີລົມກະໂຊກ", "ຄຳແນະນຳປະຈຳວັນ", "ເວລາອອກນອກ: ຄວາມຮູ້ສຶກສູງສຸດ", "ເວລາອອກນອກ: UV ສູງສຸດ", "ແນວໂນ້ມການແຜ່ພັນຍຸງ", "ລະດັບໄຂ້ເລືອດອອກ", "ເວລາໄປທະເລ", "ເຊັນເຊີຄວາມສູງຄື້ນ", "ທະເລ: ຄື້ນສູງສຸດ", "ທະເລ: UV ສູງສຸດ", "ເຊັນເຊີຝົນໄລຍະສັ້ນ", "ເຊັນເຊີອຸນຫະພູມນ້ຳທະເລ", "ເຊັນເຊີນ້ຳຂຶ້ນນ້ຳລົງ", "ໄລຍະຟ້າຜ່າ", "ຕົວນັບຟ້າຜ່າ", "ທິດທາງຟ້າຜ່າ", "ໄລຍະເຕືອນພາຍຸຟ້າຮ້ອງ", "ເຊັນເຊີພາຍຸໝູນເຂດຮ້ອນ", "ໄລຍະເຕືອນພາຍຸໝູນ", "ຄົ້ນຫາເຊັນເຊີຄຳເຕືອນອັດຕະໂນມັດ", "ເອັນທິຕີຄຳເຕືອນ", "ພື້ນທີ່ຄຳເຕືອນ", "ຄວາມຮຸນແຮງຂັ້ນຕ່ຳ", "ອາຍຸຄຳເຕືອນສູງສຸດ", "ສະແດງແຖບອາທິດ", "ຊົ່ວໂມງໃນແຖບລາຍຊົ່ວໂມງ", "ຊົ່ວໂມງໃນແຖວຫຍໍ້", "ເສັ້ນທາງຊຸດໄອຄອນ", "ໄອຄອນເຂດຮ້ອນ", "ແນວໂນ້ມຝົນຈາກທຸກແຫຼ່ງ", "ແສງສີຄຳ", "ອັດຕະໂນມັດ", "ເຂດຮ້ອນ", "ເຄິ່ງເຂດຮ້ອນ", "ເຂດອົບອຸ່ນ", "ເລັກນ້ອຍ", "ປານກາງ", "ຮຸນແຮງ", "ຮຸນແຮງຫຼາຍ", null, "ຄວາມສ່ຽງນ້ຳຖ້ວມ", "ນ້ຳຖ້ວມ: ຝົນໜັກຕັ້ງແຕ່ (ມມ. ໃນ 24 ຊມ.)", "ນ້ຳຖ້ວມ: ຝົນໜັກຫຼາຍຕັ້ງແຕ່ (ມມ. ໃນ 24 ຊມ.)", "ແລ່ນ / ເຮັດວຽກກາງແຈ້ງ (WBGT)", "ແລ່ນ / ເຮັດວຽກ: ເກນ WBGT (°C)", "ຫົວໜ່ວຍ", "ລະບົບແມັດ (°C, km/h, hPa, mm)", "ລະບົບອັງກິດ (°F, mph, inHg, in)", "ໃນເຮືອນ", "ຫ້ອງ", "ສ່ຽງເຊື້ອລາຕັ້ງແຕ່ (ຄວາມຊຸ່ມ %)", "ເຊັນເຊີດັດຊະນີຄຸນນະພາບອາກາດ (AQI)", "ເຊັນເຊີ PM2.5 (µg/m³)", "ປ້ອງກັນແດດ", "ປະເພດຜິວ (Fitzpatrick 1–6)"],

  "my": ["အခြေခံ", "ကိုယ်ပိုင် အာရုံခံကိရိယာများ", "နေ့စဉ်အစီအစဉ်", "ပင်လယ်နှင့် မိုးကြိုးမုန်တိုင်း", "သတိပေးချက်များ", "အသွင်အပြင်", "ရာသီဥတု entity", "အမည်", "ရာသီဥတု ရင်းမြစ်များ", "နေ entity", "ဘာသာစကား", "ရာသီဥတုဇုန်", "အပူချိန် အာရုံခံ", "စိုထိုင်းဆ အာရုံခံ", "လေဖိအား အာရုံခံ", "လေဖိအား လမ်းကြောင်း အာရုံခံ", "အမြင့်", "လေဖိအား ပြင်ဆင်ချက်", "နေရောင်ခြည် အာရုံခံ", "မိုးရေချိန် (နှုန်း သို့မဟုတ် စုစုပေါင်း)", "အလင်းအာရုံခံ", "W/m² လျှင် Lux", "အလင်းအာရုံခံ အမြင့်ဆုံး", "ကြည့်ရှုထားသော ကောင်းကင်အခြေအနေ", "လေပြင်း အာရုံခံ", "နေ့စဉ် အကြံပြုချက်", "အပြင်ထွက်ရန် အချိန်: ခံစားရ အမြင့်ဆုံး", "အပြင်ထွက်ရန် အချိန်: UV အမြင့်ဆုံး", "ခြင်ပေါက်ပွားမှု ခန့်မှန်းချက်", "သွေးလွန်တုပ်ကွေး အဆင့်", "ကမ်းခြေအချိန်", "လှိုင်းအမြင့် အာရုံခံ", "ကမ်းခြေ: လှိုင်းအမြင့်ဆုံး", "ကမ်းခြေ: UV အမြင့်ဆုံး", "မိုးတိုတောင်း ခန့်မှန်း အာရုံခံ", "ပင်လယ်ရေ အပူချိန် အာရုံခံ", "ဒီရေ အာရုံခံ", "လျှပ်စီး အကွာအဝေး", "လျှပ်စီး ရေတွက်", "လျှပ်စီး ဦးတည်ရာ", "မိုးကြိုး သတိပေး အကွာအဝေး", "အပူပိုင်း ဆိုင်ကလုန်း အာရုံခံ", "ဆိုင်ကလုန်း သတိပေး အကွာအဝေး", "သတိပေး အာရုံခံများ အလိုအလျောက် ရှာရန်", "သတိပေး entity များ", "သတိပေး ဒေသများ", "အနိမ့်ဆုံး ပြင်းထန်မှု", "သတိပေးချက် အများဆုံး သက်တမ်း", "အပတ်တန်း ပြရန်", "နာရီအလိုက် တဘ်ရှိ နာရီ", "ကျစ်လျစ်တန်းရှိ နာရီ", "အိုင်ကွန် ပက်ကေ့ လမ်းကြောင်း", "အပူပိုင်း အိုင်ကွန်များ", "ရင်းမြစ်အားလုံးမှ မိုးခန့်မှန်းချက်", "ရွှေရောင် အလင်း", "အလိုအလျောက်", "အပူပိုင်း", "အပူပိုင်းနီး", "သမပိုင်း", "အသေးအဖွဲ", "အလယ်အလတ်", "ပြင်းထန်", "အလွန်ပြင်းထန်", null, "ရေကြီးနိုင်ခြေ", "ရေကြီး: မိုးသည်းထန် (24 နာရီ မမ)", "ရေကြီး: မိုးအလွန်သည်းထန် (24 နာရီ မမ)", "ပြေး / အပြင်မှာ အလုပ်လုပ် (WBGT)", "ပြေး / အလုပ်: WBGT ကန့်သတ်ချက် (°C)", "ယူနစ်", "မက်ထရစ် (°C, km/h, hPa, mm)", "အင်ပါယာ (°F, mph, inHg, in)", "အိမ်တွင်း", "အခန်း", "မှိုအန္တရာယ် စတင်သည့် စိုထိုင်းဆ (%)", "လေထုအရည်အသွေးညွှန်းကိန်း အာရုံခံကိရိယာ (AQI)", "PM2.5 အာရုံခံကိရိယာ (µg/m³)", "နေရောင်ကာကွယ်မှု", "အသားအရေအမျိုးအစား (Fitzpatrick 1–6)"],

  "zh-Hans": ["基本", "自有传感器", "日程助手", "海洋与雷暴", "预警", "外观", "天气实体", "名称", "天气来源", "太阳实体", "语言", "气候带", "温度传感器", "湿度传感器", "气压传感器", "气压趋势传感器", "海拔", "气压修正", "太阳辐射传感器", "雨量计（速率或总量）", "照度传感器", "每 W/m² 的勒克斯", "照度传感器最大值", "观测天空状况", "阵风传感器", "每日提示", "最佳户外时间：最高体感", "最佳户外时间：最高紫外线", "蚊虫滋生展望", "登革热等级", "海滩时间", "浪高传感器", "海滩：最大浪高", "海滩：最高紫外线", "短时降雨传感器", "海水温度传感器", "潮汐传感器", "闪电距离", "闪电计数", "闪电方向", "雷暴预警距离", "热带气旋传感器", "气旋预警距离", "自动查找预警传感器", "预警实体", "预警区域", "最低严重程度", "预警最长时效", "显示一周条", "逐时标签页的小时数", "紧凑行的小时数", "图标包路径", "热带图标", "汇总所有来源的降雨展望", "金色光晕", "自动", "热带", "亚热带", "温带", "轻微", "中等", "严重", "极端", null, "洪涝风险", "洪涝：大雨阈值（24 小时毫米）", "洪涝：暴雨阈值（24 小时毫米）", "跑步 / 户外工作（WBGT）", "跑步 / 工作：WBGT 上限（°C）", "单位", "公制 (°C, km/h, hPa, mm)", "英制 (°F, mph, inHg, in)", "室内", "房间", "霉菌风险起点（湿度 %）", "空气质量指数传感器 (AQI)", "PM2.5 传感器 (µg/m³)", "防晒", "皮肤类型（Fitzpatrick 1–6）"],

  "zh-Hant": ["基本", "自有感測器", "日程助手", "海洋與雷暴", "警報", "外觀", "天氣實體", "名稱", "天氣來源", "太陽實體", "語言", "氣候帶", "溫度感測器", "濕度感測器", "氣壓感測器", "氣壓趨勢感測器", "海拔", "氣壓修正", "太陽輻射感測器", "雨量計（速率或總量）", "照度感測器", "每 W/m² 的勒克斯", "照度感測器最大值", "觀測天空狀況", "陣風感測器", "每日提示", "最佳戶外時間：最高體感", "最佳戶外時間：最高紫外線", "蚊蟲孳生展望", "登革熱等級", "海灘時間", "浪高感測器", "海灘：最大浪高", "海灘：最高紫外線", "短時降雨感測器", "海水溫度感測器", "潮汐感測器", "閃電距離", "閃電計數", "閃電方向", "雷暴警報距離", "熱帶氣旋感測器", "氣旋警報距離", "自動尋找警報感測器", "警報實體", "警報區域", "最低嚴重程度", "警報最長時效", "顯示一週條", "逐時分頁的小時數", "精簡列的小時數", "圖示包路徑", "熱帶圖示", "彙整所有來源的降雨展望", "金色光暈", "自動", "熱帶", "副熱帶", "溫帶", "輕微", "中等", "嚴重", "極端", null, "洪澇風險", "洪澇：大雨門檻（24 小時毫米）", "洪澇：豪雨門檻（24 小時毫米）", "跑步 / 戶外工作（WBGT）", "跑步 / 工作：WBGT 上限（°C）", "單位", "公制 (°C, km/h, hPa, mm)", "英制 (°F, mph, inHg, in)", "室內", "房間", "黴菌風險起點（濕度 %）", "空氣品質指標感測器 (AQI)", "PM2.5 感測器 (µg/m³)", "防曬", "皮膚類型（Fitzpatrick 1–6）"],

  "ja": ["基本", "自分のセンサー", "1日のプランナー", "海と雷雨", "警報", "外観", "天気エンティティ", "名前", "天気ソース", "太陽エンティティ", "言語", "気候帯", "温度センサー", "湿度センサー", "気圧センサー", "気圧傾向センサー", "標高", "気圧補正", "日射センサー", "雨量計（強度または積算）", "照度センサー", "W/m² あたりのルクス", "照度センサーの最大値", "観測した空の状態", "突風センサー", "今日のヒント", "外出に最適な時間：最高体感温度", "外出に最適な時間：最高UV", "蚊の発生予測", "デング熱レベル", "ビーチ時間", "波高センサー", "ビーチ：最大波高", "ビーチ：最高UV", "短時間降雨センサー", "海水温センサー", "潮汐センサー", "落雷距離", "落雷カウンター", "落雷方向", "雷雨警告距離", "熱帯低気圧センサー", "サイクロン警告距離", "警報センサーを自動検出", "警報エンティティ", "警報地域", "最低重大度", "警報の最大経過時間", "週間バーを表示", "時間別タブの時間数", "コンパクト行の時間数", "アイコンパックのパス", "熱帯アイコン", "全ソースの降雨予測", "金色のグロー", "自動", "熱帯", "亜熱帯", "温帯", "軽微", "中程度", "重大", "極度", null, "浸水リスク", "浸水：大雨の基準（24 時間 mm）", "浸水：非常に激しい雨の基準（24 時間 mm）", "ランニング / 屋外作業（WBGT）", "ランニング / 作業：WBGT 上限（°C）", "単位", "メートル法 (°C, km/h, hPa, mm)", "ヤード・ポンド法 (°F, mph, inHg, in)", "室内", "部屋", "カビリスクの基準（湿度 %）", "大気質指数センサー (AQI)", "PM2.5 センサー (µg/m³)", "日焼け対策", "スキンタイプ（Fitzpatrick 1–6）"],

  "ko": ["기본", "내 센서", "하루 계획", "바다와 뇌우", "경보", "모양", "날씨 엔티티", "이름", "날씨 소스", "태양 엔티티", "언어", "기후대", "온도 센서", "습도 센서", "기압 센서", "기압 추세 센서", "고도", "기압 보정", "일사량 센서", "강우계 (강도 또는 합계)", "조도 센서", "W/m²당 럭스", "조도 센서 최대값", "관측된 하늘 상태", "돌풍 센서", "오늘의 팁", "외출하기 좋은 시간: 최고 체감", "외출하기 좋은 시간: 최고 UV", "모기 번식 전망", "뎅기열 단계", "해변 시간", "파고 센서", "해변: 최대 파고", "해변: 최고 UV", "단기 강수 센서", "해수 온도 센서", "조석 센서", "낙뢰 거리", "낙뢰 횟수", "낙뢰 방향", "뇌우 경고 거리", "열대성 저기압 센서", "사이클론 경고 거리", "경보 센서 자동 찾기", "경보 엔티티", "경보 지역", "최소 심각도", "경보 최대 유효 시간", "주간 막대 표시", "시간별 탭의 시간 수", "간단 행의 시간 수", "아이콘 팩 경로", "열대 아이콘", "모든 소스의 강수 전망", "금색 광채", "자동", "열대", "아열대", "온대", "경미", "보통", "심각", "극심", null, "침수 위험", "침수: 호우 기준 (24시간 mm)", "침수: 매우 강한 비 기준 (24시간 mm)", "달리기 / 야외 작업 (WBGT)", "달리기 / 작업: WBGT 한도 (°C)", "단위", "미터법 (°C, km/h, hPa, mm)", "야드파운드법 (°F, mph, inHg, in)", "실내", "방", "곰팡이 위험 기준 (습도 %)", "대기질 지수 센서 (AQI)", "PM2.5 센서 (µg/m³)", "자외선 차단", "피부 유형 (Fitzpatrick 1–6)"],

  "hi": ["मूल", "अपने सेंसर", "दिन योजनाकार", "समुद्र और आंधी-तूफ़ान", "चेतावनियाँ", "रूप", "मौसम एंटिटी", "नाम", "मौसम स्रोत", "सूर्य एंटिटी", "भाषा", "जलवायु क्षेत्र", "तापमान सेंसर", "आर्द्रता सेंसर", "दाब सेंसर", "दाब प्रवृत्ति सेंसर", "ऊँचाई", "दाब सुधार", "सौर विकिरण सेंसर", "वर्षा मापी (दर या कुल)", "प्रकाश सेंसर", "प्रति W/m² लक्स", "प्रकाश सेंसर अधिकतम", "देखी गई आकाश स्थिति", "हवा के झोंके का सेंसर", "दिन के सुझाव", "बाहर का सबसे अच्छा समय: अधिकतम महसूस", "बाहर का सबसे अच्छा समय: अधिकतम UV", "मच्छर प्रजनन पूर्वानुमान", "डेंगू स्तर", "समुद्र तट समय", "लहर ऊँचाई सेंसर", "समुद्र तट: अधिकतम लहर", "समुद्र तट: अधिकतम UV", "अल्पकालिक वर्षा सेंसर", "समुद्र तापमान सेंसर", "ज्वार सेंसर", "बिजली की दूरी", "बिजली गणक", "बिजली की दिशा", "आंधी चेतावनी दूरी", "उष्णकटिबंधीय चक्रवात सेंसर", "चक्रवात चेतावनी दूरी", "चेतावनी सेंसर अपने आप खोजें", "चेतावनी एंटिटी", "चेतावनी क्षेत्र", "न्यूनतम गंभीरता", "चेतावनी की अधिकतम आयु", "सप्ताह पट्टी दिखाएँ", "घंटेवार टैब में घंटे", "संक्षिप्त पंक्ति में घंटे", "आइकन पैक पथ", "उष्णकटिबंधीय आइकन", "सभी स्रोतों से वर्षा पूर्वानुमान", "सुनहरी चमक", "स्वचालित", "उष्णकटिबंधीय", "उपोष्णकटिबंधीय", "समशीतोष्ण", "मामूली", "मध्यम", "गंभीर", "अत्यधिक", null, "बाढ़ का जोखिम", "बाढ़: भारी बारिश की सीमा (24 घंटे में मिमी)", "बाढ़: बहुत भारी बारिश की सीमा (24 घंटे में मिमी)", "दौड़ / बाहर काम (WBGT)", "दौड़ / काम: WBGT सीमा (°C)", "इकाइयाँ", "मीट्रिक (°C, km/h, hPa, mm)", "इंपीरियल (°F, mph, inHg, in)", "घर के अंदर", "कमरा", "फफूंद जोखिम से (आर्द्रता %)", "वायु गुणवत्ता सूचकांक सेंसर (AQI)", "PM2.5 सेंसर (µg/m³)", "धूप से बचाव", "त्वचा प्रकार (Fitzpatrick 1–6)"],

  "bn": ["মৌলিক", "নিজের সেন্সর", "দিনের পরিকল্পনা", "সমুদ্র ও বজ্রঝড়", "সতর্কতা", "চেহারা", "আবহাওয়া এনটিটি", "নাম", "আবহাওয়ার উৎস", "সূর্য এনটিটি", "ভাষা", "জলবায়ু অঞ্চল", "তাপমাত্রা সেন্সর", "আর্দ্রতা সেন্সর", "চাপ সেন্সর", "চাপ প্রবণতা সেন্সর", "উচ্চতা", "চাপ সংশোধন", "সৌর বিকিরণ সেন্সর", "বৃষ্টিমাপক (হার বা মোট)", "আলো সেন্সর", "প্রতি W/m² লাক্স", "আলো সেন্সরের সর্বোচ্চ", "পর্যবেক্ষিত আকাশের অবস্থা", "দমকা হাওয়া সেন্সর", "দিনের পরামর্শ", "বাইরে সেরা সময়: সর্বোচ্চ অনুভূত", "বাইরে সেরা সময়: সর্বোচ্চ UV", "মশা প্রজনন পূর্বাভাস", "ডেঙ্গু স্তর", "সৈকত সময়", "ঢেউয়ের উচ্চতা সেন্সর", "সৈকত: সর্বোচ্চ ঢেউ", "সৈকত: সর্বোচ্চ UV", "স্বল্পমেয়াদি বৃষ্টি সেন্সর", "সমুদ্রের তাপমাত্রা সেন্সর", "জোয়ার-ভাটা সেন্সর", "বজ্রপাতের দূরত্ব", "বজ্রপাত গণক", "বজ্রপাতের দিক", "বজ্রঝড় সতর্কতা দূরত্ব", "ঘূর্ণিঝড় সেন্সর", "ঘূর্ণিঝড় সতর্কতা দূরত্ব", "সতর্কতা সেন্সর স্বয়ংক্রিয়ভাবে খুঁজুন", "সতর্কতা এনটিটি", "সতর্কতা এলাকা", "সর্বনিম্ন তীব্রতা", "সতর্কতার সর্বোচ্চ বয়স", "সপ্তাহ বার দেখান", "ঘণ্টাভিত্তিক ট্যাবে ঘণ্টা", "সংক্ষিপ্ত সারিতে ঘণ্টা", "আইকন প্যাকের পথ", "গ্রীষ্মমণ্ডলীয় আইকন", "সব উৎস থেকে বৃষ্টির পূর্বাভাস", "সোনালি আভা", "স্বয়ংক্রিয়", "গ্রীষ্মমণ্ডলীয়", "উপক্রান্তীয়", "নাতিশীতোষ্ণ", "সামান্য", "মাঝারি", "গুরুতর", "চরম", null, "বন্যার ঝুঁকি", "বন্যা: ভারী বৃষ্টির সীমা (24 ঘণ্টায় মিমি)", "বন্যা: অতি ভারী বৃষ্টির সীমা (24 ঘণ্টায় মিমি)", "দৌড় / বাইরে কাজ (WBGT)", "দৌড় / কাজ: WBGT সীমা (°C)", "একক", "মেট্রিক (°C, km/h, hPa, mm)", "ইম্পেরিয়াল (°F, mph, inHg, in)", "ঘরের ভিতরে", "ঘর", "ছত্রাকের ঝুঁকি শুরু (আর্দ্রতা %)", "বায়ুর মান সূচক সেন্সর (AQI)", "PM2.5 সেন্সর (µg/m³)", "রোদ থেকে সুরক্ষা", "ত্বকের ধরন (Fitzpatrick 1–6)"],

  "ne": ["आधारभूत", "आफ्नै सेन्सर", "दिनको योजना", "समुद्र र चट्याङ", "चेतावनीहरू", "रूप", "मौसम एन्टिटी", "नाम", "मौसम स्रोतहरू", "सूर्य एन्टिटी", "भाषा", "जलवायु क्षेत्र", "तापक्रम सेन्सर", "आर्द्रता सेन्सर", "चाप सेन्सर", "चाप प्रवृत्ति सेन्सर", "उचाइ", "चाप सुधार", "सौर विकिरण सेन्सर", "वर्षा मापक (दर वा जम्मा)", "प्रकाश सेन्सर", "प्रति W/m² लक्स", "प्रकाश सेन्सरको अधिकतम", "देखिएको आकाश अवस्था", "हावाको झोक्का सेन्सर", "दिनका सुझाव", "बाहिरको उत्तम समय: अधिकतम अनुभूत", "बाहिरको उत्तम समय: अधिकतम UV", "लामखुट्टे प्रजनन पूर्वानुमान", "डेंगु स्तर", "समुद्र तट समय", "छाल उचाइ सेन्सर", "समुद्र तट: अधिकतम छाल", "समुद्र तट: अधिकतम UV", "छोटो अवधि वर्षा सेन्सर", "समुद्री तापक्रम सेन्सर", "ज्वारभाटा सेन्सर", "चट्याङको दूरी", "चट्याङ गणक", "चट्याङको दिशा", "चट्याङ चेतावनी दूरी", "उष्ण चक्रवात सेन्सर", "चक्रवात चेतावनी दूरी", "चेतावनी सेन्सर स्वतः खोज्नुहोस्", "चेतावनी एन्टिटी", "चेतावनी क्षेत्रहरू", "न्यूनतम गम्भीरता", "चेतावनीको अधिकतम उमेर", "हप्ता पट्टी देखाउनुहोस्", "घण्टागत ट्याबमा घण्टा", "संक्षिप्त पङ्क्तिमा घण्टा", "आइकन प्याक मार्ग", "उष्ण आइकनहरू", "सबै स्रोतबाट वर्षा पूर्वानुमान", "सुनौलो चमक", "स्वचालित", "उष्ण", "उपोष्ण", "समशीतोष्ण", "सामान्य", "मध्यम", "गम्भीर", "अत्यधिक", null, "बाढीको जोखिम", "बाढी: भारी वर्षाको सीमा (24 घण्टामा मिमि)", "बाढी: अति भारी वर्षाको सीमा (24 घण्टामा मिमि)", "दौड / बाहिर काम (WBGT)", "दौड / काम: WBGT सीमा (°C)", "एकाइहरू", "मेट्रिक (°C, km/h, hPa, mm)", "इम्पेरियल (°F, mph, inHg, in)", "घरभित्र", "कोठा", "ढुसीको जोखिम सुरु (आर्द्रता %)", "वायु गुणस्तर सूचकांक सेन्सर (AQI)", "PM2.5 सेन्सर (µg/m³)", "घामबाट सुरक्षा", "छालाको प्रकार (Fitzpatrick 1–6)"],

  "si": ["මූලික", "ඔබේම සංවේදක", "දින සැලසුම", "මුහුද සහ ගිගුරුම් කුණාටු", "අනතුරු ඇඟවීම්", "පෙනුම", "කාලගුණ ඒකකය", "නම", "කාලගුණ මූලාශ්‍ර", "සූර්ය ඒකකය", "භාෂාව", "දේශගුණ කලාපය", "උෂ්ණත්ව සංවේදකය", "ආර්ද්‍රතා සංවේදකය", "පීඩන සංවේදකය", "පීඩන ප්‍රවණතා සංවේදකය", "උන්නතාංශය", "පීඩන නිවැරදි කිරීම", "සූර්ය විකිරණ සංවේදකය", "වැසි මානය (අනුපාතය හෝ එකතුව)", "ආලෝක සංවේදකය", "W/m² එකකට ලක්ස්", "ආලෝක සංවේදකයේ උපරිමය", "නිරීක්ෂිත අහස් තත්ත්වය", "සුළං වේග සංවේදකය", "දින උපදෙස්", "පිටත හොඳම කාලය: උපරිම දැනෙන උෂ්ණත්වය", "පිටත හොඳම කාලය: උපරිම UV", "මදුරු බෝවීමේ පෙරදැක්ම", "ඩෙංගු මට්ටම", "වෙරළ කාලය", "රළ උස සංවේදකය", "වෙරළ: උපරිම රළ උස", "වෙරළ: උපරිම UV", "කෙටිකාලීන වැසි සංවේදකය", "මුහුදු උෂ්ණත්ව සංවේදකය", "වඩදිය සංවේදකය", "අකුණු දුර", "අකුණු ගණකය", "අකුණු දිශාව", "ගිගුරුම් අනතුරු දුර", "නිවර්තන සුළි කුණාටු සංවේදකය", "සුළි කුණාටු අනතුරු දුර", "අනතුරු සංවේදක ස්වයංක්‍රීයව සොයන්න", "අනතුරු ඒකක", "අනතුරු ප්‍රදේශ", "අවම බරපතලකම", "අනතුරු ඇඟවීමේ උපරිම වයස", "සතිය තීරුව පෙන්වන්න", "පැය ටැබයේ පැය", "සංක්ෂිප්ත පේළියේ පැය", "අයිකන පැකේජ මාර්ගය", "නිවර්තන අයිකන", "සියලු මූලාශ්‍රවලින් වැසි පෙරදැක්ම", "රන්වන් දීප්තිය", "ස්වයංක්‍රීය", "නිවර්තන", "උප නිවර්තන", "සෞම්‍ය", "සුළු", "මධ්‍යම", "බරපතල", "අතිශය", null, "ගංවතුර අවදානම", "ගංවතුර: අධික වැසි සීමාව (පැය 24 මි.මී.)", "ගංවතුර: ඉතා අධික වැසි සීමාව (පැය 24 මි.මී.)", "දිවීම / එළිමහනේ වැඩ (WBGT)", "දිවීම / වැඩ: WBGT සීමාව (°C)", "ඒකක", "මෙට්‍රික් (°C, km/h, hPa, mm)", "ඉම්පීරියල් (°F, mph, inHg, in)", "ගෘහස්ථ", "කාමරය", "දිලීර අවදානම ආරම්භය (ආර්ද්‍රතාව %)", "වායු ගුණත්ව දර්ශක සංවේදකය (AQI)", "PM2.5 සංවේදකය (µg/m³)", "හිරු ආරක්ෂාව", "සම වර්ගය (Fitzpatrick 1–6)"],

  "ta": ["அடிப்படை", "சொந்த சென்சார்கள்", "நாள் திட்டம்", "கடல் & இடியுடன் கூடிய புயல்", "எச்சரிக்கைகள்", "தோற்றம்", "வானிலை என்டிட்டி", "பெயர்", "வானிலை மூலங்கள்", "சூரிய என்டிட்டி", "மொழி", "காலநிலை மண்டலம்", "வெப்பநிலை சென்சார்", "ஈரப்பதம் சென்சார்", "அழுத்தம் சென்சார்", "அழுத்தப் போக்கு சென்சார்", "உயரம்", "அழுத்தத் திருத்தம்", "சூரியக் கதிர்வீச்சு சென்சார்", "மழைமானி (வீதம் அல்லது மொத்தம்)", "ஒளி சென்சார்", "W/m² க்கு லக்ஸ்", "ஒளி சென்சார் அதிகபட்சம்", "கவனிக்கப்பட்ட வான நிலை", "காற்று வீச்சு சென்சார்", "நாள் குறிப்புகள்", "வெளியே சிறந்த நேரம்: அதிகபட்ச உணர்வு", "வெளியே சிறந்த நேரம்: அதிகபட்ச UV", "கொசு இனப்பெருக்க முன்னோட்டம்", "டெங்கு நிலை", "கடற்கரை நேரம்", "அலை உயரம் சென்சார்", "கடற்கரை: அதிகபட்ச அலை", "கடற்கரை: அதிகபட்ச UV", "குறுகிய கால மழை சென்சார்", "கடல் வெப்பநிலை சென்சார்", "அலை ஏற்ற இறக்க சென்சார்", "மின்னல் தூரம்", "மின்னல் எண்ணி", "மின்னல் திசை", "இடி எச்சரிக்கை தூரம்", "வெப்பமண்டல சூறாவளி சென்சார்", "சூறாவளி எச்சரிக்கை தூரம்", "எச்சரிக்கை சென்சார்களைத் தானாகக் கண்டறி", "எச்சரிக்கை என்டிட்டிகள்", "எச்சரிக்கை பகுதிகள்", "குறைந்தபட்ச தீவிரம்", "எச்சரிக்கையின் அதிகபட்ச வயது", "வாரப் பட்டையைக் காட்டு", "மணிநேர தாவலில் மணிநேரம்", "சுருக்க வரிசையில் மணிநேரம்", "ஐகான் தொகுப்பு பாதை", "வெப்பமண்டல ஐகான்கள்", "அனைத்து மூலங்களிலிருந்தும் மழை முன்னோட்டம்", "தங்க ஒளி", "தானியங்கு", "வெப்பமண்டலம்", "துணை வெப்பமண்டலம்", "மிதவெப்பம்", "சிறிய", "மிதமான", "கடுமையான", "மிக அதிக", null, "வெள்ள அபாயம்", "வெள்ளம்: கனமழை வரம்பு (24 மணி நேரம் மி.மீ.)", "வெள்ளம்: மிகக் கனமழை வரம்பு (24 மணி நேரம் மி.மீ.)", "ஓட்டம் / வெளியில் வேலை (WBGT)", "ஓட்டம் / வேலை: WBGT வரம்பு (°C)", "அலகுகள்", "மெட்ரிக் (°C, km/h, hPa, mm)", "இம்பீரியல் (°F, mph, inHg, in)", "உட்புறம்", "அறை", "பூஞ்சை அபாயம் தொடக்கம் (ஈரப்பதம் %)", "காற்றுத் தரக் குறியீட்டு சென்சார் (AQI)", "PM2.5 சென்சார் (µg/m³)", "வெயில் பாதுகாப்பு", "தோல் வகை (Fitzpatrick 1–6)"],

};
const I18N_ED = {};
// null: not translated yet, the English label is used
for (const lang in I18N_ED_SRC) { const o = (I18N_ED[lang] = {}); I18N_ED_KEYS.forEach((k, i) => { if (I18N_ED_SRC[lang][i] != null) o[k] = I18N_ED_SRC[lang][i]; }); }
const I18N_ED_HELP = {
  en: {
    "weather": "Main forecast: its hourly and daily forecast drive the card.",
    "name": "Title in the header. Empty: the location name from Home Assistant.",
    "sources": "Further weather entities, compared in the Sources tab and in the rain outlook. If the main one is unavailable, the first working source takes over.",
    "sun": "Used for sunrise and sunset (default sun.sun).",
    "language": "Automatic follows your Home Assistant language.",
    "climate": "Sets the heat bands. Automatic picks the zone from the latitude.",
    "temperature": "Measured outside temperature, used instead of the model value.",
    "humidity": "Measured outside humidity, used instead of the model value.",
    "pressure": "Station pressure, converted to sea level with the elevation.",
    "pressure_trend": "Pressure change in hPa (e.g. over 3 h), shown as a trend arrow.",
    "elevation": "Height of the pressure sensor above sea level in m. Empty: the Home Assistant elevation.",
    "pressure_offset": "Added to the converted pressure (hPa), e.g. to match a nearby station.",
    "solar_radiation": "Global radiation in W/m², used for hot pavement and the sun estimate.",
    "rain_rate": "Rain rate in mm/h, or a rising total in mm (rate from the last 15 minutes). Measured rain overrides the model.",
    "illuminance": "Outdoor lux sensor, used by day to measure the sun.",
    "illuminance_factor": "Lux per W/m² to turn lux into radiation (default 120).",
    "illuminance_max": "Value at which the sensor saturates; it then counts as full sun.",
    "observed_condition": "Entity whose state is a weather condition (sunny, rainy, …), e.g. from a sky camera. Used for the current condition.",
    "wind_gust": "Measured wind gusts.",
    "insights": "Paws, laundry, mosquitoes, best time outside and more.",
    "best_max_feels": "Hours above this feels-like temperature (°C) do not count. Empty: comfort limit of the climate zone.",
    "best_max_uv": "Hours with this UV index or higher do not count (default 3).",
    "breeding": "Breeding outlook sensor from Mosquito Watch.",
    "dengue": "Dengue level sensor from Mosquito Watch (any country).",
    "beach": "Adds a tile with today's best beach window.",
    "waves": "Wave height in m, for beach time and the tides tab.",
    "beach_max_wave": "Default 1.0 m.",
    "beach_max_uv": "Default 8.",
    "flood": "Adds a flood risk tile: rain measured by your rain gauge in the last 24 / 72 h plus the forecast for the next 6 h.",
    "flood_heavy_mm": "Rain in 24 h from which it counts as heavy (default 35 mm, TMD class).",
    "flood_very_heavy_mm": "Rain in 24 h from which it counts as very heavy; 72 h above this means saturated ground (default 90 mm).",
    "activity": "Adds a tile with the WBGT in the sun (Liljegren model) and the next window below the limit for running or working outside.",
    "units": "Automatic shows the units of the main weather entity (Home Assistant's unit system or what you set for that entity). Sensors in other units are converted. Limits in the options stay metric.",
    "activity_max_wbgt": "Hours with this WBGT or higher do not count (default 28 °C, ISO 7243 for acclimatised people at moderate work).",
    "air_quality": "Any air quality index sensor (AQI, e.g. WAQI or IQAir), read on the US EPA scale. Adds the Air tile and feeds the best time outside.",
    "pm25": "PM2.5 concentration in µg/m³, turned into the US EPA AQI (2024 breakpoints). Also used for the haze note.",
    "nowcast": "Sensor with minute-by-minute rain data (attribute data or minutely), e.g. Pirate Weather.",
    "sea_temperature": "Shown in the header.",
    "tide": "Sensor with a predictions attribute (time, height, type). Adds the Tides tab.",
    "lightning_distance": "Distance of the latest strike, e.g. from Blitzortung.",
    "lightning_counter": "Number of strikes.",
    "lightning_azimuth": "Direction of the strikes in degrees.",
    "lightning_alert_km": "Strikes within this distance (km) start the thunderstorm warning (default 15).",
    "cyclone": "Nearest tropical cyclone: state is the name, distance in an attribute.",
    "cyclone_alert_km": "Within this distance (km) the cyclone counts as near (default 400).",
    "alerts_auto": "Adds every CAP alert sensor in Home Assistant.",
    "alerts": "Sensors or event entities with weather warnings.",
    "alert_areas": "Only warnings for these area codes or names. Empty: all.",
    "alert_max_age": "Older warnings are hidden (hours, default 24).",
    "show_hours": "Default 24.",
    "show_hours_compact": "1 to 6, default 3.",
    "asset_path": "Folder with your own icons and backgrounds, e.g. /local/tropical-weather/photoreal. Empty: built-in icons.",
    "tropical_mode": "Monsoon, tropical heat and cyclone icons.",
    "rain_consensus": "The rain outlook asks every source, not only the main one.",
    "room": "Room with its own temperature and humidity sensor. Empty the sensors to remove it.",
    "indoor_mold_rh": "Hours above this humidity in the last 24 h raise the mould risk (default 70 %). Hours 10 points higher weigh more.",
    "sun_protection": "Adds a sun protection tile: minutes to sunburn at the current UV for your skin type, UV-safe times from the hourly forecast (UV below 3) and a reapply note. An estimate, not medical advice.",
    "skin_type": "Fitzpatrick skin type: 1 always burns, never tans · 2 burns easily (default) · 3 sometimes burns · 4 rarely burns · 5 very rarely burns · 6 never burns.",
    "glow": "Off: the theme's normal card shadow."
  },
  de: {
    "weather": "Hauptvorhersage: ihre Stunden- und Tagesvorhersage treiben die Karte.",
    "name": "Titel im Kopf. Leer: Standortname aus Home Assistant.",
    "sources": "Weitere Wetter-Entitäten, verglichen im Reiter Quellen und in der Regenaussicht. Fällt die Haupt-Entität aus, übernimmt die erste funktionierende Quelle.",
    "sun": "Für Sonnenauf- und -untergang (Standard sun.sun).",
    "language": "Automatisch folgt der Sprache von Home Assistant.",
    "climate": "Legt die Hitzestufen fest. Automatisch wählt die Zone nach dem Breitengrad.",
    "temperature": "Gemessene Außentemperatur, ersetzt den Modellwert.",
    "humidity": "Gemessene Außenfeuchte, ersetzt den Modellwert.",
    "pressure": "Stationsdruck, mit der Höhe auf Meereshöhe umgerechnet.",
    "pressure_trend": "Druckänderung in hPa (z. B. über 3 h), als Trendpfeil angezeigt.",
    "elevation": "Höhe des Drucksensors über dem Meer in m. Leer: Höhe aus Home Assistant.",
    "pressure_offset": "Wird zum umgerechneten Druck addiert (hPa), z. B. zum Abgleich mit einer Station.",
    "solar_radiation": "Globalstrahlung in W/m², für heißen Asphalt und die Sonnenschätzung.",
    "rain_rate": "Regenrate in mm/h oder eine steigende Summe in mm (Rate aus den letzten 15 Minuten). Gemessener Regen geht vor dem Modell.",
    "illuminance": "Außen-Luxsensor, misst tagsüber die Sonne.",
    "illuminance_factor": "Lux pro W/m² zur Umrechnung in Strahlung (Standard 120).",
    "illuminance_max": "Wert, bei dem der Sensor sättigt; gilt dann als volle Sonne.",
    "observed_condition": "Entität, deren Zustand eine Wetterbedingung ist (sunny, rainy, …), z. B. von einer Himmelskamera. Gilt für die aktuelle Lage.",
    "wind_gust": "Gemessene Böen.",
    "insights": "Pfoten, Wäsche, Mücken, beste Zeit draußen und mehr.",
    "best_max_feels": "Stunden über dieser gefühlten Temperatur (°C) zählen nicht. Leer: Komfortgrenze der Klimazone.",
    "best_max_uv": "Stunden mit diesem UV-Index oder höher zählen nicht (Standard 3).",
    "breeding": "Brutlage-Sensor aus Mosquito Watch.",
    "dengue": "Dengue-Stufen-Sensor aus Mosquito Watch (jedes Land).",
    "beach": "Zeigt eine Kachel mit dem besten Strandfenster heute.",
    "waves": "Wellenhöhe in m, für Strandzeit und den Gezeiten-Reiter.",
    "beach_max_wave": "Standard 1,0 m.",
    "beach_max_uv": "Standard 8.",
    "flood": "Zeigt eine Kachel zum Überflutungsrisiko: gemessener Regen deines Regenmessers der letzten 24 / 72 h plus Vorhersage der nächsten 6 h.",
    "flood_heavy_mm": "Regen in 24 h, ab dem er als Starkregen zählt (Standard 35 mm, TMD-Klasse).",
    "flood_very_heavy_mm": "Regen in 24 h, ab dem er als sehr stark zählt; 72 h darüber heißt Boden gesättigt (Standard 90 mm).",
    "activity": "Zeigt eine Kachel mit der WBGT in der Sonne (Liljegren-Modell) und dem nächsten Zeitfenster unter der Grenze zum Laufen oder Arbeiten draußen.",
    "units": "Automatisch zeigt die Einheiten der Haupt-Wetter-Entität (Einheitensystem von Home Assistant oder was du für die Entität eingestellt hast). Sensoren in anderen Einheiten werden umgerechnet. Grenzwerte in den Optionen bleiben metrisch.",
    "activity_max_wbgt": "Stunden mit dieser WBGT oder höher zählen nicht (Standard 28 °C, ISO 7243 für Akklimatisierte bei mittlerer Arbeit).",
    "air_quality": "Beliebiger Luftqualitätsindex-Sensor (AQI, z. B. WAQI oder IQAir), gelesen auf der US-EPA-Skala. Fügt die Kachel Luft hinzu und fließt in die beste Zeit draußen ein.",
    "pm25": "PM2.5-Konzentration in µg/m³, umgerechnet in den US-EPA-AQI (Grenzwerte von 2024). Auch für den Dunst-Hinweis.",
    "nowcast": "Sensor mit minütlichen Regendaten (Attribut data oder minutely), z. B. Pirate Weather.",
    "sea_temperature": "Wird im Kopf angezeigt.",
    "tide": "Sensor mit Attribut predictions (time, height, type). Fügt den Gezeiten-Reiter hinzu.",
    "lightning_distance": "Entfernung des letzten Einschlags, z. B. von Blitzortung.",
    "lightning_counter": "Anzahl der Einschläge.",
    "lightning_azimuth": "Richtung der Einschläge in Grad.",
    "lightning_alert_km": "Einschläge innerhalb dieser Entfernung (km) lösen die Gewitterwarnung aus (Standard 15).",
    "cyclone": "Nächster tropischer Wirbelsturm: Zustand ist der Name, Entfernung als Attribut.",
    "cyclone_alert_km": "Innerhalb dieser Entfernung (km) gilt der Sturm als nah (Standard 400).",
    "alerts_auto": "Nimmt alle CAP-Warnsensoren in Home Assistant auf.",
    "alerts": "Sensoren oder Event-Entitäten mit Wetterwarnungen.",
    "alert_areas": "Nur Warnungen für diese Gebietscodes oder -namen. Leer: alle.",
    "alert_max_age": "Ältere Warnungen werden ausgeblendet (Stunden, Standard 24).",
    "show_hours": "Standard 24.",
    "show_hours_compact": "1 bis 6, Standard 3.",
    "asset_path": "Ordner mit eigenen Icons und Hintergründen, z. B. /local/tropical-weather/photoreal. Leer: eingebaute Icons.",
    "tropical_mode": "Monsun-, Tropenhitze- und Zyklon-Icons.",
    "rain_consensus": "Die Regenaussicht fragt alle Quellen, nicht nur die Haupt-Entität.",
    "room": "Raum mit eigenem Temperatur- und Feuchtesensor. Sensoren leeren, um ihn zu entfernen.",
    "indoor_mold_rh": "Stunden über dieser Feuchte in den letzten 24 h erhöhen das Schimmelrisiko (Standard 70 %). Stunden 10 Punkte darüber zählen stärker.",
    "sun_protection": "Zeigt eine Sonnenschutz-Kachel: Minuten bis Sonnenbrand beim aktuellen UV für deinen Hauttyp, UV-sichere Zeiten aus der Stundenvorhersage (UV unter 3) und einen Nachcreme-Hinweis. Eine Schätzung, keine medizinische Beratung.",
    "skin_type": "Hauttyp nach Fitzpatrick: 1 verbrennt immer, bräunt nie · 2 verbrennt leicht (Standard) · 3 verbrennt manchmal · 4 verbrennt selten · 5 sehr selten · 6 nie.",
    "glow": "Aus: normaler Kartenschatten des Themes."
  },
};

// tile icons (88 px WebP, shown at 44 px)
const TILE_ICONS = {
  paws: "data:image/webp;base64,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",
  best: "data:image/webp;base64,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",
  laundry: "data:image/webp;base64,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",
  mosq: "data:image/webp;base64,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",
  beach: "data:image/webp;base64,UklGRoYWAABXRUJQVlA4WAoAAAAQAAAAVwAAVwAAQUxQSBEIAAABCQaNJCnKwHOff8HwGiL6PwFaM8ZYAfctgZitJJprktsTswyQVMJ0cKcBqE6bLKW62sIPiaEgYCHI+tfGPQkiYhNkONqk2PpMjAZMMv4/2ghoM0VMwAR4wrbNkLRt2/YjItJldbVxXVd337ZtY2TbM2NmWyPbtm37Pm20C1mpiGPQfVZlVd2jexQRE0C8UXILBTuNskz/DyFlQTmBZUNlhjImMP8voMB3mQyr+sxafGp7FwZMA3v6RLnoKKUT8gszcNXWQWSRyrKWP21UCLzV1bi/nTguDN14oaNVNbBPNos0ZYEr5zaR2la/C5bA2qpdZh3seLYUU1VwU7/aZ9upe2ABAAtNALwZpazEFJUbWthggAEiHGYAELXtjvA8OS2q0miynQgwEa5Nh+DthEGlVhITQYLNUMRoLawsBCYegDAyS1W7yY3W2iUan/BKUqX9kJnBDAZTyS5Ult1YI0/Cys39bPdSpzM2WS6q2a5mbTQLFWVZoi3LqNszchd+afmG3g8gxyRrztqjrJ0fhlZiBAkdR+Cox14PhignMNizrMGYrGrgbgCLN+3YbEmhkt6A+yYOwwwCuRNI9xqZGofwS2UlzxtgdU0KHMnCzuJBhLEyDfpBMA63VnHiam0PAATAhwiW5zoY+w6VPI/ykrWa51RcjZEZAGhc2i6mjszJrRdte7YEMGgEOjRmwkJ7L6n4uZBjB431zSIYgpOC4mqQBwu/XJifBYNwk0FbgZsDgVS1rgDC1DLO+xidjWIugQnTy4g+3DOjmZSUBGOKGeFXX9aLRkqSJDaYakb4nVd/YLc/Strt9mJMGf3jfR/5SScapdfZ28bUnfzGL/7ey0awtrf/mRFPF1AXu4MBs3L5xCXClBN86rMYduHUnzHtDNi1sxJmMfj9NvGUEeKDftU2ZKH4S+StzUgMyie6unflXPMmynALdIZMHuYAUXc4BiFn/ueJRDWWPGH4sq4Fct1XrhyGWSDZspujMIEpPpcmjq0UzAIvweTBxJD+EQwwEaJ//Dkp3uF6ADQEwExboVEwCqNaqomcsx7EISaAsPXrY8VlJ0hvEQBI7KPS1CfC1rojoTG6VwLlgxQAmOlEXNr5w0GzXXfBiXN9b/dKPLtBDOr/qVNc8Mv/rTuSMLquIw8mXJPo3I/PnbeX6i0Xlhf1/zAo2arEtZsKGvxZY3+Xdm4oOhJ5sEKuBkQAotPfetN3mpkMbKUAMnuXLqlyxdYHxVtEfzAN3c/CZBECefJJrw1xBBMABrOMHAIMMy595Zv//KPyHcezpY0oDAeJJleEB2cHYqbt+0maSJUi1/7O3x7G5hAJGCICQX8+WdPdGQLK6d6VDmzHdxxh0BsMerFmibTTO23PN4swCRFy3nO/FDzYOYRjKw446m5d/u8/dxO7ecuIUC0MWDm+5frSxVaSHAwMdBQnOoIWrk0Yo95JP7pzXbtmZSd06CdhSrwXR/s6WFy/Ck11q1ZLneVCZdYqyt/8bdDVAEwSxhlh7Fwvuq4vyYgoBbOOndR4ElDHwLjp/OzqQ9pqwABudf0u9VMcbTCBwvdcS2qTZcSs48wWAAYU/xUSSyuNF+EwMzKc47B/jUklImYwAWAcafrW5Q6x316/lWYJIgJJ859uP5usXAVxB0y3nD22iWvT6Qs6o2QE4skgT8ooZoiSQLAPwurGBafJdBSwb6Og49Rcy/Y000RUbrZxrDMIXVdYyUwPBLm0cdESuCaZrrcobTJpkh2yazPr/y7RBFgrH7zrPz7ak8TQ2FgCQJUNZgw7mL+57Xu2dJNBlKLRer57ItYTENz8Wfdp3fsXLuoVL7zbHAAIEIYPrluoNMoeObTfYX44gF+L8ZGf/uQUHn7vxbZG/gwAZv/4706TbS19a/GTH5hpN4Ix2VVnP3Fa8mYAmIlyAjFAwPZJnXD7he//tPWkVz1u2R2HValasb9cAMAgIoyXQSjB9czv7v76xz3qbfcSlJ9VLnBwsxbAIMIkMsiZczruA4LzQCk/4ZUCcZNVwJDABJMoWn//8Ts//o7vsclJWJYzf3vAkMQkEzEp2tdf+eSlEPmykjy/CEMSE09M/iMCi5EvE/kLPozClN7j2auzjXzCUDdhCGcZLRWnNJJwrbQDMOEwQ3Qi1xPDSdcpcojpD5Oa7YmhnKV1/zJy5InDpWzzZs5QfJcn3c6I0QgTLzD77UfyUOXvsSA2PMoUMoO/UxvKJO/7UcSYdgb4N0/do6FCGb3y65c0eLrAF7/0ijeng6FUqbB+83vctAgADJqSaOvMTqttF9RQsOT8jdbb60sF1xaYfAYBvQtdFKQoWhiRmq3NRzVLs6Wss5O4nl+0GDQRsZYOYDTpwt8T4fuMkd1G7W53nKeDTrq0GFAfs0UwaCgGA0RHMUDAIOx3+rFTqXvU3T2+oFzLQo52zS+2isWCu+yImfXSBXc1ABgAHTJEONIQ4ej48l7Dj5PtXxqLwgOsrRYFIVcZFAquq5DCc1p3cZPZzQUfh9OM4aO7142DZpWQZZoN97vbavX4n86F9r7WSRSWHMtG7tKypdCslBuUmrON+ky75Ys0C9OBwfkLvVS47tzmckXv7/TC/u5O+dLfdvuDREKnWeY7hPGTpQpBtd4sFiuuBMdxp9uJE2MUWb5bmW2KTjeMOt3L3bgTJSkbzcZgUsn2vbIX+JbDKQ/SXpL1Ndhybde1pCWpr6PeoB8mmcbkK9d2FFnGmMQkaaqZIKRyLMsGjMmyOE4M/o8SAFZQOCBODgAAUDgAnQEqWABYAD4xEoZCoiEMrkrMEAGCWwGKAEAsRPRofH8B+OXsd1L+f/gH8suf6Kh2sc0fwJ9QH5X/1XuAfqX/rv7N603qF/pH+79Qf8z/vH7D+8p6Gf8z6gH9f/x/WI+gB/C/7r6Z37pfBX+237UfAP/Ov7b/7esA4R3+AdoX878E/xT5D+2flp/V/ZMyd+Efsf+i8jn3v/N/2Lyb/0/gz7y/4/8u/gI/Fv5X/ePzL81P+g7a/JP7L/sfUI9Yvnn+t/tn7w/4DnE+svsBfqJ/rPKA8CKgB/Pv7V/xvu3+lb+Z/7f+j8635v/hf+l/jfgG/k/9F/3H96/yn/t/znzb+zL0V/1mcQ+A8f/91qNZdo6/sJJP/7KpZ1TcuP754NipMRGXwcjdYB4sZ4YaxmrgVFu3iI5JHZWNRxB1dK02rgpFJmrEBEB/5wf3FJcUl5E3pJ3naBzj1rXca5p02C7ViPCZxZcNJI4O3sF6y2Z+8/rf5Pnc93MZ9u8fuGY0fo+MQ4A2wczaJwO8wjf0Uw1eAfSPT6IyHdYDmLHuCjePD7+p3Nlf2fXH6S01sVUW0UCFE3B/oWOqq2lfPkYemopS1gIuPz+BVqwAAP7/j7xDf/n4Dd+t7vxvn4Knm2Jd+HBQmWQloF/+lD91AGMVL7w33+4L8/Jp2kYWy98Ii2Fvv3gfrvNxNR209/GulDZb9tVgx9/SYm+cFxBXbYtUSe66aWnxJTrjuCOWa9cnfULaZUOacxD91uD39Z52J3nQQvi/uIvoiQfqYt++rF+u6mqxX9QL7BD6O+C++fw8VgoqiISPiIP4Pzxyt11G+/mL0MmXMLrWoCGJNRBGc+n8XFNn4TaqjUjZTGn9Vgp7uothCzhZ32B/9R51wTGapirb3E4uDaa96T7AlLSr/m/B0sbfXhJiIT5R712tvywteYh+A1mRO8cVi2+efSVEz4f6q6ANE+deHSDxbBvc0dGtbVkc8tudjRtT+Uomiyhf7aqQ7Vxy6GP4v9fYSN/MOLaD/gOnXtAN2u34W7Lm3Qho/+VUfHP9JGz77Ic8hMW9/KzjUdIu6eKaZnMEQeQqS8POumPc7MPH4X79IJzV09GkT98vP0uu1AU+hgkAJtZGf98V9iXPjrX8AH7MwqEleVF5BT6voKa/X7GSmlbH4gMRI8qVsqv0mytKf8MjOILTmeu2BuQVyvPmcqW4k7/d2brCny0WGSkuS3kRn2uD+vBMiyTkIx9m6J2WRZaqAj5vcqQ5488HGPwqKj29Tt3Sw59VTLm6zbP16McxNcNy0lHUfSfiafdXPFdDT/9sMfPBiuOIgkMWzDlFDItXqKOjL/gZyfCGp0gn2Htrgj26Kim69mHWNO4Qn7GXK8VXFTTolQqj4325MYJzFH8wVbHzlpqVmWTlBPWsZWigA6CciTyjyeWav+5KmoLCgLerWlvQdWzRxC0J/rcUY24h85aw59fzbgJ6tlw7Q8b28UQddgjeNqxmgIREZ6HV79F8UfiZAYvYurQeC+ZqL4KJ4zml0INnifLHlO02kNA4oymREx/rI33I0Kk3yobM+bbISqDuEtcRuFfUY8tc+ux3wwKvHx2s+E00GlFu1UajD3BibzM70JtwnR+O/OAYGlg3j3G3E6HoeVWWSbrCApb9VCOq3n2VyS3nLrr9A1D/HkbUDFoXwXY19YmviZuEq/FEBIGGs1B0ImZzrLRXv+OjGb5xxG79wkIX565jCuNCCqKfXGwDWm/3U6JTP+HbgE4hB4AtwplADVydcX+2owT7jaDYJkyknipZ0U72b/ES/82RunJ/tfJVopmhFoG9/MRKJr/V60uhGc/7YuJumR0PwKdLAg+1GNL5SHhLyIPOsMOfn4tZ/IMPRXn8pP+8/zr5e/JZ69Ic8MZWjMYYv+Qg7JyvyCY9kzXX7uKaoO4/jo4CIezNrX67Je+K+qTz0Na8zuWepjDG1b5rfzSReRTWN7PFK+pdxehNq2/d4nLj7qhtNaEF8Okz6b890NByXa9ezOt+4+1XKMsYgj77yuHq0CXTztw50CFni/FGiTwv1MstVzNL99p4CrGWKBJLEN98zTIpQfsCSayyzVXx3xW6ogydq9PdI6v7bkIg7l05NZrs0dUkFiWRtU1P+4VWLjoLq6iWGccVuYXza4DiGtuSJ/at6pIApif5FKQjt9hRTvuLDCPQ38qUKflmL4YZ1Zps/3Kf0JJ5h4HWQuMOJbA6P1cl/hxJic+Cx/s7hdVzeC6U9VF5j2ijFuvf6ygIT1QMzq5d5ZvW3lIwr8XCYJbKTxJCT83OlN/jjJ5Yk39bT5yAC7xt1b7hULYNQSRHAErWXiu/5zWwq5egSio8Pjig4AT1fOAdTEp+rXrzTX9H4BUlISpebenk5QM3Uops5XrP8LhYco3sdltudfxbiUFSUlXUoV+6ldbeA7aYmHrDrpBgvLa4Jykr6d38dzvW116/y2ubw5IzyOiOaT4ThRQoLJhZ23Hto2yTzSZgtfifPoM080mdOnLRxe+U+KXgqoQjXKoAw8fVt735ONMRvekDHXj2cNDpyp5jt4BpbpdYVCSn4QPlBnWAHKlr5wKkNFIHx7QFJ+zrFYAOugudIpAsBqoqfnwNVS/mIxsvhJBOTqq+HMl3oRgY/PrW93RUxqYrLejhpNKB/yh1kPtKJ/sN5XHLGPMkSe5xpxnPnlAROOPFPD6+0VHV6lBqQ+bbnmjOFGL7+uHPVwn09KwouJnLk0WW/b+I0FoKwbV1/IcfQRGT4lw4UUh3t3dJ7Bs///81uP3V+pUQ159CV/yByuKXgQXx+S3XQPHeluH1Q2KsSPPew+R0JwvS/ea28T59GOit+qP/8+Nqlle9CieXZBRVMz9tdHwaEVi1n51nd/M2d7YaQoUp5r4No8LJR3hjp70uX6jH9cRMq48hLvLJ76lrEoxSZTTqDbElvJj5mkj6Ydg3MwO7j7aFoB0dAO87aH29h99Peiv/g+svuu9HzV0I4meuf5FngI0eMCjpAx2ONvGA/Gd58Vv6RwWFk5XuguJiosE0qB1CQZq1yuJH4OpaNiNmq0slUPjbE8RLCTqNPmworldGStDQiDNlbw5sSYszjfa1z7CiPnaZCbBnqQg8b91VofMrLIrj1qqZdJRvPhllRVEbiIycxDcoRG/X/lQrdqP1Q1ljrL2azC0CYcbxzq4yr/NDuNDT0D2c8lOfrKF1ZZDmwCLOWYX1zbfdhyDPzwL9L4Z49KDjpfRWf3+pIvb/KxERvufsUQDC05HPU5c6Q0c5EGR7IKkM3UZPtt1uOQ3QKKsuhT0d/ANEgn4GLog4voGekCbD6eejlie/hfvXwFiILrMYX9yamf4kN0hrQIAgPC8Z3c6BADaaw3GN7KnsTi7SlqaRbWqBMTG1FqIlCbCUg62v/xOMeoG4Adnl8ZAGWeVhOCSuJ4WBxyCV7gXW8Utz65+KFSw4az+0xiJN6PYrTB5WtgXdZA3Wmgz9lF5oyXM4aoXmisLQhK21ehKXlmVvgXRFlhHoiDKNKQWZ6iyu4NcefZiKoXK7IrEGdPn7l5D3lqN/udAr5AyOqRWHHvtBN8AsLG+zqIKfuGFcBXjsgsLDmDmYOWgFHR4bWf970QAW13k1mE4lVGbny1QyUwM6JZuFBch2EdD2iOxj9aW9XE9qY5eer9cQrP7q0/b6u8vlwZ/B1mSaOQHQ2eyXHGhkpfiOmeFpQUy56Nj2pjMrdOOZT9eDpOg/i9JpZUc26UOk+E0DGMdL1NLYnQI5U0OfRX1zg/GHcUX1nkBxnmZ1MTUgnLtsoQD3A/oSPuL7hJcax5QFXopBPHvYBqtACcsl19s9A558L4dnXRzFB5kfmYS/Sgv+/ZQ6sR12PNtV8RfNGDsIqN1XQY2ZmD8yjvvVIXXzCTYsXoSJZSnvGZd0ml0v78LwL/OMIgAW/uKA8a+BSCQ4e3eNfBtQwdWLIcZZJpqZMLe8lBz4hJYIBCGg+ADiOTGLYv8tVyckYSsFo9lqgZpXqydKKKPfFkxLjF6NSTRTX7aY8uTav+Q+7qgPihr2NCmWjyfyXvdVqXi7w/bZhpJcBTGFvRnhCeJ7QEiEK95HyzyU2zwuC8GMJPGb/h/5+mi+SEPC08nXtl1gUJJ9UWXFP5MzzAV+6wyV9MOXdAxc6/Qq7IFbN6dIIABBUreYv5jxYv9TzgCX/n7RioabaxZEmOaQLLdnJilzQCt18GkpXKJTg4FEn4JIjTynQb0v/Pb59+4fbby8kJLgeJVtYLScpJ/4VqYqJ73zfIqFlE4nGckfbFODi0oq7qGzEniVtcdhPOpIGjxicjymSBEFuiS0BAj70y4X6v6XA3JJj58QhRfTjgAfxBcB7Wsb+Wr3pdpr7HLFJqoZIkXHW37FDhpbknHL59txScUyJAdRRJHXVQEl9G+TlgT4ryNtNtmBM7QE69GyTl4su7RhHl5Ru+oGCsKaqbElLCzI3QltePN9bWM995Jh8U1f4qb0oX4j++BwKFt+Yq2EcI4SifTJ7nMplQvuOJqF7XW5VlPca5GMaM+CGGUEuCPLEyw4K8OcN7ZaKrgRYTeOCiYL7pYZPhugnmKAdXMGZu8L0+cbkIn+icbY/2fbzoIb7c/YcJGHK1XdBogFtMMGQx937yL4F36JYf8grBT/2JKebi5tHf5ljKyyJ/v/6UVLn6mF/gtcxy0zfZQ6p6dlgWS6Cumg//EL3R1h5cc+kCKz/q/4NcL54XHjp9Wer6qEpvs4OFZKF9GAxu6g6umKfaArkr9CXUqCs5UVJmALY5xETHmjAW2s9hNZ9OOFkWSUzQcmGQJhueDga21q5F6AvEXQADmJ2yHzEZwJQrmF7X/5uYC2sJLWLebef6wstAAAAAA=",
  flood: "data:image/webp;base64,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",
  activity: "data:image/webp;base64,UklGRtwbAABXRUJQVlA4WAoAAAAQAAAAVwAAVwAAQUxQSDkLAAAB/yckSPD/eGtEpO4TDtpGkqTpuv3XxR/wLYiI/k/AgusTM2yuS/KHfAyHtJlJSLrN5oar24zbkreF7RLtD5Kk21xrmtL5Bjxt23bOsf//kzqvGy+WmaSSdvdK+/2xbdsYfkbW1H4Ets2Z9bbdRtTpOCm/cN/XIFWvelWtFRETgNxJGGK85ZITKgjEPWPfQoSCExTCopajUbw/TI3ltwKlfaF1YuvFtet24/l+YiJBUZKmbzJRq7rKnkYc1DoCuJC86seapB73ov6bSpRa7VVhB68HFEpYhPdtD8L3SuPT/S69mZza8tVKZGk0SAZgCfY/w3KlVUnw8GUPb2LP1xd8QFSvFsYAAcTVW74G0LyytWN5PpLm4ATSc8DEoABTmQAGU/S3fw4M0vycuk5Xink5BSbPACCAaQoYIAD8H38+BA9NXs4qf+qnfMZ6MR8vkJp4gImEWZk++Dc2JRoN8hEXS/oe3rjRcvKoFT1PcG88aXamjX8tWGUHp708qN1y15nDekMns3m1yxfd1PQAygcYPa35vePj/tEQEKWS4qgeTNGdZj0BKheueJZnqlYutzDvWuiPXh7gRBZbZT806WfdqKlz1Kq1AEA01uvFZBbXrdVhCaA5MMnSerrBym+VXQqt/bL7qy5AKNXWYjABotLyIkszyECywNytWh4ntXa9Noigg8+/7aTGQNfbBbAAwCibJEV2otgQ5k+ggqzXGwBA0r9UTbu7Z0H5MlgAAHF45+x0LxMpezDGIiRHy8tF14AJAOvP9A76AzQJUwm3w+enmSCT4WafeG7Y0e1WNWUWAEAsrpDty0oEmgTWN7r7oAxamlH3FebP+5W6VzPI6IUQMRhZl3CGrK7niCRYAJQERAqmSQTtkRBpNgcCPE0U/VKp1AHNja6FJ70zZG7Gg9gHUwbBBhm9UrUdgLCA6mrz6R5oGstabzDs1gOmaV1HgzLoTguMhaRKtYfMMVHvsF7DZKbxs2YBGYWsgMVigMlmo66Nr33LXQJNEBu7bQmeRrInPF6QGclsh6lavnd/FedJDD5WDjCdOBkfyDXJi8f8yZOVmuXqpdayQwSz+0F9ARkZ0Wjz8cW30cKxOHruBw5sUK4um+Ne/9WBWnOzAOPhUffUHy0chk897QGACOz2Jz/kOGERM/KJezyMH/Oi2Y+akoOJkvp7O6kQmDkCDGIsOg9PVQhiCCco0ug18qSxI0sXiBeMSr2RAlOwdrHV9s1ZTDwbRLB0vQZaLFadwZDHqlKR/pV473jgMXKUQf2m5AUDwhonVpXV8posOe951lR5QIbLTQZAC0QILoItwtU2gKX7H64FeSTatxcDIsJCy5vVyCrPhyXwzXLTzwMjDAc1IsddKA7uFqQxYAkwbhdFLslpf2en26Ol5iIRwuvVGCAAIBGnuXD/tHvcjZLlC5xX0o1nA6A1Jlq1+dwwCDQTeDROETlLS3SOZxu/ODvIBUwTxME7147GEsSzgW3MvPxlXwQABDDNsDlci/IhnB9tPb4S+mt1Y7pdO9N5XfvUr/SZYM9kCdnNkVPW+QAM2vhEWqt13rgSOMnx9kEuSl95W8Ef7z/fKH7mKmdKPIcxI4MmsMD2A3ZKN+43vMvq9dF4Jxd4a+6Di92NvfHSnS8DcwZ22wnNQAADIOo+366V09bd6/UC0BDDqJCLUsePSmYQu8W1b21BwPKk1Kt7s3STsgaQPnsau41q2Ck0qmAUb5UOCyoPpL09ZaQPb+nzkq3t9z5KJ/Co7CK72do45NvLydlWt6w9D25dAizA/pqj3arOARgCJGSlsbT1jr/5842OwwQiLQ1nYdr8hJCDgxE79YYMCSA3HIMA4uIFE6yW/TwmkgiKWw/e+75TNwEQb1Y6HrJvn6UiPRwWXPIUQKwdITBRV5a+7ru/5brK67wsutWLN9Y/87I5TNR1PwuL40GQpsoNQ9/BROuXEj5HKH8hEP+gA8oPgNe6vLp0gs71QlilDMAxAlhk12GEyepxcvruVxY8F4hiuxAVdGXVk8hc59iMZoDkKUD88IMjg7kLlcig0CyCMxCqgaUBZZJgTNWXx1//9p/l+QFpn4qej8xMN7Xph9lUPI00sRmniwBY5YlsxO27p6OrMgtJIycxuh/70H9qLGbZxSAbiFfa6TdcoAwwmiYRTPneZ/2z16MFqFbozIAygfjeyi99RTULHEyv3sH+DznIVzlEaZoCICnLLSgDngEg1Q4cMY2ln4H3+68+3QfnUWqFSqSjKGLlSh/DMAQIszIKohKaKUomGeDtbt7UyJFalXInTeLICCnh2HR81keuQa1aJD7H8DkLlS688U9RDlRvOl+g+ezAxlJordx0ODSZeBpa16ppdA7kC50BIBoq0Ex+R90BU/VqoeAkKWZmIuJJRFUMY3tOl51RBn78P88uK/AMhFap4TKBEXoggAHQtNGzsS0bTGV5eNCLAOKgvASmKfah6UjMrldtDQAIDIBAyGjFx1730uBgDJoAGp/0BkyWlhoRMhLikZiJUFpNBJgAEGZlubWrxkn0cmtnOMUdnZ0ZIGhWUtAUlo3uMWanpfb/9IkBgAkM0DQWL54VQkWDQVfe65wjFNcaBQDF1ZuKkfFKaHPQ7eZjAGAQAQQAfI5JPHxYrvtA1B15hSYBAFO5UJKMQqOEzF7BoRwq7T4xCHbbJKPQ8wpanCN+vFl0XQDUH3LScJkAQBULEiSLbjZdVDkov2UIjL3d9+ym/hhl+J2SsMPDne5qvQAAzIN44LYx0a+WFEBpmg2sMbv0WwCDHj14oMZCiAFwZv10aP2LgY/Jo+5odHNSsVD2AHOwm21vP83ByDgS8OP+7iY7xpiRRWSNKnqkBaYm3WjcLPG56mrBBx/vvOQs/OGHRzYH0/0bQ/FuNOgBsJEZ9kxkrXQEJguCPR0o0QBA7CwV2g6GOx/eITvJ0u6Hd06Q46n5/B97x97JOMV5YrLGxABjqmVgPKJ+R+J8aW2ljHj7Y/95KMDMDBH/1wf20jyAqkOmN7YQmE6YSASoL+gkL3pWJ9UVPlddWUmHSRr3jzqXFID48F3eVYWcBSygfaZp2a99ytd+96P/Gyp7lRiEyqVrmpgG+4fH3KmZ3vZW86KPeQr6yW9hfY5okii3g7T3eoT//fCN4ikVlnHeuf4pSlF3mBxt7x1GRtSbFYl5EuHOr627ZQ2Bqd6nfsZSuVUc/tvbD/agRbHABABL96mxvlx4sLXZ7Y5lAMK8W0n1e9evNUL2SqBzk8vXq14sOKlDHWJi/eJa69KNg3/vnsFg3sQX9etrtU+77zedz/qDyiQiIrYMwMXdT3+vRy/TCUILTkXr492IeH7U+c13/9etz2mk/t33FZ1gwkQSutgc1+Mfv/GXJTYTAJCkj/EJGPPX+My3v/32urdU+41v+v0vvLdcKfq+LxylXMcJf/BbT5/++8/V3l7V05ge7Ho9Oycigiq2Cz/zbf/PXxg/uf38d073z9IokQzta+24XvHbv+DVn3zd3Y90GtPw6qwVligFM+c3sXLp2uf8sH2xbhNn7/92I0SRkY7nuko5bjE8u3uhf3AJRoIAMDjZi+MgwHxVpb16+cKF5ZVaC1OZMG9ybt++XJInW6+3d49sXu7aWqe90il7WrjFUBmhBKUpwACEFFDEYCiwJgYRRGq6g5jdEqmwHFLcM3lNXm6WwyBsVEqRcMiM+wkLSdJVWnsSDsNh8om0cCSGvaPe2eE4Mpg3EUFWCtrR0nUdKIk4YbAgoTwFKxwSAlBI4GhH0DgdV5UThoEvDcDM+U0VQkIIQSAwiEBEQgiwEAxmSJNIx3XSNLVp4Eu81RJjrgBWUDggfBAAADA9AJ0BKlgAWAA+MRKHQqIhDK56qhABglsAMNoIcw3tPmMVP+o/gvlIaW8kDnr5jvhF6kvzz/yfcJ/XjpK+Y79k/3A95L/B/th7n/QA/on+u9aD1JP3H9hz9i/TO/cX4NP2v/bT4E/1//+HWAegB2EX87/AD9M/GD+3fkB+yvqv4EPJP7B+0fII5g/2fkb+vX4r+4/t/6x/2jwn+Gn8z6gX45/Kv8N+W3s4+m/57t5tF/vf+09Qj1o+Zf5z+3fu1/jfSC1Vu4/+49wD+Tfyz/I/mz/dPZN8Hbw/2Av5f/UP9d/e/8N+xf0rfxf/S/v3+Z/bP2ofnP9k/43+J/JD7BP5B/N/9J/av81/7P8////rW9kv7P+x/+rpzjB5HidA8gq5WwcuvOyn9V7CI41MVob34RD1KZ0IeK/VddTwL+Faj0+V2cuqUnSpF1o7b5ufEJrnnGJ79a7VRpgVSv0SKm+NzcNh8Y87sk4WEB5Gst1tpq2CJiI5TEn/lhiw2qi2VJk4FshiHDe/zV+kW5gFIf/g8kP5HYF6vr94f+ALPd4L2BWXP/sReRZ6DSEQSgtObXU/bSyThAiQ+AwAB8I21iFx3BdGtuhCoBWitrj/XEXqlhnnRS4O5HQFrySTIsIyTEJYX+kCMSBFKxV9dvcD3zUd0AD+5OUu4t38cy38jnQ4jrrcnxUEuLF3eVVhxGc55KabLLLyU2SLaa+1R2h1LL8hIeMVwHe1jRVp/duEiF/gDVze/lVVUZne0/B602Qa77dDnxVERAP3/ET92tPWMPq89PPtIoUf50+tTfisy3zR1EKG8uIlcug8kJydFrN5nSQfhbYaFmboG0I16h+PhjEqkApe9ehRuPAXx4FCU2JbMwwcEwueTpH4NlKpcpSyMD89O5CkuNQ9Z8YfSIGN5T03rqeHblegOdROSJDtHpqzpImC03cJhM8oxLHo0naZyzV/q1II9B0v56+ErKJHFdMbhBtT6R3+WKFt/oT8mgSONYRQLQX6AIqbPtmMQExt3swLB73r+j/hI+T4A/ai59m1qfBDQiGioUjw5+qKqmpsbdkvtRj7yIw9K7Ffg37icULbhx5vgKLe0hSk2gGpW0fetfpZi7xwWtFHanVG/vICCpFW93ugcqTwGc4HDB9P0VKYS4MXCQVTuKA4Xh5eBr2/kThfI4uPlO3PWGBAiDIRiTQHZlJ3eQWulk4jaJrmsAf4S/Qocg/cEm65bsakbX53732/9Z2z+L9sVThE4jbvyBmdw83TtqQmZ+xOen54uo767XUx/mW3oWKVbbyZIiGLsPy2nBo5WqkQYcHJUAJ4rnTn3qv1VRE5uIC6Byoos/ok6WaMPz+YpI6W3nTeoe14Yqzdwp0IPQsEA1JRJeew1F3n4Y9wd38+wsjfGmTWLu0JrHW+GFqYoCAmCRH1ijWBE9jU/ApGIujeH2dLe3blpWv7fqSk1bwLUIHLNbnZFBMdFdshsXkdkSWJHtCQP3geaYN3Tj87SUGFEeFqgMmbqpNgQ8ql3oEZ6dPu0TKkBDG+mbD4RVBci8IsE4S4VHmhIaFdGuWLx8yDNS2FPBqFo1uO7o7c4IJ9v5TE+HpQwbMhMB3ZOgvKYGxGBm+WvsDjh7ni7PtuYGPec9SHZKO074NQPZliX7rFuInvh/krARcMVh0e9rQhI0nVqueAq7FPQkh4gSBF4EzWIK9140k8u/pQx8h4svtibVpVNKjCZH8oKllIYwfQpzTOTYGLFIvLixCNR4Qo6CefU7uOLIKZWRPtzPYmRucp4sUSt934b6OoKrRK8BrJqslWSscqZwcW4bi68bSs36Q0+2sIkORclef9XQWMhiZFM/UJJyCiHnvlB4np3/A035O/acXbKoDDtk2a9M4UkOQP2ySTR9Dtssj/Ud0wzW8hxOUAcss9dsnFBWe+fayr/66jBLFKt98sQ3sh+lNl/xleAxKIfbXS6kLAFyaB6pXlDm5ESJKD7u3Buv4IK/l/4v7H4Nrd6h3Bpph0R9YSBhF5R33q6m73yjehys+jtg/EpZdu5ed7gfaJ/MfpQ5sNx1E4TYpcAEzk9bd1L2NYE9tqMmLE8+2OM2uTBHsUMkXZcMvWvxAB0J4GAnKKgOqlsiBRdZhjMNxp2hyw5QeKBqoTep/fZrfVmxE7KdBaavX06HvjTbdC1qhr131Qw7QVAtZa85yI3FFQE9pS2HUdZXh+VmwypGhPTefLRI2au0rE2AXfmkol7yWy+AWPtGYc/4bIvz3mqgBwLvQsV5A3Kv5hp7yee0jwtjoNDS3ZCUzQrxfUfRuYSPd9CATX8iz1MQJorO/V/LCAAAYiBPny2m4S2KL392ifF6M/7JI0fNCNFa1JtGM/2aWsLnIi4lfQEueCFncrwgBm//HnugxXTvy/Yji97+xL/LNc/wuHnS5DoTyo7ikgxI02veu15yJu/G7kzDTknz6JtFaykf7aChLul5uXJzm/+/dqTAN6aPpxXYffzjYhZXVQnrMjIJpruTBVznZE9HvOtJEAMz/25TUnH3kA32YpaF+gLW0F8Xfc9mh5USJn05nFZ0pEvoHh39X4zv9YLWbnW15N33pHtYiHntkdjULIpowZXGSgThi3vrcOBeHHrWNiDLoiSIGaFeCPgIc+ScSw2+p0LZ1iCg2VGmlicq6I8XKT6P1ViTj4CPU3GE+sdCeko7iglRXsG5UQLIG/5i/yCn+fEZJNhTxWBHBn5mVG4cKDEMXgKtFyc8Ue2wuZnTqUV6n8e3+sBwQYP/TtRZXG27/d+h/DAXOGJoOAEq3qSTZfyy7x8rOSw1kQb42H39O/k00eeAb+HAbigBuO0sq5zLErvy3ntfpKuL05prtltaNF8gd2TM5HGQwTGJnAq61HJvDZjW53lzNObuXkPOrVWs6fDvtJg+3WY1pgdGlAf9h6vUIMJQZRvH5NS4ZPpgAm90euLumYgmVwydZquOE7Lzpx/QZDVeKlae/caFv+8uZlW5js+6wjiO/hHMdiJ2tGBqaeQ5cadam9smR7XMEI6CeNIhphAcjV2MRSfaaWsbPnCOg7+Glt5TH1OY1DTzdjqCSVBgEJ1Ab43D268Ba8d+rkR76BAfOmY/UFkly3Tnd8PjAR2MQKjAN8th5ShgXb6J+P1dh3CdP356R6hxyN+a4PjAAKR/TTVRpGC52fVkxngHLkkXv6Z9H/m1odvnkjZMLNUchGcN+0e6lbU50VqjkTXIvc846XtHv11xXqCrTLP3aWv7h1n0HdSmeeG/WosNs/I9VFPc1nb9QeIRCE3fWtv/ONHe7DfFN+2s/vd/O+nu/9ZsWFBv6AN6g6Wa1ffpf25dJX8B5sObR2Z1Pn5ev6YwFGbNUc2Li+9FKH6CH4MHKLyVpIFMX8nr+3yMryS29BdmybyLTpd0D/2gTjG0VBg9phP8VKJDzbR6mNY4z5Mp4BaQ4jg30Rl+nZk8mS+escE7L+Ttqc6soFO9PTu6aeqhz7ip6RboJmLxuiwwve0XBhncHUb7ql4TJkK+MnA7KSmBEj+pc6p2gNku1Ldb/IlrU6Gwj+Yx0RQ0XHOwPEJknbQIgwFy4iH4bsnDgpKlICUHRkvUKObfB+5eqi74KkKu+o9I3xojlFzUpGFUXFR4C8Xz9WlOp88LmexAN/r/Ry4sn6auJ9Fidk9w6jVoj6+ZTOhMxZXRHTYmBeWd3ybJVvsHRAMbLSfHxGhnwCKHqRuoZTNH88JEwdOIUd1b/V+7TPhTysnhc68tgSUqmR6XlNJ4Y+Xy4TA+K1H16MgARCYHkXJpoFT5TYtuEeAmiwSAGGOgBgc84U2f613CQg3R2xStcM2N8t1x//6LqhdfiQxmvilemphKsfucpec36zg0z8RJDvHeL0+3CRPgGkcxEet6k9/pLCGRFHvr7FsUiiNao2lObOWt1t/mcH+5HBKTeVoX61vEcMOz65uf2U7873OoaxJnmTORTKFTG04WXpTq+xLH/sB/gffpSXBXVHQI9wwS5JGH76I54lB7Cy2G/MVlYg4+NwSS8pP9mLzQeaEJbFoi44iPwcfo+QzLPsg+v/KL4z9t/K0i4nv/7H61W2TjAJ4vDwkTZI1joeM3ONI11JxY74uksdfKxQ9waycPx76au/NTbXwxc78tuCZzXtAUl6m30Cvwez/3ufwhjY/WhiWz1xAXR1nyHzBRqtiWkRuK2SWVWARN5txyTZwttQq3Nzl26nfpRsaGwsflYv1S5tndXTtFLlRbGXhmqhga6HLxO+bQNAWk/HI5k+lydNjmhHQx31RQQL7QP4jq5Ud6vnUfXYfbY7KhvGD8UtSvjAQ0vhlGTzrLkJ0t04yuwYqAJH3QHIug3XelJ1q0UJUaSz+qGoPWsyxskAFNp56iBUoTRf2Z6uNZ2m8v8eaaKr7cZiDqKap8UXL4hAwy3a1S6oEOjx/rAFed+PY17yjUz9XhH9QpPldZOA4y5XwqzoMB6wPfo6ByiyZSiZJMHIm+wIF+eRGNGJCg1p8FInjgrOyQTbrCvTfIVQikJldD2Ur2Ek/QedeMMrd4Ljs9ESkbNqrZ5X/WYNZli/b80S0gro+KCIhguLZTyWYsZeVoSf/Rypm5HPWA4plFPQGds43W58oDpGAPQNrKdH67X58bK9R4+1bGjbPEGzcptjFI7z/1dzX3kr2++btLE+fCbk1tQrzJaqiwUpgZf8xWK4NcXfbLvRXaAIpZWr1NO2zGkQ7DgQ0S9UqJG8nZT8DB0f94Cu6jsq0Q/g2G9Tl9vwnYHURDBZ+yN25BPoawRGzId3cNdnCgVOu/bHTC0OKb2/1+Pm3mfaB3da4W8+GHur7NYIzDn5W6hCz/D0M8eRtkLWUJz3J3y5gBO6yafippUtAwk5S2Oxkn16p71jUZ3wrCY3Yb3BIl71QdOGwYbR3F4xMJVv5fLQbGmW7q54DYSzUPkfFS6eNMf5X9PEoYQwPmqYfywl521vA6bwP/DNApbWSNF9X+X8ADKT6aBAVUEjr/upwTSrh/xBw/pwsFF4Cm7vOn2PCZNW9a8OgHksLxMR2pWvsT0cEpiMrQWeB8ZgkcBx7V7cACvRIREb5qkTG7aJNB53yPvq83D/7aFfdRM857wIncrEU4lPwv1pm/Z8eJbovwfqznv3MqK+8dYg5Y7wXSDug2G1XK90XSy7ivXZW3ed7961+OoEG9puEk+b0ZQh4gZnvgPBwVqyGvVh7dtQ7p6vyw9p2aJtn/OJA3Ma+iH4TSKYEfbnDWPd72k5jDtkIoeN5OGKGqmT+w43cEefEXz+rNFc3ZHEikNa0STEsAjnUdzxMV7jwaLJOo7EKzOAfaNYeDdP0QQzTh0Poy/rkPth/udAPIK9w20cuNZ0VWDGM/ydG3jP7rGElu3CLsD/2duL0iAEMZW6Bzu5KD7yi8KmIhuVwkvDey77+9sFSgSRAB6/yMXF9Ron1IPibSb4EqCYVBzHBGW0/k3wMi1EsI/PBSwlmGpZcIj8PQpCVZCU3P3+OlYPedVkKAggWOSLN3QYx2wJTA3ADrR2A7i/22RmXC0+mu7seInGR21g3wNoSatf3XVYFtOr6ahyFgBFyjzsTwX+s8cU+wYL7nI9lX1NsDUr0Z+FiGF3/7FJvueCAAAA",
  indoor: "data:image/webp;base64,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",
  air: "data:image/webp;base64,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",
  sun: "data:image/webp;base64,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",
};

let LANG = "en";
const INTL_LOCALE = { "zh-Hans": "zh-CN", "zh-Hant": "zh-TW" };
function resolveLang(l) {
  l = String(l || "en");
  if (I18N[l]) return l;
  const lo = l.toLowerCase();
  if (lo.startsWith("zh")) return /hant|tw|hk|mo/.test(lo) ? "zh-Hant" : "zh-Hans";
  if (lo === "tl") return "fil";
  const b = lo.split(/[-_]/)[0];
  return I18N[b] ? b : "en";
}
// T("group.key", {var}) - current language, English fallback, {name} placeholders
// values put into a translation are escaped; text that is already markup-safe (another translation) is wrapped in trusted()
class Trusted { constructor(v) { this.v = String(v); } }
const trusted = (v) => new Trusted(v);
function T(key, vars) {
  const get = (d) => key.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), d);
  let v = get(I18N[LANG]);
  if (v === undefined) v = get(I18N.en);
  if (v === undefined) return key;
  if (vars) for (const k in vars) v = String(v).split("{" + k + "}").join(vars[k] instanceof Trusted ? vars[k].v : esc(vars[k]));
  return v;
}
const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

// solar elevation in degrees (NOAA low-precision formulas, good to ~0.5 deg)
function sunElevation(t, lat, lon) {
  const rad = Math.PI / 180, d = t / 86400000 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = (gmst * 15 + lon) * rad - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
}
// global horizontal irradiance W/m2: Haurwitz clear sky, reduced by cloud cover (Kasten-Czeplak)
function irradiance(elev, cloudPct) {
  if (elev <= 0) return 0;
  const s = Math.sin(elev * Math.PI / 180);
  return 1098 * s * Math.exp(-0.057 / s) * (1 - 0.75 * Math.pow(clamp((cloudPct ?? 50) / 100, 0, 1), 3.4));
}
// sun-heated asphalt surface: rises with irradiance, cooled by wind
function asphaltTemp(air, g, wind) { return air + (0.033 * g) / (1 + (wind || 0) / 30); }
// Aedes biting activity 0..1 from sun elevation (deg) and, when given, the hour's weather.
// Peak (1.0) from sunrise to about 30 deg in the morning and from 30 deg down to sunset in the
// afternoon, moderate in full daylight (they bite in shade and indoors), low at night.
function mosquitoActivity(elev, rising, r) {
  let a = elev > 30 ? 0.45 : elev >= 0 ? 1 : elev >= -6 ? (rising ? 0.4 : 0.6) : 0.1;
  if (r) {
    if (r.temp != null && r.temp > 33) a *= 0.75;
    if (r.temp != null && r.temp < 20) a *= 0.4;
    if ((r.wind || 0) >= 15) a *= 0.6;
    if ((r.mm || 0) >= 2) a *= 0.4;
  }
  return a;
}

function num(v) { const n = parseFloat(v); return Number.isFinite(n) ? n : null; }
function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]); }
const ALERT_RANK = { minor: 1, moderate: 2, severe: 3, extreme: 4 };
function median(a) { const s = a.filter((x) => x !== null).sort((x, y) => x - y); if (!s.length) return null; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// NOAA Heat Index (Rothfusz), input/output in °C
function heatIndex(tC, rh) {
  if (tC === null || rh === null) return null;
  const T = tC * 9 / 5 + 32;
  let hi = 0.5 * (T + 61 + (T - 68) * 1.2 + rh * 0.094);
  if (hi >= 80) {
    hi = -42.379 + 2.04901523 * T + 10.14333127 * rh - 0.22475541 * T * rh - 0.00683783 * T * T
      - 0.05481717 * rh * rh + 0.00122874 * T * T * rh + 0.00085282 * T * rh * rh - 0.00000199 * T * T * rh * rh;
    if (rh < 13 && T >= 80 && T <= 112) hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
    if (rh > 85 && T >= 80 && T <= 87) hi += ((rh - 85) / 10) * ((87 - T) / 5);
  }
  return (hi - 32) * 5 / 9;
}
// ---------- WBGT (wet bulb globe temperature) in the sun ----------
// Liljegren et al. (2008), "Modeling the wet bulb globe temperature using standard meteorological
// measurements", J. Occup. Environ. Hyg. 5(10):645-655, as implemented in the R package HeatStress
// (Casanueva et al. 2019, function wbgt.Liljegren, github.com/anacv/HeatStress):
//   WBGT = 0.7 Tnwb + 0.2 Tg + 0.1 Ta
//   Tg   (black globe, 50 mm): energy balance of radiation (sky, ground, direct and diffuse sun) and
//         convection around a sphere, solved for the globe temperature
//   Tnwb (natural wet bulb, 7 mm wick): evaporation against convection and radiation on a cylinder
// The balances are solved by bisection (both sides fall monotonically with the temperature).
// Inputs: Ta in °C, rh in %, wind in m/s at 2 m, solar global horizontal irradiance in W/m2,
// elev = sun elevation in degrees, pHpa = air pressure. fdir = direct share of the sunlight; when not
// given, the sunlight is limited and split as in Liljegren's code (clearness index s, exp(3 - 1.34 s - 1.65 / s)).
const WB_SIGMA = 5.6696e-8, WB_CP = 1003.5, WB_RAIR = 8314.34 / 28.97, WB_RATIO = WB_CP * 28.97 / 18.015, WB_PR = WB_CP / (WB_CP + 1.25 * WB_RAIR);
const wbEsat = (tk) => 1.004 * 6.1121 * Math.exp(17.502 * (tk - 273.15) / (tk - 32.18));
const wbVisc = (tk) => 0.0000026693 * Math.sqrt(28.97 * tk) / (3.617 * 3.617 * ((tk / 97 - 2.9) / 0.4 * -0.034 + 1.048));
const wbCond = (tk) => (WB_CP + 1.25 * WB_RAIR) * wbVisc(tk);
const wbDiff = (tk, p) => 0.000364 * Math.pow(tk / Math.sqrt(132 * 647.3), 2.334) * Math.pow(36.4 * 218, 1 / 3) * Math.pow(132 * 647.3, 5 / 12) * Math.sqrt(1 / 28.97 + 1 / 18.015) / (p / 1013.25) * 0.0001;
function wbRoot(f, lo, hi) {
  // root of f(x) = x with f falling: g(x) = f(x) - x changes sign once
  let glo = f(lo) - lo, ghi = f(hi) - hi;
  if (!Number.isFinite(glo) || !Number.isFinite(ghi)) return null;
  if (glo <= 0) return lo;
  if (ghi >= 0) return hi;
  for (let i = 0; i < 60 && hi - lo > 1e-5; i++) { const m = (lo + hi) / 2, g = f(m) - m; if (g > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function wbgtSun(ta, rh, wind, solar, elev, pHpa, fdir) {
  if (![ta, rh].every(Number.isFinite)) return null;
  const P = Number.isFinite(pHpa) && pHpa > 500 && pHpa < 1100 ? pHpa : 1010;
  const RH = clamp(rh, 1, 100) / 100, Tair = ta + 273.15;
  const u = Math.max(Number.isFinite(wind) ? wind : 0, 0.1);
  let S = Math.max(Number.isFinite(solar) ? solar : 0, 0);
  const e0 = Number.isFinite(elev) ? elev : -90;
  if (!Number.isFinite(fdir)) {
    // Liljegren: sunlight limited to 85 % of the top-of-atmosphere value (none with the sun below the
    // horizon, e.g. an hourly mean that still carries the last sun), direct share from the clearness index
    const toa = 1367 * Math.max(0, Math.sin(e0 * Math.PI / 180));
    const s = toa > 0 ? Math.min(S / toa, 0.85) : 0;
    S = s * toa;
    fdir = s > 0 ? clamp(Math.exp(3 - 1.34 * s - 1.65 / s), 0, 0.9) : 0;
  }
  let z = (90 - e0) * Math.PI / 180;
  if (z <= 0) z = 1e-10;
  if (S > 0 && z > 1.57) z = 1.57;
  if (S > 15 && z > 1.54) z = 1.54;
  if (S > 900 && z > 1.52) z = 1.52;
  if (S < 10 && z >= 1.57) S = 0;
  const cza = Math.cos(z);
  const eair = RH * wbEsat(Tair), emisAtm = 0.575 * Math.pow(eair, 0.143), Tsfc = Tair, ALB_SFC = 0.4;
  const rho = (tk) => P * 100 / (WB_RAIR * tk);
  // globe: emissivity 0.95, albedo 0.05, diameter 0.05 m
  const fg = (tg) => {
    const tr = 0.5 * (tg + Tair), Re = u * rho(tr) * 0.05 / wbVisc(tr);
    const h = (2 + 0.6 * Math.sqrt(Re) * Math.pow(WB_PR, 0.3333)) * wbCond(tr) / 0.05;
    const v = 0.5 * (emisAtm * Tair ** 4 + 0.999 * Tsfc ** 4) - h / (0.95 * WB_SIGMA) * (tg - Tair) + S / (2 * 0.95 * WB_SIGMA) * (1 - 0.05) * (fdir * (1 / (2 * cza) - 1) + 1 + ALB_SFC);
    return v > 0 ? Math.pow(v, 0.25) : 0;
  };
  // wick: emissivity 0.95, albedo 0.4, diameter 7 mm, length 25.4 mm
  const dw = 0.007, lw = 0.0254, Sc0 = wbVisc(Tair);
  const fw = (tw) => {
    const tr = 0.5 * (tw + Tair);
    const Fatm = WB_SIGMA * 0.95 * (0.5 * (emisAtm * Tair ** 4 + 0.999 * Tsfc ** 4) - tw ** 4) + (1 - 0.4) * S * ((1 - fdir) * (1 + 0.25 * dw / lw) + (Math.tan(z) / 3.1416 + 0.25 * dw / lw) * fdir + ALB_SFC);
    const Sc = Sc0 / (rho(Tair) * wbDiff(tr, P));
    const Re = u * rho(tw) * dw / wbVisc(tw);
    const h = 0.281 * Math.pow(Re, 0.6) * Math.pow(WB_PR, 0.44) * wbCond(tw) / dw;
    const ew = wbEsat(tw), evap = (313.15 - tw) / 30 * -71100 + 2407300;
    return Tair - evap / WB_RATIO * (ew - eair) / (P - ew) * Math.pow(WB_PR / Sc, 0.56) + Fatm / h;
  };
  const tg = wbRoot(fg, Tair - 10, Tair + 60);
  const td = Tair - 40;
  const tw = wbRoot(fw, td, Tair + 10);
  if (tg === null || tw === null) return null;
  const Tg = tg - 273.15, Tnwb = tw - 273.15;
  return { wbgt: 0.7 * Tnwb + 0.2 * Tg + 0.1 * ta, tg: Tg, tnwb: Tnwb };
}
// forecast wind is given for 10 m, the WBGT model wants 2 m: power law with the neutral exponent 0.15 (Liljegren)
const wind2m = (u10) => (Number.isFinite(u10) ? u10 * Math.pow(0.2, 0.15) : null);
// WBGT risk bands (°C) for training and work in the sun, after ACSM (Armstrong et al. 2007, Med Sci Sports Exerc
// 39(3):556-572) and ISO 7243 (reference value 28 °C for acclimatised people at moderate work)
const WBGT_BANDS = [[26, "wb_low", "#4caf50"], [28, "wb_caution", "#ffc107"], [30, "wb_high", "#ff9800"], [Infinity, "wb_extreme", "#f44336"]];
function wbgtBand(v) { return v === null || !Number.isFinite(v) ? null : WBGT_BANDS.find((b) => v < b[0]); }

// ---------- air quality ----------
// US EPA AQI categories [highest AQI of the band, text, colour]
const AQI_BANDS = [[50, "aq_good", "#4caf50"], [100, "aq_moderate", "#fdd835"], [150, "aq_usg", "#ff9800"], [200, "aq_unhealthy", "#f44336"], [300, "aq_very", "#ab47bc"], [Infinity, "aq_hazardous", "#c62855"]];
// PM2.5 breakpoints of the US EPA 2024 revision (ug/m3 -> AQI): [C low, C high, I low, I high]
const PM25_BP = [[0, 9.0, 0, 50], [9.1, 35.4, 51, 100], [35.5, 55.4, 101, 150], [55.5, 125.4, 151, 200], [125.5, 225.4, 201, 300], [225.5, 325.4, 301, 500]];
function pm25Aqi(c) {
  if (c === null || c === undefined || !Number.isFinite(c) || c < 0) return null;
  const x = Math.floor(c * 10 + 1e-9) / 10; // EPA truncates the concentration to one decimal
  for (const [cl, ch, il, ih] of PM25_BP) if (x <= ch) return Math.round(((ih - il) / (ch - cl)) * (Math.max(x, cl) - cl) + il);
  return 500; // beyond the index
}
// index into AQI_BANDS, null when there is no usable value
function aqiLevel(v) { return v === null || v === undefined || !Number.isFinite(v) || v < 0 ? null : AQI_BANDS.findIndex((b) => v <= b[0]); }

// ---------- sun protection ----------
// Minimal erythema dose per Fitzpatrick skin type I-VI in J/m2 (erythemally weighted; 100 J/m2 = 1 SED).
// Values from the lower part of the published ranges (I 150-300, II 250-400, III 300-500, IV 400-600, V 600-900,
// VI 900-1500 J/m2), type II = 250 J/m2 as given by the German Federal Office for Radiation Protection (BfS).
const SKIN_MED = [200, 250, 350, 450, 600, 1000];
const SKIN_ROMAN = ["I", "II", "III", "IV", "V", "VI"];
// UV index = 40 m2/W x erythemal irradiance (WHO), so 1 UVI = 0.025 W/m2. Minutes until the skin type's MED
// is reached on unprotected skin; null when there is no usable UV value or no real sunburn risk (UV below 0.5).
function burnMinutes(uvi, skin) {
  const med = SKIN_MED[(skin | 0) - 1];
  if (!med || uvi === null || uvi === undefined || !Number.isFinite(uvi) || uvi < 0.5) return null;
  return med / (uvi * 0.025 * 60);
}
// UV of the hourly forecast against the protection threshold (UV 3): rows [{t, uv}] from now on.
// Returns null without UV values, else {day: "today" | "tomorrow", from, until, nowIn, low}
// from / until = start of the first and end of the last hour at or above the threshold on that day.
function uvSafeTimes(rows, now, dayKey, limit = 3) {
  const withUv = rows.filter((r) => r.uv !== null && r.uv !== undefined && Number.isFinite(r.uv));
  if (!withUv.length) return null;
  const today = dayKey(now);
  const pick = (day) => withUv.filter((r) => (day === "today" ? dayKey(r.t) === today : dayKey(r.t) !== today) && r.uv >= limit);
  for (const day of ["today", "tomorrow"]) {
    const hi = pick(day);
    if (day === "tomorrow" && !withUv.some((r) => dayKey(r.t) !== today)) break;
    if (hi.length) {
      const nx = hi.filter((r, i) => i === 0 || dayKey(r.t) === dayKey(hi[0].t));
      return { day, from: nx[0].t, until: nx[nx.length - 1].t + 3600000, nowIn: nx[0].t <= now, low: false };
    }
  }
  return { day: "today", from: null, until: null, nowIn: false, low: true };
}
// ---------- units ----------
// Everything the card computes with is metric: °C, km/h, hPa, mm (rain rates mm/h), km, m.
// Values are converted on the way in from the unit the entity reports (unit_of_measurement, or the
// temperature_unit / wind_speed_unit / pressure_unit / precipitation_unit of a weather entity) and on
// the way out into the units the user picked (option units, default: the units of the weather entity).
const unitKey = (u) => String(u == null ? "" : u).trim().toLowerCase().replace(/\s+/g, "").replace("℉", "°f").replace("℃", "°c");
const UNIT_IN = {
  temp: (v, u) => (/f$/.test(u) ? (v - 32) * 5 / 9 : u === "k" ? v - 273.15 : v),
  speed: (v, u) => v * ({ "m/s": 3.6, mph: 1.609344, kn: 1.852, kt: 1.852, knots: 1.852, "ft/s": 1.09728, "km/h": 1, kmh: 1, kph: 1 }[u] ?? 1),
  press: (v, u) => v * ({ inhg: 33.8639, mmhg: 1.333224, psi: 68.94757, kpa: 10, pa: 0.01, cbar: 10, mbar: 1, hpa: 1 }[u] ?? 1),
  // rain amounts and rain rates: in, in/h, in/d, cm ... -> mm, mm/h
  rain: (v, u) => v * (/^in/.test(u) ? 25.4 : /^cm/.test(u) ? 10 : 1),
  dist: (v, u) => v * ({ mi: 1.609344, nmi: 1.852, m: 0.001, ft: 0.0003048, yd: 0.0009144, km: 1 }[u] ?? 1),
  height: (v, u) => v * ({ ft: 0.3048, in: 0.0254, cm: 0.01, mm: 0.001, yd: 0.9144, m: 1 }[u] ?? 1),
};
// value in the given unit -> metric; unknown units are taken as metric
function toMetric(kind, v, unit) {
  const n = typeof v === "number" ? v : num(v);
  if (n === null || !Number.isFinite(n)) return null;
  return UNIT_IN[kind] ? UNIT_IN[kind](n, unitKey(unit)) : n;
}
// metric -> display unit
const UNIT_OUT = {
  temp: { "°F": (v) => v * 9 / 5 + 32 },
  speed: { mph: (v) => v / 1.609344, "m/s": (v) => v / 3.6, kn: (v) => v / 1.852 },
  press: { inHg: (v) => v / 33.8639, mmHg: (v) => v / 1.333224 },
  rain: { in: (v) => v / 25.4 },
  dist: { mi: (v) => v / 1.609344 },
  height: { ft: (v) => v / 0.3048 },
};
// decimals per display unit: [plain value, rain rate / small difference]
const UNIT_DEC = { "°C": 0, "°F": 0, "km/h": 0, mph: 0, "m/s": 1, kn: 0, hPa: 0, mbar: 0, inHg: 2, mmHg: 0, mm: 1, in: 2, km: 0, mi: 0, m: 1, ft: 1 };
// weather entity attributes and forecast fields with the unit attribute they follow
const WX_FIELDS = { temperature: ["temp", "temperature_unit"], templow: ["temp", "temperature_unit"], apparent_temperature: ["temp", "temperature_unit"], dew_point: ["temp", "temperature_unit"],
  wind_speed: ["speed", "wind_speed_unit"], wind_gust_speed: ["speed", "wind_speed_unit"], pressure: ["press", "pressure_unit"], precipitation: ["rain", "precipitation_unit"], visibility: ["dist", "visibility_unit"] };
// a copy of a weather entity's attributes or of a forecast entry in metric units (units = the entity's attributes)
function wxMetric(obj, units) {
  if (!obj || typeof obj !== "object") return obj;
  const out = Object.assign({}, obj);
  for (const k in WX_FIELDS) {
    if (out[k] === undefined || out[k] === null) continue;
    const [kind, ua] = WX_FIELDS[k];
    const u = units && units[ua];
    out[k] = u ? toMetric(kind, out[k], u) : num(out[k]);
  }
  return out;
}
// localized unit words in the translations, replaced when the user wants other units
const UNIT_WORDS = {
  rain: "mm|มม\\.|ມມ\\.|មម|မမ|毫米|मिमी|মিমি|मिमि|මි\\.මී\\.|மி\\.மீ\\.",
  height: "m|ม\\.|ມ|ម|မီ|米|公尺|मी|মি|मि|මී|மீ",
  dist: "km|กม\\.|គម|ກມ\\.|ကီလိုမီတာ|公里|किमी|কিমি|කි\\.මී\\.|கிமீ",
};
const toMs = (kmh) => (Number.isFinite(kmh) ? kmh / 3.6 : null);
// dew point (Magnus formula, same constants as rhFromDew), °C from °C and %
function dewPoint(ta, rh) {
  if (!Number.isFinite(ta) || !Number.isFinite(rh) || rh <= 0 || rh > 100) return null;
  const g = Math.log(rh / 100) + 17.625 * ta / (243.04 + ta);
  return 243.04 * g / (17.625 - g);
}
// option indoor: list of rooms {name, temperature, humidity}; entity ids only, names as plain text
function twcIndoorRooms(v) {
  if (v === null || v === undefined || v === false || (Array.isArray(v) && !v.length)) return null;
  if (!Array.isArray(v)) throw new Error("indoor: use a list of rooms, each with name, temperature and humidity");
  const eid = (x) => typeof x === "string" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(x.trim());
  return v.slice(0, 8).map((r, i) => {
    if (!r || typeof r !== "object" || Array.isArray(r)) throw new Error(`indoor[${i}]: use name, temperature and humidity`);
    if (!eid(r.temperature)) throw new Error(`indoor[${i}].temperature: set a temperature sensor`);
    if (!eid(r.humidity)) throw new Error(`indoor[${i}].humidity: set a humidity sensor`);
    const name = r.name === null || r.name === undefined || String(r.name).trim() === "" ? null : String(r.name).slice(0, 40);
    return { name, temperature: r.temperature.trim(), humidity: r.humidity.trim() };
  });
}
// mould risk of a room from the hours above the limit in the last 24 h (and 10 points above it)
// high: 6 h or more above limit + 10, or 18 h or more above the limit; moderate: 6 h or more above the limit
// or right now above limit + 10. Without history only the current value counts.
function moldLevel(hAbove, hHigh, rhNow, lim) {
  if (hAbove === null) return rhNow === null ? null : rhNow >= lim + 10 ? 1 : 0;
  if (hHigh >= 6 || hAbove >= 18) return 2;
  if (hAbove >= 6 || (rhNow !== null && rhNow >= lim + 10)) return 1;
  return 0;
}
const MOLD_BANDS = [["uv.low", "#4caf50"], ["uv.moderate", "#ffc107"], ["uv.high", "#f44336"]];
function rhFromDew(ta, td) { return Number.isFinite(ta) && Number.isFinite(td) ? clamp(100 * Math.exp(17.625 * td / (243.04 + td) - 17.625 * ta / (243.04 + ta)), 1, 100) : null; }

// Heat stress bands adapted to the local climate: what is "extreme caution" in Europe is a normal day in the tropics.
// zone: "tropical" (|lat| < 23.5), "subtropical" (< 35), "temperate"; overridable with climate: in the card config
const HEAT_BANDS = {
  tropical:    [[32, "comfortable", "#4caf50"], [38, "normal", "#8bc34a"], [42, "hot", "#ffa000"], [48, "danger", "#f4511e"], [Infinity, "extreme_danger", "#d50000"]],
  subtropical: [[29, "comfortable", "#4caf50"], [34, "normal", "#8bc34a"], [40, "hot", "#ffa000"], [50, "danger", "#f4511e"], [Infinity, "extreme_danger", "#d50000"]],
  temperate:   [[27, "comfortable", "#4caf50"], [32, "caution", "#c0ca33"], [41, "extreme_caution", "#ffa000"], [54, "danger", "#f4511e"], [Infinity, "extreme_danger", "#d50000"]],
};
function climateZone(lat) {
  const a = Math.abs(num(lat) ?? 0);
  return a < 23.5 ? "tropical" : a < 35 ? "subtropical" : "temperate";
}
function heatLevel(hi, zone = "temperate") {
  if (hi === null) return { t: "–", c: "#888", hot: false };
  const bands = HEAT_BANDS[zone] || HEAT_BANDS.temperate;
  const i = bands.findIndex((b) => hi < b[0]);
  return { t: T("heat." + bands[i][1]), c: bands[i][2], hot: i >= 2 };
}
function dewLevel(dp) {
  if (dp === null) return "–";
  if (dp < 16) return T("dew.dry");
  if (dp < 19) return T("dew.comfortable");
  if (dp < 21) return T("dew.slightly_humid");
  if (dp < 24) return T("dew.humid");
  return T("dew.oppressive");
}
function uvLevel(uv) {
  if (uv === null) return { t: "–", c: "#888" };
  if (uv < 3) return { t: T("uv.low"), c: "#4caf50" };
  if (uv < 6) return { t: T("uv.moderate"), c: "#fdd835" };
  if (uv < 8) return { t: T("uv.high"), c: "#fb8c00" };
  if (uv < 11) return { t: T("uv.very_high"), c: "#e53935" };
  return { t: T("uv.extreme"), c: "#8e24aa" };
}

// Weather icon pack (animated SVG), rendered as data: URIs so ids and SMIL animations stay isolated
const WX_ICONS = {
  "clear-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Clear Night\"><defs><radialGradient id=\"wx-night-halo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#60a5fa\" stop-opacity=\"0.35\"/><stop offset=\"65%\" stop-color=\"#3b82f6\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-moon-grad\" x1=\"15%\" y1=\"10%\" x2=\"85%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"55%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient></defs><circle cx=\"32\" cy=\"32\" r=\"27\" fill=\"url(#wx-night-halo)\"/><g fill=\"#e0f2fe\"><path d=\"M47 13 L48.3 16.7 L52 18 L48.3 19.3 L47 23 L45.7 19.3 L42 18 L45.7 16.7 Z\"><animate attributeName=\"opacity\" values=\"0.3;1;0.3\" dur=\"2.8s\" repeatCount=\"indefinite\"/></path><path d=\"M51 31 L51.9 33.6 L54.5 34.5 L51.9 35.4 L51 38 L50.1 35.4 L47.5 34.5 L50.1 33.6 Z\"><animate attributeName=\"opacity\" values=\"1;0.25;1\" dur=\"3.4s\" repeatCount=\"indefinite\"/></path><circle cx=\"16\" cy=\"18\" r=\"1.3\"><animate attributeName=\"opacity\" values=\"0.2;0.95;0.2\" dur=\"2.2s\" repeatCount=\"indefinite\"/></circle></g><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-3 32 32;3 32 32;-3 32 32\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M35.5 14.5 A17 17 0 1 0 49.5 39.5 A13.5 13.5 0 1 1 35.5 14.5 Z\" fill=\"url(#wx-moon-grad)\" stroke=\"#fef9c3\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/></g></svg>",
  "cloudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Cloudy\"><defs><linearGradient id=\"wx-cld-back\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#64748b\"/></linearGradient><linearGradient id=\"wx-cld-front\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#f8fafc\"/><stop offset=\"60%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#94a3b8\"/></linearGradient></defs><g opacity=\"0.85\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1.5 0;-1.5 0;1.5 0\" dur=\"6.5s\" repeatCount=\"indefinite\"/><path d=\"M26 36 H50 A7.5 7.5 0 0 0 49 21.2 A10 10 0 0 0 30 19 A8 8 0 0 0 26 36 Z\" fill=\"url(#wx-cld-back)\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1.8 0;1.8 0;-1.8 0\" dur=\"5.2s\" repeatCount=\"indefinite\"/><path d=\"M16 48 H46 A10 10 0 0 0 44.5 28.2 A13.5 13.5 0 0 0 19 25.5 A11 11 0 0 0 16 48 Z\" fill=\"url(#wx-cld-front)\" stroke=\"#e2e8f0\" stroke-width=\"0.8\"/><path d=\"M21 30 A9.5 9.5 0 0 1 36.5 26\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.85\"/></g></svg>",
  "exceptional": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Severe Weather Alert\"><defs><radialGradient id=\"wx-exc-halo\" cx=\"50%\" cy=\"52%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#ef4444\" stop-opacity=\"0.45\"/><stop offset=\"100%\" stop-color=\"#ef4444\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-exc-tri\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#facc15\"/><stop offset=\"50%\" stop-color=\"#f97316\"/><stop offset=\"100%\" stop-color=\"#dc2626\"/></linearGradient></defs><circle cx=\"32\" cy=\"34\" r=\"26\" fill=\"url(#wx-exc-halo)\"><animate attributeName=\"opacity\" values=\"0.4;1;0.4\" dur=\"1.4s\" repeatCount=\"indefinite\"/></circle><path d=\"M32 11 L54 49 A2.5 2.5 0 0 1 51.8 52.8 H12.2 A2.5 2.5 0 0 1 10 49 Z\" fill=\"none\" stroke=\"url(#wx-exc-tri)\" stroke-width=\"3.4\" stroke-linejoin=\"round\"/><rect x=\"30.2\" y=\"24\" width=\"3.6\" height=\"14\" rx=\"1.8\" fill=\"#fef08a\"/><circle cx=\"32\" cy=\"44\" r=\"2.2\" fill=\"#fef08a\"/></svg>",
  "fog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Fog and Tropical Haze\"><defs><linearGradient id=\"wx-fog-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#e2e8f0\"/><stop offset=\"100%\" stop-color=\"#94a3b8\"/></linearGradient><linearGradient id=\"wx-fog-bar\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.15\"/><stop offset=\"50%\" stop-color=\"#bae6fd\" stop-opacity=\"0.95\"/><stop offset=\"100%\" stop-color=\"#38bdf8\" stop-opacity=\"0.15\"/></linearGradient></defs><path d=\"M17 34 H47 A9 9 0 0 0 45.5 16.2 A12 12 0 0 0 22 14 A10 10 0 0 0 17 34 Z\" fill=\"url(#wx-fog-cld)\" opacity=\"0.9\"/><g stroke=\"url(#wx-fog-bar)\" stroke-width=\"3.2\" stroke-linecap=\"round\"><line x1=\"12\" y1=\"40\" x2=\"52\" y2=\"40\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-2.5 0;2.5 0;-2.5 0\" dur=\"4.2s\" repeatCount=\"indefinite\"/></line><line x1=\"16\" y1=\"46.5\" x2=\"48\" y2=\"46.5\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2.5 0;-2.5 0;2.5 0\" dur=\"3.6s\" repeatCount=\"indefinite\"/></line><line x1=\"10\" y1=\"53\" x2=\"54\" y2=\"53\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-2 0;2 0;-2 0\" dur=\"4.8s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "hail": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Hail\"><defs><linearGradient id=\"wx-hail-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#64748b\"/><stop offset=\"60%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#0f172a\"/></linearGradient></defs><path d=\"M16 36 H47 A9.5 9.5 0 0 0 45.5 17.2 A13 13 0 0 0 21 14.5 A10.5 10.5 0 0 0 16 36 Z\" fill=\"url(#wx-hail-cld)\" stroke=\"#94a3b8\" stroke-width=\"0.8\"/><g fill=\"#bae6fd\" stroke=\"#ffffff\" stroke-width=\"0.6\"><polygon points=\"22,40 24.5,43 22,46 19.5,43\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-2 11\" dur=\"0.6s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.6s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"32,40 34.5,43 32,46 29.5,43\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-2 11\" dur=\"0.6s\" begin=\"0.2s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.6s\" begin=\"0.2s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"42,40 44.5,43 42,46 39.5,43\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-2 11\" dur=\"0.6s\" begin=\"0.4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.6s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></polygon></g></svg>",
  "lightning-rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Thunderstorm with Rain\"><defs><linearGradient id=\"wx-lr-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#475569\"/><stop offset=\"55%\" stop-color=\"#1e1b4b\"/><stop offset=\"100%\" stop-color=\"#090514\"/></linearGradient><linearGradient id=\"wx-lr-bolt\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"50%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#f97316\"/></linearGradient></defs><path d=\"M15 35 H48 A9.5 9.5 0 0 0 46.5 16.2 A13 13 0 0 0 21 13.5 A10.5 10.5 0 0 0 15 35 Z\" fill=\"url(#wx-lr-cld)\" stroke=\"#6366f1\" stroke-width=\"0.7\"/><g stroke=\"#38bdf8\" stroke-width=\"2.2\" stroke-linecap=\"round\"><line x1=\"21\" y1=\"39\" x2=\"18\" y2=\"48\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 9\" dur=\"0.65s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.65s\" repeatCount=\"indefinite\"/></line><line x1=\"43\" y1=\"39\" x2=\"40\" y2=\"48\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 9\" dur=\"0.65s\" begin=\"0.32s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.65s\" begin=\"0.32s\" repeatCount=\"indefinite\"/></line></g><g><animate attributeName=\"opacity\" values=\"1;0.15;1;0.2;1\" dur=\"1.9s\" repeatCount=\"indefinite\"/><polygon points=\"34,26 25,40 31.5,40 28,55 40,37.5 33,37.5\" fill=\"url(#wx-lr-bolt)\" stroke=\"#fef08a\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/></g></svg>",
  "lightning": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Lightning\"><defs><linearGradient id=\"wx-lgt-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#475569\"/><stop offset=\"50%\" stop-color=\"#1e1b4b\"/><stop offset=\"100%\" stop-color=\"#090514\"/></linearGradient><linearGradient id=\"wx-lgt-bolt\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"50%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#f97316\"/></linearGradient></defs><path d=\"M15 36 H48 A9.5 9.5 0 0 0 46.5 17.2 A13 13 0 0 0 21 14.5 A10.5 10.5 0 0 0 15 36 Z\" fill=\"url(#wx-lgt-cld)\" stroke=\"#6366f1\" stroke-width=\"0.7\"/><g><animate attributeName=\"opacity\" values=\"1;0.2;1;0.15;0.95;1\" dur=\"2.1s\" repeatCount=\"indefinite\"/><polygon points=\"34,26 24,41 31,41 27,56 41,38 33,38\" fill=\"url(#wx-lgt-bolt)\" stroke=\"#fef08a\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/></g></svg>",
  "partlycloudy-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Partly Cloudy Night\"><defs><linearGradient id=\"wx-pn-moon\" x1=\"15%\" y1=\"10%\" x2=\"85%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"55%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient><linearGradient id=\"wx-pn-cloud\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#f1f5f9\"/><stop offset=\"65%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#64748b\"/></linearGradient></defs><g fill=\"#e0f2fe\"><path d=\"M45 9 L46 11.8 L48.8 12.8 L46 13.8 L45 16.6 L44 13.8 L41.2 12.8 L44 11.8 Z\"><animate attributeName=\"opacity\" values=\"0.3;1;0.3\" dur=\"2.8s\" repeatCount=\"indefinite\"/></path><circle cx=\"52\" cy=\"22\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"1;0.25;1\" dur=\"3.4s\" repeatCount=\"indefinite\"/></circle></g><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-3 23 23;3 23 23;-3 23 23\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M25 8 A14 14 0 1 0 37 29 A11 11 0 1 1 25 8 Z\" fill=\"url(#wx-pn-moon)\" stroke=\"#fef9c3\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1.5 0;1.5 0;-1.5 0\" dur=\"5s\" repeatCount=\"indefinite\"/><path d=\"M20 49 H47 A9.5 9.5 0 0 0 45.5 30.2 A13 13 0 0 0 21 27.5 A10.5 10.5 0 0 0 20 49 Z\" fill=\"url(#wx-pn-cloud)\" stroke=\"#94a3b8\" stroke-width=\"0.8\"/><path d=\"M23 32 A9 9 0 0 1 38 28\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.7\"/></g></svg>",
  "partlycloudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Partly Cloudy\"><defs><linearGradient id=\"wx-pc-sun\" x1=\"20%\" y1=\"15%\" x2=\"85%\" y2=\"85%\"><stop offset=\"0%\" stop-color=\"#fef08a\"/><stop offset=\"50%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#ea580c\"/></linearGradient><linearGradient id=\"wx-pc-cloud\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#ffffff\"/><stop offset=\"65%\" stop-color=\"#e2e8f0\"/><stop offset=\"100%\" stop-color=\"#94a3b8\"/></linearGradient></defs><g><g stroke=\"#facc15\" stroke-width=\"2.2\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"0 23 23\" to=\"360 23 23\" dur=\"26s\" repeatCount=\"indefinite\"/><line x1=\"23\" y1=\"6\" x2=\"23\" y2=\"10\"/><line x1=\"23\" y1=\"36\" x2=\"23\" y2=\"40\"/><line x1=\"6\" y1=\"23\" x2=\"10\" y2=\"23\"/><line x1=\"36\" y1=\"23\" x2=\"40\" y2=\"23\"/><line x1=\"11\" y1=\"11\" x2=\"13.8\" y2=\"13.8\"/><line x1=\"32.2\" y1=\"32.2\" x2=\"35\" y2=\"35\"/><line x1=\"35\" y1=\"11\" x2=\"32.2\" y2=\"13.8\"/><line x1=\"13.8\" y1=\"32.2\" x2=\"11\" y2=\"35\"/></g><circle cx=\"23\" cy=\"23\" r=\"9.5\" fill=\"url(#wx-pc-sun)\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1.5 0;1.5 0;-1.5 0\" dur=\"5s\" repeatCount=\"indefinite\"/><path d=\"M20 49 H47 A9.5 9.5 0 0 0 45.5 30.2 A13 13 0 0 0 21 27.5 A10.5 10.5 0 0 0 20 49 Z\" fill=\"url(#wx-pc-cloud)\" stroke=\"#cbd5e1\" stroke-width=\"0.8\"/><path d=\"M23 32 A9 9 0 0 1 38 28\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.8\"/></g></svg>",
  "pouring": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Pouring Rain\"><defs><linearGradient id=\"wx-pour-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#64748b\"/><stop offset=\"50%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#0f172a\"/></linearGradient><linearGradient id=\"wx-pour-drop\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#7dd3fc\"/><stop offset=\"100%\" stop-color=\"#0369a1\"/></linearGradient></defs><path d=\"M15 35 H48 A9.5 9.5 0 0 0 46.5 16.2 A13 13 0 0 0 21 13.5 A10.5 10.5 0 0 0 15 35 Z\" fill=\"url(#wx-pour-cld)\" stroke=\"#475569\" stroke-width=\"0.8\"/><g stroke=\"url(#wx-pour-drop)\" stroke-width=\"2.4\" stroke-linecap=\"round\"><line x1=\"20\" y1=\"39\" x2=\"15\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 -3;-4 11\" dur=\"0.55s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.55s\" repeatCount=\"indefinite\"/></line><line x1=\"28\" y1=\"39\" x2=\"23\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 -3;-4 11\" dur=\"0.55s\" begin=\"0.14s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.55s\" begin=\"0.14s\" repeatCount=\"indefinite\"/></line><line x1=\"36\" y1=\"39\" x2=\"31\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 -3;-4 11\" dur=\"0.55s\" begin=\"0.28s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.55s\" begin=\"0.28s\" repeatCount=\"indefinite\"/></line><line x1=\"44\" y1=\"39\" x2=\"39\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 -3;-4 11\" dur=\"0.55s\" begin=\"0.42s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.55s\" begin=\"0.42s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Rainy\"><defs><linearGradient id=\"wx-rain-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#94a3b8\"/><stop offset=\"55%\" stop-color=\"#475569\"/><stop offset=\"100%\" stop-color=\"#1e293b\"/></linearGradient><linearGradient id=\"wx-rain-drop\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#bae6fd\"/><stop offset=\"100%\" stop-color=\"#0284c7\"/></linearGradient></defs><path d=\"M16 37 H47 A9.5 9.5 0 0 0 45.5 18.2 A13 13 0 0 0 21 15.5 A10.5 10.5 0 0 0 16 37 Z\" fill=\"url(#wx-rain-cld)\" stroke=\"#64748b\" stroke-width=\"0.7\"/><g stroke=\"url(#wx-rain-drop)\" stroke-width=\"2.6\" stroke-linecap=\"round\"><line x1=\"23\" y1=\"41\" x2=\"20\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.85s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.85s\" repeatCount=\"indefinite\"/></line><line x1=\"32\" y1=\"41\" x2=\"29\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.85s\" begin=\"0.28s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.85s\" begin=\"0.28s\" repeatCount=\"indefinite\"/></line><line x1=\"41\" y1=\"41\" x2=\"38\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.85s\" begin=\"0.56s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.85s\" begin=\"0.56s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "snowy-rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Snowy and Rainy\"><defs><linearGradient id=\"wx-sr-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#cbd5e1\"/><stop offset=\"55%\" stop-color=\"#64748b\"/><stop offset=\"100%\" stop-color=\"#334155\"/></linearGradient></defs><path d=\"M16 37 H47 A9.5 9.5 0 0 0 45.5 18.2 A13 13 0 0 0 21 15.5 A10.5 10.5 0 0 0 16 37 Z\" fill=\"url(#wx-sr-cld)\" stroke=\"#94a3b8\" stroke-width=\"0.7\"/><line x1=\"23\" y1=\"41\" x2=\"20\" y2=\"49\" stroke=\"#38bdf8\" stroke-width=\"2.4\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.8s\" repeatCount=\"indefinite\"/></line><circle cx=\"32\" cy=\"43\" r=\"2.3\" fill=\"#e0f2fe\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 0;-1.5 11\" dur=\"1.7s\" begin=\"0.3s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"1.7s\" begin=\"0.3s\" repeatCount=\"indefinite\"/></circle><line x1=\"41\" y1=\"41\" x2=\"38\" y2=\"49\" stroke=\"#38bdf8\" stroke-width=\"2.4\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;-3 10\" dur=\"0.8s\" begin=\"0.4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.8s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></line></svg>",
  "snowy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Snowy\"><defs><linearGradient id=\"wx-snw-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#f1f5f9\"/><stop offset=\"60%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#94a3b8\"/></linearGradient></defs><path d=\"M16 37 H47 A9.5 9.5 0 0 0 45.5 18.2 A13 13 0 0 0 21 15.5 A10.5 10.5 0 0 0 16 37 Z\" fill=\"url(#wx-snw-cld)\" stroke=\"#e2e8f0\" stroke-width=\"0.8\"/><g fill=\"#e0f2fe\"><circle cx=\"22\" cy=\"43\" r=\"2.3\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1 0;1.5 11\" dur=\"1.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"1.8s\" repeatCount=\"indefinite\"/></circle><circle cx=\"32\" cy=\"42\" r=\"2.5\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"1 0;-1.5 12\" dur=\"2.1s\" begin=\"0.5s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"2.1s\" begin=\"0.5s\" repeatCount=\"indefinite\"/></circle><circle cx=\"42\" cy=\"43\" r=\"2.3\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-1 0;1.5 11\" dur=\"1.9s\" begin=\"1s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"1.9s\" begin=\"1s\" repeatCount=\"indefinite\"/></circle></g></svg>",
  "sunny": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Sunny\"><defs><radialGradient id=\"wx-sun-halo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fde047\" stop-opacity=\"0.55\"/><stop offset=\"60%\" stop-color=\"#f59e0b\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#f59e0b\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-sun-core\" x1=\"20%\" y1=\"15%\" x2=\"80%\" y2=\"85%\"><stop offset=\"0%\" stop-color=\"#fef08a\"/><stop offset=\"45%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#ea580c\"/></linearGradient></defs><circle cx=\"32\" cy=\"32\" r=\"28\" fill=\"url(#wx-sun-halo)\"><animate attributeName=\"r\" values=\"25;29;25\" dur=\"4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.75;1;0.75\" dur=\"4s\" repeatCount=\"indefinite\"/></circle><g stroke=\"#facc15\" stroke-width=\"2.8\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"0 32 32\" to=\"360 32 32\" dur=\"28s\" repeatCount=\"indefinite\"/><line x1=\"32\" y1=\"6\" x2=\"32\" y2=\"12\"/><line x1=\"32\" y1=\"52\" x2=\"32\" y2=\"58\"/><line x1=\"6\" y1=\"32\" x2=\"12\" y2=\"32\"/><line x1=\"52\" y1=\"32\" x2=\"58\" y2=\"32\"/><line x1=\"13.6\" y1=\"13.6\" x2=\"17.9\" y2=\"17.9\"/><line x1=\"46.1\" y1=\"46.1\" x2=\"50.4\" y2=\"50.4\"/><line x1=\"50.4\" y1=\"13.6\" x2=\"46.1\" y2=\"17.9\"/><line x1=\"17.9\" y1=\"46.1\" x2=\"13.6\" y2=\"50.4\"/></g><circle cx=\"32\" cy=\"32\" r=\"13.5\" fill=\"url(#wx-sun-core)\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><ellipse cx=\"28\" cy=\"27\" rx=\"5\" ry=\"3\" transform=\"rotate(-25 28 27)\" fill=\"#ffffff\" opacity=\"0.45\"/></svg>",
  "tropical-cyclone": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Tropical Cyclone\"><defs><radialGradient id=\"wx-cyc-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.45\"/><stop offset=\"70%\" stop-color=\"#6366f1\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-cyc-arm\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#e0f2fe\"/><stop offset=\"50%\" stop-color=\"#38bdf8\"/><stop offset=\"100%\" stop-color=\"#6366f1\"/></linearGradient></defs><circle cx=\"32\" cy=\"32\" r=\"27\" fill=\"url(#wx-cyc-glow)\"/><g fill=\"none\" stroke=\"url(#wx-cyc-arm)\" stroke-width=\"3.6\" stroke-linecap=\"round\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"360 32 32\" to=\"0 32 32\" dur=\"4.5s\" repeatCount=\"indefinite\"/><path d=\"M32 24 C43 24 51 31 49 42 C47 50 38 54 29 53\"/><path d=\"M32 40 C21 40 13 33 15 22 C17 14 26 10 35 11\"/><path d=\"M24 32 C24 21 31 13 42 15\"/><path d=\"M40 32 C40 43 33 51 22 49\"/></g><circle cx=\"32\" cy=\"32\" r=\"5\" fill=\"#0f172a\" stroke=\"#7dd3fc\" stroke-width=\"2\"/></svg>",
  "tropical-heat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Tropical Heat and High UV\"><defs><radialGradient id=\"wx-heat-halo\" cx=\"50%\" cy=\"42%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fb923c\" stop-opacity=\"0.6\"/><stop offset=\"65%\" stop-color=\"#ef4444\" stop-opacity=\"0.2\"/><stop offset=\"100%\" stop-color=\"#ef4444\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wx-heat-core\" x1=\"20%\" y1=\"10%\" x2=\"80%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef08a\"/><stop offset=\"45%\" stop-color=\"#f97316\"/><stop offset=\"100%\" stop-color=\"#dc2626\"/></linearGradient></defs><circle cx=\"32\" cy=\"27\" r=\"24\" fill=\"url(#wx-heat-halo)\"><animate attributeName=\"r\" values=\"21;25;21\" dur=\"2.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"32\" cy=\"27\" r=\"12.5\" fill=\"url(#wx-heat-core)\" stroke=\"#fef08a\" stroke-width=\"0.9\"/><g fill=\"none\" stroke=\"#fb923c\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M16 47 Q21 43 26 47 T36 47 T46 47\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 2;0 -2;0 2\" dur=\"2s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.45;1;0.45\" dur=\"2s\" repeatCount=\"indefinite\"/></path><path d=\"M14 54 Q19 50 24 54 T34 54 T44 54 T50 54\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -2;0 2;0 -2\" dur=\"2.3s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;0.4;1\" dur=\"2.3s\" repeatCount=\"indefinite\"/></path></g></svg>",
  "tropical-monsoon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Tropical Monsoon Downpour\"><defs><linearGradient id=\"wx-mon-cld\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#38bdf8\"/><stop offset=\"35%\" stop-color=\"#1e3a8a\"/><stop offset=\"100%\" stop-color=\"#090514\"/></linearGradient><linearGradient id=\"wx-mon-rain\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#e0f2fe\"/><stop offset=\"50%\" stop-color=\"#38bdf8\"/><stop offset=\"100%\" stop-color=\"#0284c7\"/></linearGradient></defs><path d=\"M14 32 H49 A9 9 0 0 0 47.5 14.2 A13 13 0 0 0 21 11.5 A10 10 0 0 0 14 32 Z\" fill=\"url(#wx-mon-cld)\" stroke=\"#38bdf8\" stroke-width=\"0.8\"/><g stroke=\"url(#wx-mon-rain)\" stroke-width=\"2.3\" stroke-linecap=\"round\"><line x1=\"20\" y1=\"35\" x2=\"13\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2 -4;-5 10\" dur=\"0.45s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.45s\" repeatCount=\"indefinite\"/></line><line x1=\"28\" y1=\"35\" x2=\"21\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2 -4;-5 10\" dur=\"0.45s\" begin=\"0.11s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.45s\" begin=\"0.11s\" repeatCount=\"indefinite\"/></line><line x1=\"36\" y1=\"35\" x2=\"29\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2 -4;-5 10\" dur=\"0.45s\" begin=\"0.22s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.45s\" begin=\"0.22s\" repeatCount=\"indefinite\"/></line><line x1=\"44\" y1=\"35\" x2=\"37\" y2=\"49\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"2 -4;-5 10\" dur=\"0.45s\" begin=\"0.33s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;1;0\" dur=\"0.45s\" begin=\"0.33s\" repeatCount=\"indefinite\"/></line></g><ellipse cx=\"26\" cy=\"56\" rx=\"8\" ry=\"2.2\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.3\"><animate attributeName=\"rx\" values=\"3;12\" dur=\"0.9s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.9;0\" dur=\"0.9s\" repeatCount=\"indefinite\"/></ellipse><ellipse cx=\"38\" cy=\"56\" rx=\"8\" ry=\"2.2\" fill=\"none\" stroke=\"#7dd3fc\" stroke-width=\"1.3\"><animate attributeName=\"rx\" values=\"3;12\" dur=\"0.9s\" begin=\"0.45s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.9;0\" dur=\"0.9s\" begin=\"0.45s\" repeatCount=\"indefinite\"/></ellipse></svg>",
  "windy-variant": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Windy and Cloudy\"><defs><linearGradient id=\"wx-wv-cld\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#f8fafc\"/><stop offset=\"65%\" stop-color=\"#cbd5e1\"/><stop offset=\"100%\" stop-color=\"#64748b\"/></linearGradient><linearGradient id=\"wx-wv-line\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.25\"/><stop offset=\"100%\" stop-color=\"#7dd3fc\"/></linearGradient></defs><path d=\"M16 33 H45 A8.5 8.5 0 0 0 43.5 16.2 A11.5 11.5 0 0 0 21 14 A9.5 9.5 0 0 0 16 33 Z\" fill=\"url(#wx-wv-cld)\" opacity=\"0.92\"/><g fill=\"none\" stroke=\"url(#wx-wv-line)\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M10 40 H48 A5 5 0 1 1 44 48\" stroke-dasharray=\"38 14\"><animate attributeName=\"stroke-dashoffset\" from=\"52\" to=\"0\" dur=\"1.4s\" repeatCount=\"indefinite\"/></path><path d=\"M14 49 H34 A4 4 0 1 1 30.5 55.5\" stroke-dasharray=\"26 12\"><animate attributeName=\"stroke-dashoffset\" from=\"38\" to=\"0\" dur=\"1.7s\" repeatCount=\"indefinite\"/></path></g></svg>",
  "windy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" role=\"img\" aria-label=\"Windy\"><defs><linearGradient id=\"wx-wind-g1\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.25\"/><stop offset=\"60%\" stop-color=\"#7dd3fc\"/><stop offset=\"100%\" stop-color=\"#e0f2fe\"/></linearGradient><linearGradient id=\"wx-wind-g2\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#818cf8\" stop-opacity=\"0.3\"/><stop offset=\"100%\" stop-color=\"#38bdf8\"/></linearGradient></defs><g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 24 H43 A5.5 5.5 0 1 0 38.5 15.2\" stroke=\"url(#wx-wind-g1)\" stroke-width=\"3.2\" stroke-dasharray=\"36 14\"><animate attributeName=\"stroke-dashoffset\" from=\"50\" to=\"0\" dur=\"1.6s\" repeatCount=\"indefinite\"/></path><path d=\"M8 33 H50 A6 6 0 1 1 45 42.5\" stroke=\"url(#wx-wind-g2)\" stroke-width=\"3.4\" stroke-dasharray=\"42 16\"><animate attributeName=\"stroke-dashoffset\" from=\"58\" to=\"0\" dur=\"1.3s\" repeatCount=\"indefinite\"/></path><path d=\"M14 43 H33 A4.5 4.5 0 1 1 29.2 50.2\" stroke=\"url(#wx-wind-g1)\" stroke-width=\"2.8\" stroke-dasharray=\"28 12\"><animate attributeName=\"stroke-dashoffset\" from=\"40\" to=\"0\" dur=\"1.9s\" repeatCount=\"indefinite\"/></path></g></svg>"
};
const WX_URL = {};
function iconUrl(name) {
  const k = WX_ICONS[name] ? name : "partlycloudy";
  if (!WX_URL[k]) WX_URL[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(WX_ICONS[k]);
  return WX_URL[k];
}

// Tropical icon resolver: monsoon / heat / cyclone override the standard condition
function resolveWeatherIcon(condition, metrics = {}) {
  const { precipitationRate = 0, uvIndex = 0, apparentTemp = 0, windSpeed = 0, tropicalMode = true, heatFrom = 42 } = metrics;
  if (tropicalMode) {
    if (windSpeed >= 63 || condition === "exceptional") return "tropical-cyclone";
    if ((condition === "pouring" || condition === "rainy") && precipitationRate >= 12) return "tropical-monsoon";
    if (condition === "sunny" && (uvIndex >= 9 || apparentTemp >= heatFrom)) return "tropical-heat"; // clear sky only: under clouds the heat stays in "feels like" and the sky stays as observed
  }
  return WX_ICONS[condition] ? condition : "partlycloudy";
}

// At night the sun of a scene or icon is replaced by the moon (or left out under full cloud)
const NIGHT_ICON = { sunny: "clear-night", partlycloudy: "partlycloudy-night", "tropical-heat": "clear-night" };
const NIGHT_BG = { sunny: "clear-night", partlycloudy: "partlycloudy-night", cloudy: "cloudy-night", "tropical-heat": "clear-night" };
// night variants added in 1.5.2: a custom asset pack may not have them, so the day image stays as fallback
const NIGHT_FALLBACK = { "partlycloudy-night": "partlycloudy", "cloudy-night": "cloudy" };
function nightIcon(key, night) { return night && NIGHT_ICON[key] ? NIGHT_ICON[key] : key; }
// Intl formatters are expensive to create (a render formats well over a thousand time stamps): one per locale and options
const DTF = new Map();
function dtf(locale, opts) {
  const k = locale + "|" + JSON.stringify(opts);
  let f = DTF.get(k);
  if (!f) { f = new Intl.DateTimeFormat(locale, opts); DTF.set(k, f); }
  return f;
}

// last forecast per Home Assistant connection, weather entity and type: shown at once when the card is opened
// again, until the new subscription delivers; only from the same local day (the daily list starts with today) and never
// older than FC_KEEP
const FC_CACHE = new WeakMap();
const FC_KEEP = 2 * 3600000;
function fcGet(conn, id, type, day) {
  const m = FC_CACHE.get(conn), e = m && m.get(type + "|" + id);
  return e && e.day === day && Date.now() - e.at < FC_KEEP ? e.f : null;
}
function fcSet(conn, id, type, day, f) {
  let m = FC_CACHE.get(conn);
  if (!m) FC_CACHE.set(conn, (m = new Map()));
  if (f) m.set(type + "|" + id, { at: Date.now(), day, f }); else m.delete(type + "|" + id);
}

function nightBg(key, night) { return night && NIGHT_BG[key] ? NIGHT_BG[key] : key; }

// Hero backgrounds (animated SVG scenes), one per resolved weather key
const WX_BG = {
  "clear-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Clear Night Hero Background\"><defs><linearGradient id=\"bg-ng-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#050816\"/><stop offset=\"55%\" stop-color=\"#0f172a\"/><stop offset=\"100%\" stop-color=\"#1e1b4b\"/></linearGradient><radialGradient id=\"bg-ng-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#93c5fd\" stop-opacity=\"0.38\"/><stop offset=\"55%\" stop-color=\"#3b82f6\" stop-opacity=\"0.12\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-ng-moon\" x1=\"15%\" y1=\"10%\" x2=\"85%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"60%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-ng-sky)\"/><g fill=\"#e0f2fe\"><circle cx=\"310\" cy=\"36\" r=\"1.4\"><animate attributeName=\"opacity\" values=\"0.2;1;0.2\" dur=\"2.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"385\" cy=\"82\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.9;0.2;0.9\" dur=\"3.3s\" repeatCount=\"indefinite\"/></circle><circle cx=\"430\" cy=\"28\" r=\"1.6\"><animate attributeName=\"opacity\" values=\"0.3;1;0.3\" dur=\"2.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"565\" cy=\"42\" r=\"1.5\"><animate attributeName=\"opacity\" values=\"1;0.25;1\" dur=\"3.7s\" repeatCount=\"indefinite\"/></circle><circle cx=\"625\" cy=\"95\" r=\"1.2\"><animate attributeName=\"opacity\" values=\"0.25;0.95;0.25\" dur=\"2.9s\" repeatCount=\"indefinite\"/></circle><circle cx=\"695\" cy=\"48\" r=\"1.4\"><animate attributeName=\"opacity\" values=\"0.85;0.2;0.85\" dur=\"3.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"745\" cy=\"115\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.2;0.9;0.2\" dur=\"2.4s\" repeatCount=\"indefinite\"/></circle></g><circle cx=\"495\" cy=\"68\" r=\"85\" fill=\"url(#bg-ng-glow)\"/><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-2 495 68;2 495 68;-2 495 68\" dur=\"7s\" repeatCount=\"indefinite\"/><path d=\"M 500 45 A 22 22 0 1 0 518 77 A 17.5 17.5 0 1 1 500 45 Z\" fill=\"url(#bg-ng-moon)\"/></g></svg>",
  "cloudy-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Cloudy Night Hero Background\"><defs><linearGradient id=\"bg-cn-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#070b16\"/><stop offset=\"55%\" stop-color=\"#111a2e\"/><stop offset=\"100%\" stop-color=\"#1e293b\"/></linearGradient><radialGradient id=\"bg-cn-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#bfdbfe\" stop-opacity=\"0.22\"/><stop offset=\"55%\" stop-color=\"#60a5fa\" stop-opacity=\"0.07\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-cn-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#020617\" stop-opacity=\"0.6\"/><stop offset=\"52%\" stop-color=\"#020617\" stop-opacity=\"0.12\"/><stop offset=\"100%\" stop-color=\"#020617\" stop-opacity=\"0.3\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-cn-sky)\"/><g fill=\"#e0f2fe\"><circle cx=\"330\" cy=\"30\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.15;0.7;0.15\" dur=\"3.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"610\" cy=\"26\" r=\"1.2\"><animate attributeName=\"opacity\" values=\"0.6;0.15;0.6\" dur=\"3.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"735\" cy=\"40\" r=\"1\"><animate attributeName=\"opacity\" values=\"0.2;0.65;0.2\" dur=\"2.7s\" repeatCount=\"indefinite\"/></circle></g><circle cx=\"470\" cy=\"56\" r=\"80\" fill=\"url(#bg-cn-glow)\"/><g fill=\"#94a3b8\" opacity=\"0.32\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 0;-20 0;20 0\" dur=\"19s\" repeatCount=\"indefinite\"/><path d=\"M 270 104 H 430 A 24 24 0 0 0 425 57 A 34 34 0 0 0 360 50 A 26 26 0 0 0 270 104 Z\"/><path d=\"M 490 112 H 670 A 26 26 0 0 0 665 61 A 38 38 0 0 0 590 53 A 28 28 0 0 0 490 112 Z\"/></g><g fill=\"#cbd5e1\" opacity=\"0.4\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-22 0;22 0;-22 0\" dur=\"15s\" repeatCount=\"indefinite\"/><path d=\"M 225 142 H 415 A 28 28 0 0 0 409 87 A 40 40 0 0 0 330 78 A 30 30 0 0 0 225 142 Z\"/><path d=\"M 380 156 H 560 A 26 26 0 0 0 555 105 A 36 36 0 0 0 485 97 A 28 28 0 0 0 380 156 Z\"/></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-cn-scrim)\"/></svg>",
  "cloudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Cloudy Hero Background\"><defs><linearGradient id=\"bg-cl-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#334155\"/><stop offset=\"52%\" stop-color=\"#475569\"/><stop offset=\"100%\" stop-color=\"#64748b\"/></linearGradient><radialGradient id=\"bg-cl-sun\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fde047\" stop-opacity=\"0.7\"/><stop offset=\"50%\" stop-color=\"#facc15\" stop-opacity=\"0.2\"/><stop offset=\"100%\" stop-color=\"#facc15\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-cl-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#0f172a\" stop-opacity=\"0.65\"/><stop offset=\"52%\" stop-color=\"#0f172a\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0.32\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-cl-sky)\"/><circle cx=\"465\" cy=\"58\" r=\"78\" fill=\"url(#bg-cl-sun)\"/><circle cx=\"465\" cy=\"58\" r=\"17\" fill=\"#fde047\" opacity=\"0.85\"/><g fill=\"#f1f5f9\" opacity=\"0.35\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 0;-20 0;20 0\" dur=\"19s\" repeatCount=\"indefinite\"/><path d=\"M 270 104 H 430 A 24 24 0 0 0 425 57 A 34 34 0 0 0 360 50 A 26 26 0 0 0 270 104 Z\"/><path d=\"M 490 112 H 670 A 26 26 0 0 0 665 61 A 38 38 0 0 0 590 53 A 28 28 0 0 0 490 112 Z\"/></g><g fill=\"#ffffff\" opacity=\"0.62\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-22 0;22 0;-22 0\" dur=\"15s\" repeatCount=\"indefinite\"/><path d=\"M 225 142 H 415 A 28 28 0 0 0 409 87 A 40 40 0 0 0 330 78 A 30 30 0 0 0 225 142 Z\"/><path d=\"M 380 156 H 560 A 26 26 0 0 0 555 105 A 36 36 0 0 0 485 97 A 28 28 0 0 0 380 156 Z\"/></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-cl-scrim)\"/></svg>",
  "exceptional": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Severe Weather Alert Hero Background\"><defs><linearGradient id=\"bg-ex-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1c0a0d\"/><stop offset=\"55%\" stop-color=\"#450a0a\"/><stop offset=\"100%\" stop-color=\"#7f1d1d\"/></linearGradient><radialGradient id=\"bg-ex-pulse\" cx=\"72%\" cy=\"48%\" r=\"48%\"><stop offset=\"0%\" stop-color=\"#f97316\" stop-opacity=\"0.45\"/><stop offset=\"55%\" stop-color=\"#ef4444\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#7f1d1d\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-ex-sky)\"/><circle cx=\"585\" cy=\"105\" r=\"145\" fill=\"url(#bg-ex-pulse)\"><animate attributeName=\"opacity\" values=\"0.35;1;0.35\" dur=\"1.8s\" repeatCount=\"indefinite\"/></circle><g fill=\"none\" stroke=\"#f97316\" stroke-width=\"1.6\" opacity=\"0.45\"><circle cx=\"585\" cy=\"105\" r=\"45\"><animate attributeName=\"r\" values=\"35;135\" dur=\"2.4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.7;0\" dur=\"2.4s\" repeatCount=\"indefinite\"/></circle><circle cx=\"585\" cy=\"105\" r=\"45\"><animate attributeName=\"r\" values=\"35;135\" dur=\"2.4s\" begin=\"1.2s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.7;0\" dur=\"2.4s\" begin=\"1.2s\" repeatCount=\"indefinite\"/></circle></g></svg>",
  "fog": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Fog Hero Background\"><defs><linearGradient id=\"bg-fg-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1e293b\"/><stop offset=\"55%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#475569\"/></linearGradient><linearGradient id=\"bg-fg-mist\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#cbd5e1\" stop-opacity=\"0\"/><stop offset=\"30%\" stop-color=\"#e2e8f0\" stop-opacity=\"0.35\"/><stop offset=\"70%\" stop-color=\"#bae6fd\" stop-opacity=\"0.4\"/><stop offset=\"100%\" stop-color=\"#cbd5e1\" stop-opacity=\"0\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-fg-sky)\"/><g fill=\"url(#bg-fg-mist)\"><rect x=\"-60\" y=\"38\" width=\"920\" height=\"24\" rx=\"12\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-30 0;30 0;-30 0\" dur=\"12s\" repeatCount=\"indefinite\"/></rect><rect x=\"-60\" y=\"84\" width=\"920\" height=\"30\" rx=\"15\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"35 0;-35 0;35 0\" dur=\"15s\" repeatCount=\"indefinite\"/></rect><rect x=\"-60\" y=\"136\" width=\"920\" height=\"28\" rx=\"14\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-25 0;25 0;-25 0\" dur=\"11s\" repeatCount=\"indefinite\"/></rect><rect x=\"-60\" y=\"178\" width=\"920\" height=\"26\" rx=\"13\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"28 0;-28 0;28 0\" dur=\"14s\" repeatCount=\"indefinite\"/></rect></g></svg>",
  "hail": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Hail Hero Background\"><defs><linearGradient id=\"bg-hl-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"55%\" stop-color=\"#1e293b\"/><stop offset=\"100%\" stop-color=\"#334155\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-hl-sky)\"/><g fill=\"#bae6fd\" stroke=\"#ffffff\" stroke-width=\"0.8\"><polygon points=\"320,18 325,24 320,30 315,24\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"415,28 420,34 415,40 410,34\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" begin=\"0.2s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"510,14 515,20 510,26 505,20\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"605,24 610,30 605,36 600,30\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" begin=\"0.1s\" repeatCount=\"indefinite\"/></polygon><polygon points=\"700,16 705,22 700,28 695,22\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-30 200\" dur=\"0.75s\" begin=\"0.5s\" repeatCount=\"indefinite\"/></polygon></g></svg>",
  "lightning-rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Thunderstorm Rain Hero Background\"><defs><linearGradient id=\"bg-lr-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#070913\"/><stop offset=\"55%\" stop-color=\"#171936\"/><stop offset=\"100%\" stop-color=\"#1e293b\"/></linearGradient><radialGradient id=\"bg-lr-flash\" cx=\"65%\" cy=\"35%\" r=\"45%\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.4\"/><stop offset=\"55%\" stop-color=\"#38bdf8\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-lr-sky)\"/><rect width=\"800\" height=\"220\" fill=\"url(#bg-lr-flash)\"><animate attributeName=\"opacity\" values=\"0;1;0.1;0.85;0;0\" keyTimes=\"0;0.05;0.11;0.17;0.26;1\" dur=\"3.1s\" repeatCount=\"indefinite\"/></rect><g stroke=\"#38bdf8\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\"0.75\"><line x1=\"310\" y1=\"15\" x2=\"290\" y2=\"62\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" repeatCount=\"indefinite\"/></line><line x1=\"395\" y1=\"30\" x2=\"375\" y2=\"77\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.2s\" repeatCount=\"indefinite\"/></line><line x1=\"480\" y1=\"10\" x2=\"460\" y2=\"57\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></line><line x1=\"565\" y1=\"25\" x2=\"545\" y2=\"72\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.6s\" repeatCount=\"indefinite\"/></line><line x1=\"650\" y1=\"18\" x2=\"630\" y2=\"65\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.3s\" repeatCount=\"indefinite\"/></line><line x1=\"735\" y1=\"32\" x2=\"715\" y2=\"79\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 -45;-36 185\" dur=\"0.8s\" begin=\"0.5s\" repeatCount=\"indefinite\"/></line></g><g><animate attributeName=\"opacity\" values=\"0;1;0.15;0.95;0;0\" keyTimes=\"0;0.05;0.11;0.17;0.26;1\" dur=\"3.1s\" repeatCount=\"indefinite\"/><polyline points=\"585,12 558,72 582,72 550,148\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"4.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"585,12 558,72 582,72 550,148\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "lightning": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Lightning Hero Background\"><defs><linearGradient id=\"bg-lg-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#090514\"/><stop offset=\"55%\" stop-color=\"#1e1b4b\"/><stop offset=\"100%\" stop-color=\"#311042\"/></linearGradient><radialGradient id=\"bg-lg-flash\" cx=\"68%\" cy=\"35%\" r=\"45%\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.45\"/><stop offset=\"50%\" stop-color=\"#818cf8\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#1e1b4b\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-lg-sky)\"/><rect width=\"800\" height=\"220\" fill=\"url(#bg-lg-flash)\"><animate attributeName=\"opacity\" values=\"0;0.95;0.1;0.8;0;0\" keyTimes=\"0;0.06;0.12;0.18;0.28;1\" dur=\"3.4s\" repeatCount=\"indefinite\"/></rect><g><animate attributeName=\"opacity\" values=\"0;1;0.15;0.9;0;0\" keyTimes=\"0;0.06;0.12;0.18;0.28;1\" dur=\"3.4s\" repeatCount=\"indefinite\"/><polyline points=\"555,14 528,74 552,74 522,146\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"555,14 528,74 552,74 522,146\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><g><animate attributeName=\"opacity\" values=\"0;0;1;0.2;0.85;0\" keyTimes=\"0;0.52;0.57;0.62;0.67;0.76\" dur=\"4.2s\" repeatCount=\"indefinite\"/><polyline points=\"670,22 648,68 666,68 644,126\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>",
  "partlycloudy-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Partly Cloudy Night Hero Background\"><defs><linearGradient id=\"bg-pn-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#050816\"/><stop offset=\"55%\" stop-color=\"#0f172a\"/><stop offset=\"100%\" stop-color=\"#1e1b4b\"/></linearGradient><radialGradient id=\"bg-pn-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#93c5fd\" stop-opacity=\"0.34\"/><stop offset=\"55%\" stop-color=\"#3b82f6\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#1e3a8a\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-pn-moon\" x1=\"15%\" y1=\"10%\" x2=\"85%\" y2=\"90%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"60%\" stop-color=\"#fde047\"/><stop offset=\"100%\" stop-color=\"#eab308\"/></linearGradient><linearGradient id=\"bg-pn-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#020617\" stop-opacity=\"0.6\"/><stop offset=\"50%\" stop-color=\"#020617\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#020617\" stop-opacity=\"0.26\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-pn-sky)\"/><g fill=\"#e0f2fe\"><circle cx=\"310\" cy=\"36\" r=\"1.4\"><animate attributeName=\"opacity\" values=\"0.2;1;0.2\" dur=\"2.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"400\" cy=\"24\" r=\"1.2\"><animate attributeName=\"opacity\" values=\"0.9;0.2;0.9\" dur=\"3.3s\" repeatCount=\"indefinite\"/></circle><circle cx=\"575\" cy=\"38\" r=\"1.5\"><animate attributeName=\"opacity\" values=\"1;0.25;1\" dur=\"3.7s\" repeatCount=\"indefinite\"/></circle><circle cx=\"640\" cy=\"88\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.25;0.95;0.25\" dur=\"2.9s\" repeatCount=\"indefinite\"/></circle><circle cx=\"705\" cy=\"44\" r=\"1.4\"><animate attributeName=\"opacity\" values=\"0.85;0.2;0.85\" dur=\"3.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"750\" cy=\"110\" r=\"1.1\"><animate attributeName=\"opacity\" values=\"0.2;0.9;0.2\" dur=\"2.4s\" repeatCount=\"indefinite\"/></circle></g><circle cx=\"475\" cy=\"64\" r=\"85\" fill=\"url(#bg-pn-glow)\"/><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-2 475 64;2 475 64;-2 475 64\" dur=\"7s\" repeatCount=\"indefinite\"/><path d=\"M 480 41 A 22 22 0 1 0 498 73 A 17.5 17.5 0 1 1 480 41 Z\" fill=\"url(#bg-pn-moon)\"/></g><g fill=\"#cbd5e1\" opacity=\"0.42\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-18 0;18 0;-18 0\" dur=\"14s\" repeatCount=\"indefinite\"/><path d=\"M 340 122 H 485 A 26 26 0 0 0 480 71 A 36 36 0 0 0 412 64 A 28 28 0 0 0 340 122 Z\"/></g><g fill=\"#94a3b8\" opacity=\"0.32\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 0;-16 0;16 0\" dur=\"18s\" repeatCount=\"indefinite\"/><path d=\"M 520 148 H 695 A 28 28 0 0 0 689 93 A 40 40 0 0 0 612 85 A 30 30 0 0 0 520 148 Z\"/></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-pn-scrim)\"/></svg>",
  "partlycloudy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Partly Cloudy Hero Background\"><defs><linearGradient id=\"bg-pc-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1e3a5f\"/><stop offset=\"55%\" stop-color=\"#335c81\"/><stop offset=\"100%\" stop-color=\"#476c8a\"/></linearGradient><radialGradient id=\"bg-pc-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fde047\" stop-opacity=\"0.75\"/><stop offset=\"45%\" stop-color=\"#facc15\" stop-opacity=\"0.22\"/><stop offset=\"100%\" stop-color=\"#facc15\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-pc-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#0f172a\" stop-opacity=\"0.62\"/><stop offset=\"50%\" stop-color=\"#0f172a\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0.28\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-pc-sky)\"/><circle cx=\"475\" cy=\"64\" r=\"95\" fill=\"url(#bg-pc-glow)\"><animate attributeName=\"r\" values=\"88;102;88\" dur=\"5s\" repeatCount=\"indefinite\"/></circle><circle cx=\"475\" cy=\"64\" r=\"19\" fill=\"#fde047\"/><g fill=\"#f8fafc\" opacity=\"0.55\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-18 0;18 0;-18 0\" dur=\"14s\" repeatCount=\"indefinite\"/><path d=\"M 340 122 H 485 A 26 26 0 0 0 480 71 A 36 36 0 0 0 412 64 A 28 28 0 0 0 340 122 Z\"/></g><g fill=\"#e2e8f0\" opacity=\"0.38\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"16 0;-16 0;16 0\" dur=\"18s\" repeatCount=\"indefinite\"/><path d=\"M 520 148 H 695 A 28 28 0 0 0 689 93 A 40 40 0 0 0 612 85 A 30 30 0 0 0 520 148 Z\"/></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-pc-scrim)\"/></svg>",
  "pouring": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Pouring Hero Background\"><defs><linearGradient id=\"bg-pr-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#090d16\"/><stop offset=\"55%\" stop-color=\"#172033\"/><stop offset=\"100%\" stop-color=\"#1e3a5f\"/></linearGradient><linearGradient id=\"bg-pr-drop\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"50%\" stop-color=\"#38bdf8\" stop-opacity=\"0.85\"/><stop offset=\"100%\" stop-color=\"#e0f2fe\" stop-opacity=\"0.95\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-pr-sky)\"/><g fill=\"#334155\" opacity=\"0.55\"><path d=\"M 220 58 H 540 A 26 26 0 0 0 535 7 A 38 38 0 0 0 450 -2 A 28 28 0 0 0 220 58 Z\"/><path d=\"M 450 66 H 770 A 26 26 0 0 0 765 15 A 38 38 0 0 0 680 6 A 28 28 0 0 0 450 66 Z\"/></g><g stroke=\"url(#bg-pr-drop)\" stroke-width=\"2.2\" stroke-linecap=\"round\"><line x1=\"280\" y1=\"10\" x2=\"256\" y2=\"62\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" repeatCount=\"indefinite\"/></line><line x1=\"340\" y1=\"30\" x2=\"316\" y2=\"82\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.18s\" repeatCount=\"indefinite\"/></line><line x1=\"400\" y1=\"5\" x2=\"376\" y2=\"57\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.36s\" repeatCount=\"indefinite\"/></line><line x1=\"460\" y1=\"25\" x2=\"436\" y2=\"77\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.54s\" repeatCount=\"indefinite\"/></line><line x1=\"520\" y1=\"12\" x2=\"496\" y2=\"64\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.12s\" repeatCount=\"indefinite\"/></line><line x1=\"580\" y1=\"32\" x2=\"556\" y2=\"84\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.30s\" repeatCount=\"indefinite\"/></line><line x1=\"640\" y1=\"8\" x2=\"616\" y2=\"60\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.48s\" repeatCount=\"indefinite\"/></line><line x1=\"700\" y1=\"28\" x2=\"676\" y2=\"80\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.62s\" repeatCount=\"indefinite\"/></line><line x1=\"760\" y1=\"15\" x2=\"736\" y2=\"67\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"20 -50;-45 190\" dur=\"0.72s\" begin=\"0.24s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Rainy Hero Background\"><defs><linearGradient id=\"bg-rn-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"55%\" stop-color=\"#1e293b\"/><stop offset=\"100%\" stop-color=\"#1e3a5f\"/></linearGradient><linearGradient id=\"bg-rn-drop\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"65%\" stop-color=\"#7dd3fc\" stop-opacity=\"0.75\"/><stop offset=\"100%\" stop-color=\"#bae6fd\" stop-opacity=\"0.9\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-rn-sky)\"/><g fill=\"#475569\" opacity=\"0.45\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-14 0;14 0;-14 0\" dur=\"16s\" repeatCount=\"indefinite\"/><path d=\"M 260 66 H 520 A 26 26 0 0 0 515 15 A 38 38 0 0 0 435 6 A 28 28 0 0 0 260 66 Z\"/><path d=\"M 480 74 H 740 A 26 26 0 0 0 735 23 A 38 38 0 0 0 655 14 A 28 28 0 0 0 480 74 Z\"/></g><g stroke=\"url(#bg-rn-drop)\" stroke-width=\"2\" stroke-linecap=\"round\"><line x1=\"310\" y1=\"30\" x2=\"294\" y2=\"66\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" repeatCount=\"indefinite\"/></line><line x1=\"385\" y1=\"10\" x2=\"369\" y2=\"46\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.3s\" repeatCount=\"indefinite\"/></line><line x1=\"460\" y1=\"40\" x2=\"444\" y2=\"76\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.6s\" repeatCount=\"indefinite\"/></line><line x1=\"535\" y1=\"15\" x2=\"519\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.2s\" repeatCount=\"indefinite\"/></line><line x1=\"610\" y1=\"35\" x2=\"594\" y2=\"71\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.5s\" repeatCount=\"indefinite\"/></line><line x1=\"685\" y1=\"20\" x2=\"669\" y2=\"56\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.8s\" repeatCount=\"indefinite\"/></line><line x1=\"745\" y1=\"45\" x2=\"729\" y2=\"81\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -40;-28 190\" dur=\"1.1s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></line></g></svg>",
  "snowy-rainy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Snowy Rainy Hero Background\"><defs><linearGradient id=\"bg-sr-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#172033\"/><stop offset=\"55%\" stop-color=\"#293548\"/><stop offset=\"100%\" stop-color=\"#334155\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-sr-sky)\"/><g stroke=\"#7dd3fc\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\"0.75\"><line x1=\"330\" y1=\"20\" x2=\"314\" y2=\"56\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -30;-24 190\" dur=\"1.1s\" repeatCount=\"indefinite\"/></line><line x1=\"490\" y1=\"15\" x2=\"474\" y2=\"51\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -30;-24 190\" dur=\"1.1s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></line><line x1=\"650\" y1=\"25\" x2=\"634\" y2=\"61\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -30;-24 190\" dur=\"1.1s\" begin=\"0.7s\" repeatCount=\"indefinite\"/></line></g><g fill=\"#e0f2fe\"><circle cx=\"410\" cy=\"25\" r=\"3.2\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-8 -20;10 205\" dur=\"3.6s\" repeatCount=\"indefinite\"/></circle><circle cx=\"570\" cy=\"20\" r=\"3.4\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"8 -20;-10 205\" dur=\"3.9s\" begin=\"1.2s\" repeatCount=\"indefinite\"/></circle><circle cx=\"725\" cy=\"30\" r=\"3.0\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-6 -20;12 205\" dur=\"3.4s\" begin=\"0.6s\" repeatCount=\"indefinite\"/></circle></g></svg>",
  "snowy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Snowy Hero Background\"><defs><linearGradient id=\"bg-sn-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1e293b\"/><stop offset=\"55%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#475569\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-sn-sky)\"/><g fill=\"#f1f5f9\"><circle cx=\"310\" cy=\"20\" r=\"3.2\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-8 -20;12 210\" dur=\"4.2s\" repeatCount=\"indefinite\"/></circle><circle cx=\"390\" cy=\"40\" r=\"2.6\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"10 -30;-10 200\" dur=\"5.1s\" begin=\"0.8s\" repeatCount=\"indefinite\"/></circle><circle cx=\"470\" cy=\"15\" r=\"3.6\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-12 -15;14 215\" dur=\"4.6s\" begin=\"1.5s\" repeatCount=\"indefinite\"/></circle><circle cx=\"550\" cy=\"35\" r=\"2.8\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"8 -25;-12 205\" dur=\"4.9s\" begin=\"0.4s\" repeatCount=\"indefinite\"/></circle><circle cx=\"630\" cy=\"22\" r=\"3.4\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-10 -20;10 210\" dur=\"4.4s\" begin=\"2.1s\" repeatCount=\"indefinite\"/></circle><circle cx=\"710\" cy=\"30\" r=\"2.7\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"12 -25;-8 205\" dur=\"5.3s\" begin=\"1.1s\" repeatCount=\"indefinite\"/></circle></g></svg>",
  "sunny": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Sunny Hero Background\"><defs><linearGradient id=\"bg-sun-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#0c4a6e\"/><stop offset=\"50%\" stop-color=\"#0369a1\"/><stop offset=\"100%\" stop-color=\"#0284c7\"/></linearGradient><radialGradient id=\"bg-sun-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.85\"/><stop offset=\"35%\" stop-color=\"#facc15\" stop-opacity=\"0.35\"/><stop offset=\"70%\" stop-color=\"#f59e0b\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#f59e0b\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-sun-disc\" x1=\"20%\" y1=\"15%\" x2=\"85%\" y2=\"85%\"><stop offset=\"0%\" stop-color=\"#fef9c3\"/><stop offset=\"55%\" stop-color=\"#facc15\"/><stop offset=\"100%\" stop-color=\"#ea580c\"/></linearGradient><linearGradient id=\"bg-sun-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#082f49\" stop-opacity=\"0.68\"/><stop offset=\"48%\" stop-color=\"#082f49\" stop-opacity=\"0.18\"/><stop offset=\"100%\" stop-color=\"#082f49\" stop-opacity=\"0.22\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-sun-sky)\"/><circle cx=\"485\" cy=\"68\" r=\"115\" fill=\"url(#bg-sun-glow)\"><animate attributeName=\"r\" values=\"105;124;105\" dur=\"5s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.8;1;0.8\" dur=\"5s\" repeatCount=\"indefinite\"/></circle><g stroke=\"#fde047\" stroke-width=\"2.2\" stroke-linecap=\"round\" opacity=\"0.65\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"0 485 68\" to=\"360 485 68\" dur=\"42s\" repeatCount=\"indefinite\"/><line x1=\"485\" y1=\"24\" x2=\"485\" y2=\"35\"/><line x1=\"485\" y1=\"101\" x2=\"485\" y2=\"112\"/><line x1=\"441\" y1=\"68\" x2=\"452\" y2=\"68\"/><line x1=\"518\" y1=\"68\" x2=\"529\" y2=\"68\"/><line x1=\"454\" y1=\"37\" x2=\"462\" y2=\"45\"/><line x1=\"508\" y1=\"91\" x2=\"516\" y2=\"99\"/><line x1=\"516\" y1=\"37\" x2=\"508\" y2=\"45\"/><line x1=\"462\" y1=\"91\" x2=\"454\" y2=\"99\"/></g><circle cx=\"485\" cy=\"68\" r=\"22\" fill=\"url(#bg-sun-disc)\"/><rect width=\"800\" height=\"220\" fill=\"url(#bg-sun-scrim)\"/></svg>",
  "tropical-cyclone": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Tropical Cyclone Hero Background\"><defs><linearGradient id=\"bg-tc-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#060b19\"/><stop offset=\"55%\" stop-color=\"#172554\"/><stop offset=\"100%\" stop-color=\"#312e81\"/></linearGradient><radialGradient id=\"bg-tc-eye\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0.45\"/><stop offset=\"60%\" stop-color=\"#6366f1\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#0f172a\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-tc-sky)\"/><circle cx=\"585\" cy=\"105\" r=\"130\" fill=\"url(#bg-tc-eye)\"/><g fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\"0.55\"><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"360 585 105\" to=\"0 585 105\" dur=\"7s\" repeatCount=\"indefinite\"/><path d=\"M 585 75 C 625 75 655 102 648 140 C 640 170 605 184 570 180\"/><path d=\"M 585 135 C 545 135 515 108 522 70 C 530 40 565 26 600 30\"/><path d=\"M 555 105 C 555 65 582 35 620 42\"/><path d=\"M 615 105 C 615 145 588 175 550 168\"/></g><circle cx=\"585\" cy=\"105\" r=\"14\" fill=\"#090d16\" stroke=\"#7dd3fc\" stroke-width=\"2\" opacity=\"0.75\"/></svg>",
  "tropical-heat": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Tropical Heat Hero Background\"><defs><linearGradient id=\"bg-th-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#27130c\"/><stop offset=\"50%\" stop-color=\"#7c2d12\"/><stop offset=\"100%\" stop-color=\"#c2410c\"/></linearGradient><radialGradient id=\"bg-th-glow\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fef08a\" stop-opacity=\"0.8\"/><stop offset=\"40%\" stop-color=\"#fb923c\" stop-opacity=\"0.35\"/><stop offset=\"100%\" stop-color=\"#ef4444\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"bg-th-scrim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#1c0a06\" stop-opacity=\"0.65\"/><stop offset=\"52%\" stop-color=\"#1c0a06\" stop-opacity=\"0.15\"/><stop offset=\"100%\" stop-color=\"#1c0a06\" stop-opacity=\"0.28\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-th-sky)\"/><circle cx=\"485\" cy=\"64\" r=\"115\" fill=\"url(#bg-th-glow)\"><animate attributeName=\"r\" values=\"105;125;105\" dur=\"3.4s\" repeatCount=\"indefinite\"/></circle><circle cx=\"485\" cy=\"64\" r=\"22\" fill=\"#fde047\"/><g fill=\"none\" stroke=\"#fdba74\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\"0.42\"><path d=\"M 330 148 Q 365 136 400 148 T 470 148 T 540 148 T 610 148\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 4;0 -4;0 4\" dur=\"2.6s\" repeatCount=\"indefinite\"/></path><path d=\"M 360 174 Q 395 162 430 174 T 500 174 T 570 174 T 640 174\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -4;0 4;0 -4\" dur=\"3.1s\" repeatCount=\"indefinite\"/></path></g><rect width=\"800\" height=\"220\" fill=\"url(#bg-th-scrim)\"/></svg>",
  "tropical-monsoon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Tropical Monsoon Hero Background\"><defs><linearGradient id=\"bg-tm-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#041322\"/><stop offset=\"52%\" stop-color=\"#0c2d48\"/><stop offset=\"100%\" stop-color=\"#164e63\"/></linearGradient><linearGradient id=\"bg-tm-rain\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"50%\" stop-color=\"#38bdf8\" stop-opacity=\"0.85\"/><stop offset=\"100%\" stop-color=\"#e0f2fe\" stop-opacity=\"0.95\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-tm-sky)\"/><g stroke=\"url(#bg-tm-rain)\" stroke-width=\"2.3\" stroke-linecap=\"round\"><line x1=\"270\" y1=\"8\" x2=\"242\" y2=\"68\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" repeatCount=\"indefinite\"/></line><line x1=\"330\" y1=\"24\" x2=\"302\" y2=\"84\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.14s\" repeatCount=\"indefinite\"/></line><line x1=\"390\" y1=\"10\" x2=\"362\" y2=\"70\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.28s\" repeatCount=\"indefinite\"/></line><line x1=\"450\" y1=\"28\" x2=\"422\" y2=\"88\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.42s\" repeatCount=\"indefinite\"/></line><line x1=\"510\" y1=\"12\" x2=\"482\" y2=\"72\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.08s\" repeatCount=\"indefinite\"/></line><line x1=\"570\" y1=\"22\" x2=\"542\" y2=\"82\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.22s\" repeatCount=\"indefinite\"/></line><line x1=\"630\" y1=\"14\" x2=\"602\" y2=\"74\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.36s\" repeatCount=\"indefinite\"/></line><line x1=\"690\" y1=\"26\" x2=\"662\" y2=\"86\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.50s\" repeatCount=\"indefinite\"/></line><line x1=\"750\" y1=\"16\" x2=\"722\" y2=\"76\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"24 -55;-52 195\" dur=\"0.58s\" begin=\"0.18s\" repeatCount=\"indefinite\"/></line></g><g fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.4\"><ellipse cx=\"420\" cy=\"204\" rx=\"18\" ry=\"4\"><animate attributeName=\"rx\" values=\"6;28\" dur=\"1.1s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.85;0\" dur=\"1.1s\" repeatCount=\"indefinite\"/></ellipse><ellipse cx=\"590\" cy=\"206\" rx=\"18\" ry=\"4\"><animate attributeName=\"rx\" values=\"6;28\" dur=\"1.1s\" begin=\"0.55s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.85;0\" dur=\"1.1s\" begin=\"0.55s\" repeatCount=\"indefinite\"/></ellipse></g></svg>",
  "windy-variant": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Windy Cloudy Hero Background\"><defs><linearGradient id=\"bg-wv-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#1e293b\"/><stop offset=\"55%\" stop-color=\"#334155\"/><stop offset=\"100%\" stop-color=\"#1e3a5f\"/></linearGradient><linearGradient id=\"bg-wv-stream\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"50%\" stop-color=\"#bae6fd\" stop-opacity=\"0.65\"/><stop offset=\"100%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-wv-sky)\"/><g fill=\"#cbd5e1\" opacity=\"0.28\"><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-26 0;26 0;-26 0\" dur=\"9s\" repeatCount=\"indefinite\"/><path d=\"M 320 96 H 510 A 24 24 0 0 0 505 49 A 34 34 0 0 0 438 42 A 26 26 0 0 0 320 96 Z\"/></g><g fill=\"none\" stroke=\"url(#bg-wv-stream)\" stroke-linecap=\"round\"><path d=\"M 200 124 H 660 A 18 18 0 1 1 645 154\" stroke-width=\"3.5\" stroke-dasharray=\"170 260\"><animate attributeName=\"stroke-dashoffset\" from=\"430\" to=\"0\" dur=\"1.8s\" repeatCount=\"indefinite\"/></path><path d=\"M 260 168 H 580\" stroke-width=\"2.6\" stroke-dasharray=\"120 200\"><animate attributeName=\"stroke-dashoffset\" from=\"320\" to=\"0\" dur=\"2.2s\" repeatCount=\"indefinite\"/></path></g></svg>",
  "windy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 220\" preserveAspectRatio=\"xMidYMid slice\" width=\"800\" height=\"220\" role=\"img\" aria-label=\"Windy Hero Background\"><defs><linearGradient id=\"bg-wd-sky\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#0f172a\"/><stop offset=\"55%\" stop-color=\"#1e3a5f\"/><stop offset=\"100%\" stop-color=\"#0c4a6e\"/></linearGradient><linearGradient id=\"bg-wd-stream\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"0%\"><stop offset=\"0%\" stop-color=\"#38bdf8\" stop-opacity=\"0\"/><stop offset=\"50%\" stop-color=\"#7dd3fc\" stop-opacity=\"0.7\"/><stop offset=\"100%\" stop-color=\"#e0f2fe\" stop-opacity=\"0\"/></linearGradient></defs><rect width=\"800\" height=\"220\" fill=\"url(#bg-wd-sky)\"/><g fill=\"none\" stroke=\"url(#bg-wd-stream)\" stroke-linecap=\"round\"><path d=\"M 180 56 H 560 A 18 18 0 1 0 545 27\" stroke-width=\"3.2\" stroke-dasharray=\"140 240\"><animate attributeName=\"stroke-dashoffset\" from=\"380\" to=\"0\" dur=\"2.4s\" repeatCount=\"indefinite\"/></path><path d=\"M 220 108 H 680 A 20 20 0 1 1 664 140\" stroke-width=\"3.8\" stroke-dasharray=\"180 280\"><animate attributeName=\"stroke-dashoffset\" from=\"460\" to=\"0\" dur=\"1.9s\" repeatCount=\"indefinite\"/></path><path d=\"M 140 158 H 490 A 15 15 0 1 1 478 182\" stroke-width=\"2.8\" stroke-dasharray=\"120 220\"><animate attributeName=\"stroke-dashoffset\" from=\"340\" to=\"0\" dur=\"2.7s\" repeatCount=\"indefinite\"/></path></g></svg>"
};
const WX_BG_URL = {};
function bgUrl(name) {
  const k = WX_BG[name] ? name : "partlycloudy";
  if (!WX_BG_URL[k]) WX_BG_URL[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(WX_BG[k]);
  return WX_BG_URL[k];
}

function icon(name, size = 28) {
  return `<img class="wxi" src="${iconUrl(name)}" width="${size}" height="${size}" alt="">`;
}

// option defaults (also shown by the visual editor)
const TWC_DEFAULTS = {
  name: null,
  temperature: null,
  humidity: null,
  tide: null,
  sun: "sun.sun",
  show_hours: 24,
  show_hours_compact: 3,
  tropical_mode: true,
  climate: "auto",
  show_week: true,
  sea_temperature: null,
  pressure: null,
  pressure_offset: 0,
  elevation: null,
  pressure_trend: null,
  lightning_distance: null,
  lightning_counter: null,
  lightning_azimuth: null,
  lightning_alert_km: 15,
  cyclone: null,
  cyclone_alert_km: 400,
  radar_card: null,
  asset_path: null,
  wind_gust: null,
  language: "auto",
  solar_radiation: null,
  insights: true,
  alerts: null,
  alert_areas: null,
  alert_min_severity: "minor",
  alert_max_age: 24,
  rain_consensus: true,
  observed_condition: null,
  rain_rate: null,
  illuminance: null,
  illuminance_factor: 120,
  illuminance_max: null,
  dengue: null,
  breeding: null,
  beach: false,
  waves: null,
  beach_max_wave: 1.0,
  beach_max_uv: 8,
  best_max_feels: null,
  best_max_uv: 3,
  glow: true,
  nowcast: null,
  flood: false,
  flood_heavy_mm: 35,
  flood_very_heavy_mm: 90,
  activity: false,
  activity_max_wbgt: 28,
  units: "auto",
  indoor: null,
  indoor_mold_rh: 70,
  air_quality: null,
  pm25: null,
  sun_protection: false,
  skin_type: 2,
};

class TropicalWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    // night icons missing from a custom asset pack fall back to the day icon (error events do not bubble, so capture)
    this.shadowRoot.addEventListener("error", (e) => {
      const el = e.target;
      if (el && el.tagName === "IMG" && el.dataset && el.dataset.fb) { const fb = el.dataset.fb; delete el.dataset.fb; el.src = fb; }
    }, true);
    this._tab = "hourly";
    this._hourly = null;
    this._daily = null;
    this._subs = [];
    this._lastKey = "";
    this._u = { temp: "°C", speed: "km/h", press: "hPa", rain: "mm", dist: "km", height: "m" };
  }

  static getStubConfig(hass) {
    const states = (hass && hass.states) || {};
    const all = Object.keys(states).filter((e) => e.startsWith("weather.")).sort();
    const ok = all.filter((e) => !["unavailable", "unknown"].includes(states[e].state));
    const w = ok.find((e) => e === "weather.forecast_home") || ok[0] || all[0] || "weather.home";
    const cfg = { weather: w };
    const more = ok.filter((e) => e !== w).slice(0, 3);
    if (more.length) cfg.sources = [w, ...more];
    return cfg;
  }

  static async getConfigElement() {
    await twcLoadEditorParts();
    return document.createElement("tropical-weather-card-editor");
  }

  setConfig(config) {
    if (!config.weather) throw new Error("weather: set a weather entity (e.g. weather.home)");
    this._config = Object.assign({}, TWC_DEFAULTS, { sources: [config.weather] }, config);
    if (typeof this._config.alerts === "string") this._config.alerts = [this._config.alerts];
    if (typeof this._config.alert_areas === "string") this._config.alert_areas = [this._config.alert_areas];
    this._config.sources = Array.isArray(this._config.sources) ? [...this._config.sources] : [this._config.weather];
    if (!this._config.sources.includes(this._config.weather)) this._config.sources.unshift(this._config.weather);
    const ap = this._config.asset_path;
    if (ap != null && !/^[A-Za-z0-9_\-./~%]+$/.test(String(ap))) throw new Error("asset_path: use a plain path such as /local/tropical-weather/photoreal");
    if (ap) this._config.asset_path = String(ap).replace(/\/+$/, "");
    this.toggleAttribute("noglow", this._config.glow === false);
    if (this._config.best_max_feels != null) { const v = num(this._config.best_max_feels); if (v === null) throw new Error("best_max_feels: use a number"); this._config.best_max_feels = v; }
    for (const k of ["beach_max_wave", "beach_max_uv", "best_max_uv", "flood_heavy_mm", "flood_very_heavy_mm", "activity_max_wbgt"]) { const v = num(this._config[k]); if (v === null || v <= 0) throw new Error(`${k}: use a positive number`); this._config[k] = v; }
    if (this._config.flood_very_heavy_mm <= this._config.flood_heavy_mm) throw new Error("flood_very_heavy_mm: must be above flood_heavy_mm");
    this._config.indoor = twcIndoorRooms(this._config.indoor);
    const mrh = num(this._config.indoor_mold_rh);
    if (mrh === null || mrh < 50 || mrh > 95) throw new Error("indoor_mold_rh: use a humidity between 50 and 95 (%)");
    this._config.indoor_mold_rh = mrh;
    const um = String(this._config.units == null ? "auto" : this._config.units).toLowerCase();
    if (!["auto", "metric", "imperial"].includes(um)) throw new Error("units: use auto, metric or imperial");
    this._config.units = um;
    const sk = num(this._config.skin_type);
    if (sk === null || sk < 1 || sk > 6 || sk !== Math.round(sk)) throw new Error("skin_type: use a Fitzpatrick skin type from 1 to 6");
    this._config.skin_type = sk;
    this._lastKey = "";
  }

  getCardSize() { return 9; }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first || this._subscribedTo !== this._subKey()) this._subscribe();
    const c = this._config;
    const ids = [...c.sources, c.temperature, c.humidity, c.tide, c.sun, c.sea_temperature, c.pressure, c.pressure_trend, c.lightning_distance, c.lightning_counter, c.lightning_azimuth, c.cyclone, c.wind_gust, c.observed_condition, c.rain_rate, c.illuminance, c.dengue, c.breeding, c.waves, c.nowcast, c.air_quality, c.pm25, ...this._alertIds(), ...(c.indoor || []).flatMap((r) => [r.temperature, r.humidity])].filter(Boolean);
    if (this._radarEl) this._radarEl.hass = hass;
    this._trackLightning(first);
    const key = ids.map((id) => { const s = hass.states[id]; return s ? s.last_updated + s.state : "x"; }).join("|");
    if (key !== this._lastKey) { this._lastKey = key; this._queueRender(); }
  }

  // several forecasts, sensors and histories arrive within a few milliseconds: one render per frame for all of
  // them, and none while the view is closed (connectedCallback catches up)
  _queueRender() {
    if (this._raf || !this.isConnected) return;
    this._raf = requestAnimationFrame(() => { this._raf = 0; this._render(); });
  }

  connectedCallback() {
    if (this._hass && !this._subs.length) this._subscribe();
    this._queueRender();
    this._tick = setInterval(() => this._render(), 60000);
  }
  disconnectedCallback() {
    clearInterval(this._tick);
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
    this._unsubscribe();
  }

  async _unsubscribe() {
    this._subGen = (this._subGen || 0) + 1;
    const subs = this._subs; this._subs = [];
    for (const p of subs) { try { const u = await p; if (u) u(); } catch (e) { /* ignore */ } }
  }

  _subKey() { return [this._activeWeather(), ...(this._config.rain_consensus !== false ? this._config.sources : [])].join("|"); }

  _subscribe() {
    if (!this._hass || !this._hass.connection) return;
    this._unsubscribe();
    const wid = this._activeWeather();
    this._subscribedTo = this._subKey();
    const conn = this._hass.connection, gen = this._subGen;
    const last = (id, type) => (["unavailable", "unknown"].includes((this._state(id) || {}).state) ? null : fcGet(conn, id, type, this._dayKey(new Date(Date.now()))));
    this._hourly = last(wid, "hourly"); this._daily = last(wid, "daily"); this._srcHourly = {};
    // forecasts arrive in the units of their weather entity: converted to metric right away
    const sub = (id, type, cb) => {
      this._subs.push(conn.subscribeMessage((ev) => {
        if (gen !== this._subGen) return; // late answer of a subscription that was replaced
        const st = this._hass.states[id], units = st && st.attributes;
        const f = (Array.isArray(ev.forecast) ? ev.forecast : []).map((x) => wxMetric(x, units));
        fcSet(conn, id, type, this._dayKey(new Date(Date.now())), f);
        cb(f);
        this._queueRender();
      }, { type: "weather/subscribe_forecast", forecast_type: type, entity_id: id }).catch(() => { fcSet(conn, id, type, "", null); if (gen === this._subGen) { cb(null); this._queueRender(); } return null; }));
    };
    sub(wid, "hourly", (f) => { this._hourly = f; });
    sub(wid, "daily", (f) => { this._daily = f; });
    // hourly forecasts of the other sources: the rain outlook asks all models, not only the main one
    if (this._config.rain_consensus !== false) {
      for (const id of this._config.sources) {
        if (id === wid || !this._hass.states[id]) continue;
        const old = last(id, "hourly");
        if (old) this._srcHourly[id] = old;
        sub(id, "hourly", (f) => { if (f) this._srcHourly[id] = f; else delete this._srcHourly[id]; });
      }
    }
  }

  // observed weather right now (e.g. a camera check written into an input_select / sensor with
  // weather condition states); null when not set, unknown or (with a timestamp or observed_max_age) too old
  _observed() {
    const rate = this._gaugeRate();
    if (rate !== null && rate >= 0.2) return { cond: rate >= 10 ? "pouring" : "rainy", wet: true, src: "gauge", val: rate };
    const cam = this._cameraObs();
    const lux = this._luxSky();
    // without a rain gauge the camera is the only rain observer, so its rain beats the light sensor
    if (cam && cam.wet && rate === null) return { ...cam, src: "camera" };
    if (lux) return { cond: lux.cond, wet: false, src: "light", val: lux.lux };
    // a rain gauge reading 0 overrules rain the camera thinks it sees (dew, mist, drops on the lens)
    if (cam) return cam.wet ? { cond: "cloudy", wet: false, src: "camera" } : { ...cam, src: "camera" };
    return null;
  }

  // true when a rain gauge is set and reads no rain: the current hour is dry whatever the models say
  _gaugeDry() { const r = this._gaugeRate(); return r !== null && r < 0.2; }

  // rain rate in mm/h from the rain_rate option: a rate sensor (mm/h) is used as it is; an
  // accumulating sensor (mm, e.g. rain today) gives its increase over the last 15 minutes x 4
  _gaugeRate() {
    const id = this._config.rain_rate;
    const st = id && this._state(id);
    const v = st ? num(st.state) : null;
    if (v === null) return null;
    const unit = String(st.attributes.unit_of_measurement || "");
    // gauges reporting in inches (in, in/h) or cm are converted to mm
    const k = UNIT_IN.rain(1, unitKey(unit));
    if (/\/\s*h$|\/h$|per hour/i.test(unit) || st.attributes.device_class === "precipitation_intensity") return Math.max(v * k, 0);
    const pts = this._history(id, 15);
    if (!pts) return null;
    const first = pts.length ? pts[0].v : v;
    const rise = v >= first ? v - first : v; // a daily total that reset in between
    return Math.max(rise, 0) * 4 * k;
  }

  // sky from an outdoor light sensor: the 10-minute mean against the clear-sky illuminance for the
  // current sun elevation (Haurwitz irradiance x illuminance_factor lux per W/m2). Only by day
  // (sun above 10 deg); a sensor at its maximum (illuminance_max) counts as full sun.
  _luxSky() {
    const c = this._config;
    const id = c.illuminance;
    const st = id && this._state(id);
    const now = st ? num(st.state) : null;
    if (now === null) return null;
    const { lat, lon } = this._geo();
    const elev = sunElevation(Date.now(), lat, lon);
    if (elev < 10) return null;
    const pts = this._history(id, 10);
    const vals = (pts || []).map((p) => p.v).concat([now]);
    const lux = vals.reduce((a, b) => a + b, 0) / vals.length;
    if (!(lux >= 200)) return null; // even a dark monsoon sky gives a few thousand lux by day: less is a covered or faulty sensor
    const max = num(c.illuminance_max);
    const clear = irradiance(elev, 0) * (num(c.illuminance_factor) || 120);
    const ratio = max && lux >= 0.97 * max ? 1 : lux / clear;
    return { lux, ratio, cond: ratio >= 0.65 ? "sunny" : ratio >= 0.35 ? "partlycloudy" : "cloudy" };
  }

  // numeric history of an entity over the last minutes, cached for a minute; null until loaded
  _history(id, minutes) {
    this._hist = this._hist || {};
    const key = id + "|" + minutes;
    const h = this._hist[key];
    if (!h || (Date.now() - h.at > 60000 && !h.busy)) {
      const start = new Date(Date.now() - minutes * 60000).toISOString();
      const entry = { at: Date.now(), busy: true, pts: h ? h.pts : null };
      this._hist[key] = entry;
      this._hass.callApi("GET", `history/period/${encodeURIComponent(start)}?filter_entity_id=${encodeURIComponent(id)}&minimal_response&no_attributes`)
        .then((res) => {
          const rows = Array.isArray(res) && Array.isArray(res[0]) ? res[0] : [];
          entry.pts = rows.map((r) => ({ t: Date.parse(r.last_changed || r.last_updated), v: num(r.state) })).filter((p) => p.v !== null);
          entry.busy = false;
          this._queueRender();
        })
        .catch(() => { entry.busy = false; entry.pts = entry.pts || []; });
    }
    return this._hist[key].pts;
  }

  // the camera / observation entity (observed_condition)
  _cameraObs() {
    const id = this._config.observed_condition;
    const st = id && this._state(id);
    if (!st) return null;
    const cond = String(st.state);
    if (!["sunny", "clear-night", "partlycloudy", "cloudy", "fog", "windy", "rainy", "pouring", "lightning", "lightning-rainy", "snowy", "hail"].includes(cond)) return null;
    // The browser only gets last_changed/last_updated, and a source that keeps reporting the same
    // value (e.g. "sunny" all morning) never updates them - so they say nothing about freshness.
    // An age limit is applied only when the source carries its own timestamp attribute or when
    // observed_max_age is set explicitly; otherwise the source must switch to unknown when it stops.
    const a = st.attributes || {};
    const stamp = a.checked_at || a.last_check || a.observed_at || a.timestamp;
    const explicit = num(this._config.observed_max_age);
    if (stamp || explicit != null) {
      const seen = Date.parse(stamp || st.last_updated || st.last_changed);
      const maxAge = (explicit ?? 45) * 60000;
      if (!Number.isFinite(seen) || Date.now() - seen > maxAge) return null;
    }
    return { cond, wet: ["rainy", "pouring", "lightning-rainy", "hail"].includes(cond) };
  }

  // true when a forecast entry covers the current moment
  // where the condition shown in the hero comes from
  _srcLine(obs) {
    if (!obs) return esc(T("src_model"));
    if (obs.src === "gauge") return `<span class="gold">●</span> ${esc(T("src_gauge"))} · ${this._fv("rain", obs.val, this._u.rain === "in" ? 2 : 1)}&nbsp;${this._u.rain}/h`;
    if (obs.src === "light") return `<span class="gold">●</span> ${esc(T("src_light"))} · ${obs.val >= 1000 ? Math.round(obs.val / 1000) + "&nbsp;klx" : Math.round(obs.val) + "&nbsp;lx"}`;
    return `<span class="gold">●</span> ${esc(T("src_camera"))}`;
  }

  _isNowHour(x) { const t = Date.parse(x.datetime); return t <= Date.now() && Date.now() < t + 3600000; }

  // rain votes of all models for the hour of a main-forecast entry: a model votes "rain" with a
  // probability of 50 % or more, or - if it gives no probability (Met.no, TMD) - 0.3 mm or more
  _rainVote(x) {
    const t = Date.parse(x.datetime);
    const wet = (e) => { const pp = num(e.precipitation_probability); return pp !== null ? pp >= 50 : (num(e.precipitation) || 0) >= 0.3; };
    const entries = [x];
    for (const list of Object.values(this._srcHourly || {})) {
      const e = (list || []).find((y) => Math.abs(Date.parse(y.datetime) - t) < 1800000);
      if (e) entries.push(e);
    }
    const votes = entries.filter(wet).length;
    const mms = entries.map((e) => num(e.precipitation) || 0).sort((a, b) => a - b);
    const mid = mms.length % 2 ? mms[(mms.length - 1) / 2] : (mms[mms.length / 2 - 1] + mms[mms.length / 2]) / 2;
    const res = { votes, n: entries.length, frac: votes / entries.length, mm: mid, thunder: entries.some((e) => String(e.condition).startsWith("lightning")) };
    // what is seen outside beats every model for the current hour
    const obs = this._isNowHour(x) && this._observed();
    if (!obs && this._isNowHour(x) && this._gaugeDry()) return { ...res, votes: 0, frac: 0, mm: 0, thunder: false, observed: true };
    if (obs) return { ...res, votes: obs.wet ? res.n : 0, frac: obs.wet ? 1 : 0, mm: obs.wet ? (obs.src === "gauge" ? obs.val : Math.max(res.mm, obs.cond === "pouring" ? 5 : 1)) : 0, thunder: obs.wet && res.thunder, observed: true };
    return res;
  }

  // dengue situation from a Mosquito Watch level sensor (any country or the world source) (or any sensor with low/normal/elevated/high)
  _dengueLine() {
    const st = this._state(this._config.dengue);
    if (!st || !["low", "normal", "elevated", "high"].includes(st.state)) return "";
    const col = { low: "#4fc3f7", normal: "#4caf50", elevated: "#ffc107", high: "#f44336" }[st.state];
    const a = st.attributes;
    // weekly sources report the last 4 weeks; the world source (monthly) reports the last month
    const weekly = a.cases_last_4_weeks != null;
    const n = num(weekly ? a.cases_last_4_weeks : a.cases_last_month);
    const exp = num(weekly ? a.expected_last_4_weeks : a.expected_last_month);
    const tip = n !== null && exp !== null ? ` title="${n} / ${exp}"` : "";
    const prov = (LANG === "th" && (a.province_th || a.region_local)) || a.region_name || a.province || "";
    let text = T("dengue", { p: prov, l: trusted(T("dg_" + st.state)), n: n ?? "–" }).replace(/ +([:：])/, "$1");
    if (!weekly) text = text.split(" · ")[0];
    return `<span class="ts dgl" style="color:${col}"${tip}>${text}</span>`;
  }

  // breeding pressure from the Mosquito Watch breeding outlook sensor (state low / moderate / high, attribute score 0-100)
  _breeding() {
    const st = this._state(this._config.breeding);
    if (!st || !["low", "moderate", "high"].includes(st.state)) return null;
    const score = num(st.attributes.score);
    const sc = score !== null ? Math.max(0, Math.min(5, score / 20)) : { low: 1, moderate: 3, high: 5 }[st.state];
    const col = { low: "#4caf50", moderate: "#ffc107", high: "#f44336" }[st.state];
    const r7 = num(st.attributes.rain_last_7_days), r14 = num(st.attributes.rain_8_to_14_days_ago);
    const tip = r7 !== null && r14 !== null ? ` title="${esc(this._fu("rain", r7 + r14))} / 14 d${score !== null ? " · " + esc(Math.round(score)) : ""}"` : "";
    return { sc, html: `<span class="ts dgl" style="color:${col}"${tip}>${T("breeding", { l: trusted(T("uv." + st.state)) })}</span>` };
  }

  // wave height in m: a plain sensor (state in m) or a Sea State sensor with a wave_height_m attribute;
  // an hourly list in the forecast attribute ({time|datetime, wave_height|wave_height_m}) is used when present
  _waves() {
    const st = this._state(this._config.waves);
    if (!st) return null;
    const a = st.attributes || {};
    const now = toMetric("height", st.state, a.unit_of_measurement) ?? num(a.wave_height_m) ?? num(a.wave_height);
    const fc = Array.isArray(a.forecast) ? a.forecast.map((x) => {
      if (!x || typeof x !== "object") return null;
      const t = typeof x.time === "number" ? x.time * (x.time < 1e12 ? 1000 : 1) : Date.parse(x.time ?? x.datetime);
      const h = num(x.wave_height) ?? num(x.wave_height_m);
      return Number.isFinite(t) && h !== null ? { t, h } : null;
    }).filter(Boolean).sort((p, q) => p.t - q.t) : [];
    if (now === null && !fc.length) return null;
    const at = (t) => { if (fc.length) { let best = null; for (const x of fc) if (Math.abs(x.t - t) <= 3 * 3600000 && (!best || Math.abs(x.t - t) < Math.abs(best.t - t))) best = x; if (best) return best.h; } return now; };
    return { now, at };
  }

  _beachTile(rows, dayKey, today, cap) {
    const c = this._config, { lat, lon } = this._geo();
    const tide = this._tideNow(), wv = this._waves();
    if (!tide && !wv) return "";
    // share of the local tidal range: 0 = low water, 1 = high water
    const tideFrac = (t) => {
      if (!tide) return 1;
      const h = tide.heightAt(t);
      const near = tide.p.filter((x) => Math.abs(x.t - t) <= 13 * 3600000).map((x) => x.h);
      if (h === null || near.length < 2) return 1;
      const lo = Math.min(...near), hi = Math.max(...near);
      return hi - lo < 0.05 ? 1 : (h - lo) / (hi - lo);
    };
    const ok = (r) => {
      const lh = this._localHour(r.t), mid = r.t + 1800000;
      if (lh < 6 || lh > 18 || sunElevation(mid, lat, lon) < 5) return false;
      if (r.pp >= 30 || r.storm || (r.uv ?? 0) >= c.beach_max_uv) return false;
      const w = wv ? wv.at(mid) : null;
      if (w !== null && w >= c.beach_max_wave) return false;
      return tideFrac(mid) >= 0.3;
    };
    const now = Date.now();
    const good = rows.filter((r) => r.t + 3600000 > now && ok(r));
    const wins = [];
    for (const r of good) { const w = wins[wins.length - 1]; if (w && r.t - w.end <= 3600000) w.end = r.t; else wins.push({ start: r.t, end: r.t }); }
    const span = (w) => `${w.start <= now ? T("now") : this._hh(w.start)}–${this._hh(w.end + 3600000)}`;
    const dayOf = (w) => cap(dayKey(w.start) === today ? T("today") : T("tomorrow"));
    const w1 = wins[0], w2 = wins[1];
    const wNow = wv && wv.now !== null ? this._ut("waves", { w: wv.now }, { w: "height" }) : "";
    const tNow = tide ? (tide.rising ? "▲ " + T("rising") : "▼ " + T("falling")) : "";
    const extra = [wNow, tNow].filter(Boolean).join(" · ");
    const sub = w1 ? dayOf(w1) + (w2 && dayOf(w2) === dayOf(w1) ? ` · + ${span(w2)}` : "") : T("none_today");
    return `<div class="tile ins"><span class="tl">${T("beach")}</span><img class="tic" src="${TILE_ICONS.beach}" alt=""><b class="sm">${w1 ? span(w1) : "–"}</b><span class="ts">${sub}</span>${extra ? `<span class="ts dgl">${extra}</span>` : ""}</div>`;
  }

  // minute-by-minute rain (e.g. Pirate Weather minutely): attribute data or minutely, a list of
  // {time (unix s or ISO), precipIntensity mm/h, precipProbability 0-1}; only fresh lists are used
  _nowcast() {
    const st = this._state(this._config.nowcast);
    if (!st) return null;
    let list = st.attributes.data ?? st.attributes.minutely;
    if (list && !Array.isArray(list) && Array.isArray(list.data)) list = list.data;
    if (!Array.isArray(list)) return null;
    const now = Date.now();
    // a list fetched more than 15 minutes ago is outdated (the sensor is refreshed on demand)
    const t0 = list.length && list[0] && typeof list[0] === "object" ? (typeof list[0].time === "number" ? list[0].time * (list[0].time < 1e12 ? 1000 : 1) : Date.parse(list[0].time ?? list[0].timeISO ?? list[0].datetime)) : NaN;
    if (!Number.isFinite(t0) || t0 < now - 15 * 60000) return null;
    const m = list.slice(0, 180).map((x) => {
      if (!x || typeof x !== "object") return null;
      const t = typeof x.time === "number" ? x.time * (x.time < 1e12 ? 1000 : 1) : Date.parse(x.time ?? x.timeISO ?? x.datetime);
      const i = num(x.precipIntensity) ?? num(x.precip_intensity) ?? num(x.precipitation) ?? num(x.intensity) ?? 0;
      let p = num(x.precipProbability) ?? num(x.precip_probability) ?? num(x.probability) ?? 1;
      if (p > 1) p /= 100;
      return Number.isFinite(t) ? { t, wet: i >= 0.1 && p >= 0.5 } : null;
    }).filter((x) => x && x.t + 60000 > now && x.t < now + 3 * 3600000).sort((a, b) => a.t - b.t);
    if (m.length < 10 || m[0].t > now + 20 * 60000) return null;
    const obs = this._observed();
    // a camera, gauge or light sensor reporting dry right now beats "rain now" of the minute forecast
    let k = 0;
    if (obs && !obs.wet) while (k < m.length && m[k].t < now + 5 * 60000) k++;
    const s = m.findIndex((x, i) => i >= k && x.wet);
    if (s < 0 || m[s].t > now + 60 * 60000) return null;
    let e = s; while (e + 1 < m.length && m[e + 1].wet) e++;
    const open = e === m.length - 1;
    const mins = Math.round((m[e].t + 60000 - Math.max(now, m[s].t)) / 60000);
    const ends = open ? "60+" : String(mins);
    if (m[s].t <= now + 60000) return T(open ? "nc_hour" : "nc_now", { t: this._fmtTime(new Date(m[e].t + 60000)) });
    return T("nc_from", { t: this._fmtTime(new Date(m[s].t)), m: ends });
  }

  // probability used by the day insights: share of models expecting rain when several models are there
  _ppAt(x) {
    const v = this._rainVote(x);
    return v.n >= 2 || v.observed ? Math.round(v.frac * 100) : (num(x.precipitation_probability) || 0);
  }

  // ---------- helpers ----------
  // asset_path: folder under /local with icons/<key>.svg and backgrounds/bg-<key>.svg (e.g. a photorealistic pack); built-in vector pack otherwise
  _iconUrl(name) { const p = this._config.asset_path; return p ? `${p}/icons/${WX_ICONS[name] ? name : "partlycloudy"}.svg?v=${TWC_VERSION}` : iconUrl(name); }
  _bgUrl(name) { const p = this._config.asset_path; return p ? `${p}/backgrounds/bg-${WX_BG[name] ? name : "partlycloudy"}.svg?v=${TWC_VERSION}` : bgUrl(name); }
  _icon(name, size = 28) {
    const fb = NIGHT_FALLBACK[name] && this._config.asset_path ? ` data-fb="${esc(this._iconUrl(NIGHT_FALLBACK[name]))}"` : "";
    return `<img class="wxi" src="${esc(this._iconUrl(name))}" width="${size}" height="${size}" alt=""${fb}>`;
  }
  _tz() { return (this._hass && this._hass.config && this._hass.config.time_zone) || undefined; }
  _fmtTime(d) { return dtf("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: this._tz() }).format(d); }
  _fmtHour(d) { return dtf("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: this._tz() }).format(d).replace(/\D/g, "") + ":00"; }
  _dayName(d) {
    const loc = (INTL_LOCALE[LANG] || LANG) + "-u-nu-latn";
    try { return dtf(loc, { weekday: "short", timeZone: this._tz() }).format(d).replace(/\.$/, ""); }
    catch (e) { return dtf("en-US", { weekday: "short", timeZone: this._tz() }).format(d); }
  }
  _lang() {
    const c = this._config.language;
    const want = c && c !== "auto" ? c : ((this._hass.locale && this._hass.locale.language) || this._hass.language || "en");
    return resolveLang(want);
  }
  _state(id) { return id && this._hass.states[id] ? this._hass.states[id] : null; }
  // attribute of an entity; temperature, wind, pressure and rain of a weather entity in metric units
  _attr(id, a) { const s = this._state(id); return s ? num(this._wx(id)[a]) : null; }
  _wx(id) {
    const s = this._state(id);
    if (!s) return {};
    this._wxc = this._wxc || new WeakMap();
    let r = this._wxc.get(s);
    if (!r) { r = wxMetric(s.attributes || {}, s.attributes || {}); this._wxc.set(s, r); }
    return r;
  }
  // display units: option units (auto = the units of the main weather entity, else Home Assistant's unit system)
  _unitSet() {
    const mode = this._config.units || "auto";
    if (mode === "metric") return { temp: "°C", speed: "km/h", press: "hPa", rain: "mm", dist: "km", height: "m" };
    if (mode === "imperial") return { temp: "°F", speed: "mph", press: "inHg", rain: "in", dist: "mi", height: "ft" };
    const st = this._hass && this._state(this._activeWeather()), a = (st && st.attributes) || {};
    const us = (this._hass && this._hass.config && this._hass.config.unit_system) || {};
    const t = unitKey(a.temperature_unit || us.temperature);
    const sp = { "km/h": "km/h", mph: "mph", "m/s": "m/s", kn: "kn", kt: "kn", knots: "kn", "ft/s": "mph" }[unitKey(a.wind_speed_unit)];
    const pr = { hpa: "hPa", mbar: "mbar", inhg: "inHg", mmhg: "mmHg", psi: "inHg", kpa: "hPa", pa: "hPa", cbar: "hPa" }[unitKey(a.pressure_unit)];
    const imp = /f$/.test(t);
    const mi = unitKey(us.length) === "mi" || unitKey(a.visibility_unit) === "mi";
    return { temp: imp ? "°F" : "°C", speed: sp || (imp ? "mph" : "km/h"), press: pr || (imp ? "inHg" : "hPa"),
      rain: /^in/.test(unitKey(a.precipitation_unit)) || (!a.precipitation_unit && imp) ? "in" : "mm", dist: mi ? "mi" : "km", height: mi ? "ft" : "m" };
  }
  // metric value -> display unit (number); a temperature difference with delta = true
  _cv(kind, v, delta) {
    if (v === null || v === undefined || !Number.isFinite(v)) return null;
    const u = this._u[kind];
    if (kind === "temp" && delta) return u === "°F" ? v * 1.8 : v;
    const f = UNIT_OUT[kind][u];
    return f ? f(v) : v;
  }
  // formatted value in the display unit (no unit); dec overrides the decimals of the unit
  _fv(kind, v, dec, delta) {
    const x = this._cv(kind, v, delta);
    if (x === null) return "–";
    const d = dec ?? UNIT_DEC[this._u[kind]] ?? 0;
    const r = x.toFixed(d);
    return /^-0(\.0+)?$/.test(r) ? r.slice(1) : r;
  }
  // value with its unit: "12 km/h", "0.12 in", "29.92 inHg"
  _fu(kind, v, dec) { return `${this._fv(kind, v, dec)} ${this._u[kind]}`; }
  // degrees without the letter, as everywhere in the card: "31°"
  _deg(v, dec) { return v === null || v === undefined || !Number.isFinite(v) ? "–" : this._fv("temp", v, dec) + "°"; }
  // translation with metric values in vars: values of `kinds` ({var: "rain" | "height" | "dist"}) are shown in the
  // display unit; when that is not metric, the metric unit word of the translation is replaced by the new unit
  _ut(key, vars, kinds, fmt = {}) {
    const out = Object.assign({}, vars), marks = [];
    for (const k in kinds) {
      const kind = kinds[k], u = this._u[kind], conv = UNIT_OUT[kind][u];
      const val = conv ? conv(vars[k]) : vars[k];
      const txt = fmt[k] ? fmt[k](val, u) : (Number.isFinite(val) ? val.toFixed(UNIT_DEC[u] ?? 0) : "–");
      if (!conv) { out[k] = txt; continue; }
      out[k] = trusted("\u0001" + marks.length + "\u0002");
      marks.push({ kind, html: `${esc(txt)} ${esc(u)}` });
    }
    let s = T(key, out);
    marks.forEach((m, i) => {
      const mk = "\u0001" + i + "\u0002", w = UNIT_WORDS[m.kind];
      const after = new RegExp(mk + "\\s*(?:" + w + ")(?![A-Za-z])"), before = new RegExp("(?:" + w + ")\\s*" + mk);
      s = after.test(s) ? s.replace(after, m.html) : before.test(s) ? s.replace(before, m.html) : s.split(mk).join(m.html);
    });
    return s;
  }

  _zone() {
    const z = this._config.climate;
    if (z && z !== "auto" && HEAT_BANDS[z]) return z;
    return climateZone(this._hass && this._hass.config && this._hass.config.latitude);
  }
  _heatFrom() { return HEAT_BANDS[this._zone()][1][0]; }

  // main weather entity, or the first working one from sources when it is unavailable
  _activeWeather() {
    const ok = (id) => { const st = this._hass && this._hass.states[id]; return st && !["unavailable", "unknown"].includes(st.state); };
    const c = this._config;
    if (ok(c.weather)) return c.weather;
    return (c.sources || []).find(ok) || c.weather;
  }

  // numeric state; with a kind ("temp", "speed", "press", "rain", "dist", "height") converted from its unit to metric
  _num(id, kind) {
    const s = this._state(id);
    const v = s ? num(s.state) : null;
    if (v === null || !kind) return v;
    return toMetric(kind, v, s.attributes && s.attributes.unit_of_measurement);
  }

  _localPressure() {
    // station pressure -> sea-level pressure (barometric formula), so it compares with the models
    const p = this._num(this._config.pressure, "press");
    if (p === null) return null;
    const h = num(this._config.elevation) ?? num(this._hass.config && this._hass.config.elevation) ?? 0;
    const t = this._num(this._config.temperature, "temp") ?? this._attr(this._activeWeather(), "temperature") ?? 15;
    const msl = h > 0 ? p * Math.pow(1 - (0.0065 * h) / (t + 0.0065 * h + 273.15), -5.257) : p;
    return msl + (num(this._config.pressure_offset) || 0);
  }

  // ---------- thunderstorm tracking (Blitzortung: distance = nearest strike, updates per strike) ----------
  _trackLightning(first) {
    const id = this._config.lightning_distance;
    if (!id) return;
    this._lhist = this._lhist || [];
    if (first && this._hass.callWS) {
      this._hass.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - 3600000).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false })
        .then((r) => {
          const lu = this._hass.states[id] && this._hass.states[id].attributes.unit_of_measurement;
          const pts = (r[id] || []).map((x) => ({ t: (x.lu || x.lc) * 1000, d: toMetric("dist", x.s, lu) })).filter((x) => x.d !== null);
          const seen = new Set(this._lhist.map((x) => x.t));
          this._lhist = [...pts.filter((x) => !seen.has(x.t)), ...this._lhist].sort((a, b) => a.t - b.t);
          this._queueRender();
        }).catch(() => null);
    }
    const s = this._hass.states[id];
    const d = s ? toMetric("dist", s.state, s.attributes && s.attributes.unit_of_measurement) : null;
    if (d !== null) {
      const t = Date.parse(s.last_changed);
      if (!this._lhist.length || this._lhist[this._lhist.length - 1].t !== t) this._lhist.push({ t, d });
    }
    const cut = Date.now() - 2 * 3600000;
    this._lhist = this._lhist.filter((x) => x.t > cut);
  }

  _stormTrack() {
    const now = Date.now(), pts = (this._lhist || []).filter((x) => x.t > now - 40 * 60000);
    const res = { trend: null, eta: null, until: null };
    // 30/30 rule: indoors until 30 min after the last strike within 10 km
    const near = (this._lhist || []).filter((x) => x.d <= 10 && x.t > now - 30 * 60000);
    if (near.length) res.until = near[near.length - 1].t + 30 * 60000;
    if (pts.length < 3 || pts[pts.length - 1].t - pts[0].t < 6 * 60000) return res;
    const n = pts.length, mx = pts.reduce((a, p) => a + p.t, 0) / n, my = pts.reduce((a, p) => a + p.d, 0) / n;
    const slope = pts.reduce((a, p) => a + (p.t - mx) * (p.d - my), 0) / pts.reduce((a, p) => a + (p.t - mx) ** 2, 0) * 60000; // km per min
    const last = pts[n - 1].d;
    if (slope < -0.15) { res.trend = "approach"; res.eta = Math.min(180, Math.round(last / -slope)); }
    else if (slope > 0.15) res.trend = "away";
    else res.trend = "steady";
    return res;
  }

  // ---------- tropical day insights ----------
  _ahead(hours) {
    const now = Date.now();
    return (this._hourly || []).filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, hours);
  }
  _geo() { const c = this._hass.config || {}; return { lat: num(c.latitude) ?? 0, lon: num(c.longitude) ?? 0 }; }
  _hh(t) { return dtf("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: this._tz() }).format(new Date(t)).replace(/\D/g, ""); }
  _localHour(t) { return parseInt(this._hh(t), 10); }

  _insights(temp, ws) {
    const h = this._ahead(30);
    if (h.length < 6) return "";
    const { lat, lon } = this._geo();
    const a = this._wx(this._activeWeather());
    const hot = this._heatFrom();
    const rows = h.map((x) => {
      const t = Date.parse(x.datetime), elev = sunElevation(t + 1800000, lat, lon);
      const g = irradiance(elev, num(x.cloud_coverage));
      return { t, elev, g, pp: this._ppAt(x), mm: num(x.precipitation) || 0, rh: num(x.humidity), app: num(x.apparent_temperature) ?? num(x.temperature),
        temp: num(x.temperature), wind: num(x.wind_speed) || 0, uv: num(x.uv_index), storm: String(x.condition).startsWith("lightning"),
        asph: asphaltTemp(num(x.temperature) ?? 28, g, num(x.wind_speed) || 0) };
    });
    const tiles = [];

    // 1) paws / asphalt
    const measured = this._num(this._config.solar_radiation);
    const gNow = measured ?? irradiance(sunElevation(Date.now(), lat, lon), num(a.cloud_coverage));
    const asNow = asphaltTemp(temp ?? num(a.temperature) ?? 28, gNow, ws || 0);
    const pl = asNow < 40 ? ["paws_ok", "#4caf50"] : asNow < 52 ? ["paws_hot", "#ff9800"] : ["paws_danger", "#f44336"];
    let pawSub = T(pl[0]);
    if (asNow >= 40) { const ok = rows.find((r) => r.t > Date.now() && r.asph < 40 && r.pp < 50); if (ok) pawSub += ` · ${T("walk_from", { t: this._fmtTime(new Date(ok.t)) })}`; }
    tiles.push(`<div class="tile ins"><span class="tl">${T("paws")}</span><img class="tic" src="${TILE_ICONS.paws}" alt=""><b style="color:${pl[1]}">${this._deg(asNow)}</b><span class="ts">${pawSub}</span></div>`);

    // 2) best time outside: dry, below the hot band, no thunder, 05-22 h local
    // from civil dawn (sun above -6 deg) until 22 h local
    // comfortable outside: after dawn, until 22 h, dry, no thunder, UV below "high" and feels-like a step below the hot band
    // mornings from civil dawn; evenings count after dark too (until 22 h), when the tropics are most comfortable
    // default: feels-like within the "comfortable" band of the climate zone (tropical < 32 deg) and UV below 3 (no sun protection needed)
    const comfy = this._config.best_max_feels ?? HEAT_BANDS[this._zone()][0][0];
    const maxUv = this._config.best_max_uv;
    const good = rows.slice(0, 30).filter((r) => { const lh = this._localHour(r.t); return (lh >= 12 || sunElevation(r.t, lat, lon) > -6) && lh <= 21 && lh >= 4 && r.pp < 30 && !r.storm && (r.app ?? 99) < comfy && (r.uv ?? 0) < maxUv; });
    const wins = [];
    for (const r of good) {
      const w = wins[wins.length - 1];
      if (w && r.t - w.end <= 3600000) w.end = r.t; else wins.push({ start: r.t, end: r.t });
    }
    const dayKey = (t) => dtf("en-CA", { timeZone: this._tz() }).format(new Date(t));
    const today = dayKey(Date.now());
    const cap = (x) => String(x).charAt(0).toUpperCase() + String(x).slice(1);
    const dayOf = (w) => cap(dayKey(w.start) === today ? T("today") : T("tomorrow"));
    const span = (w) => `${w.start <= Date.now() ? T("now") : this._hh(w.start)}–${this._hh(w.end + 3600000)}`;
    // air quality (optional sensors): from "Unhealthy" on there is no good window, "Unhealthy for sensitive groups" adds a note
    const air = this._air();
    const airBad = !!air && air.lvl !== null && air.lvl >= 3, airSens = !!air && air.lvl === 2;
    const w1 = airBad ? null : wins[0], w2 = airBad ? null : wins[1];
    const bestSub = airBad ? T("aq_bad") : w1 ? dayOf(w1) + (w2 ? ` · + ${dayOf(w2) !== dayOf(w1) ? dayOf(w2) + " " : ""}${span(w2)}` : "") : T("none_today");
    tiles.push(`<div class="tile ins"><span class="tl">${T("best_time")}</span><img class="tic" src="${TILE_ICONS.best}" alt=""><b class="sm">${w1 ? span(w1) : "–"}</b><span class="ts">${bestSub}</span>${airSens ? `<span class="ts dgl aqn">${T("aq_sensitive")}</span>` : ""}</div>`);

    // 3) laundry: daylight hours (sun > 12 deg) without rain from now, or tomorrow when it is dark
    const isDay = (r) => r.elev > 12;
    let day = rows.filter((r) => r.t + 3600000 > Date.now());
    let prefix = "";
    if (!day.length || !isDay(day[0])) { const nx = day.findIndex(isDay); day = nx >= 0 ? day.slice(nx) : []; if (nx > 0 && day.length && this._localHour(day[0].t) < 12 && new Date(day[0].t).getDate() !== new Date().getDate()) prefix = T("tomorrow") + " · "; }
    // the current hour uses your own humidity sensor when there is one; rain = more than half of the models expect it (a tie is not rain)
    const rhNow = this._num(this._config.humidity) ?? num(a.humidity);
    const rhOf = (r, i) => (i === 0 && rhNow !== null && r.t <= Date.now() ? rhNow : (r.rh ?? 80));
    let n = 0;
    while (n < day.length && isDay(day[n]) && day[n].pp <= 50 && rhOf(day[n], n) < 92) n++;
    const dayLen = day.findIndex((r) => !isDay(r));
    // drying time: about 1.5 h in sun below 65 % humidity, 2.5 h below 80 %, otherwise 4 h
    const rhRef = n ? rhOf(day[0], 0) : 99;
    const need = rhRef < 65 ? 1.5 : rhRef < 80 ? 2.5 : 4;
    const from = Math.max(Date.now(), day.length ? day[0].t : Date.now());
    const until = n < day.length ? day[n].t : (day.length ? day[day.length - 1].t + 3600000 : from);
    const avail = n ? Math.max(0, (until - from) / 3600000) : 0;
    let lSub, lCol, lMark = "✓";
    if (n && avail >= need && (dayLen === -1 ? n === day.length : n >= dayLen)) { lSub = prefix + T("dries_all_day"); lCol = "#4caf50"; }
    else if (n && avail >= need) { lSub = prefix + T("dries_until", { t: this._fmtTime(new Date(until)) }); lCol = "#ffc107"; }
    else if (n && avail >= 0.5) { lSub = prefix + T("dries_until", { t: this._fmtTime(new Date(until)) }); lCol = "#ff9800"; lMark = "≈"; }
    else if (n && n < day.length) { lSub = prefix + T("rain_from", { t: this._fmtTime(new Date(until)) }); lCol = "#ff9800"; lMark = "≈"; }
    else { lSub = prefix + T("laundry_bad"); lCol = "#f44336"; lMark = "✗"; }
    tiles.push(`<div class="tile ins"><span class="tl">${T("laundry")}</span><img class="tic" src="${TILE_ICONS.laundry}" alt=""><b class="sm" style="color:${lCol}">${lMark}</b><span class="ts">${lSub}</span></div>`);

    // 4) mosquitoes (Aedes). Two parts:
    //    breeding pressure (how many there are): warm 26-32 deg, humid, recent / coming rain = breeding water
    //    biting activity (whether they bite right now): Aedes are day biters with peaks in the hours after
    //    sunrise and before sunset, little activity at night; heat, wind and rain keep them grounded.
    //    The tile shows pressure x activity, so it follows the day instead of staying "high" for 24 h.
    const nx24 = rows.slice(0, 24);
    const tm = nx24.reduce((s2, r) => s2 + (r.temp ?? 28), 0) / nx24.length, rh = nx24.reduce((s2, r) => s2 + (r.rh ?? 75), 0) / nx24.length;
    const rain48 = rows.reduce((s2, r) => s2 + r.mm, 0) + (num((this._daily || [])[0]?.precipitation) || 0);
    let sc = tm >= 26 && tm <= 32 ? 2 : tm >= 22 && tm <= 35 ? 1 : 0;
    sc += rh >= 70 ? 1 : 0; sc += rain48 >= 20 ? 2 : rain48 >= 5 ? 1 : 0;
    // measured breeding pressure (Mosquito Watch: rain of the last 14 days, temperature, humidity) replaces the forecast estimate
    const br = this._breeding();
    if (br) sc = br.sc;
    const now = Date.now();
    const cur = rows.find((r) => r.t <= now && now < r.t + 3600000) || rows[0];
    const eNow = sunElevation(now, lat, lon);
    const actNow = mosquitoActivity(eNow, sunElevation(now + 1800000, lat, lon) > eNow, cur);
    const risk = (sc / 5) * actNow;
    const ml = risk >= 0.6 ? ["uv.high", "#f44336"] : risk >= 0.3 ? ["uv.moderate", "#ffc107"] : ["uv.low", "#4caf50"];
    tiles.push(`<div class="tile ins"><span class="tl">${T("mosquitoes")}</span><img class="tic" src="${TILE_ICONS.mosq}" alt=""><b class="sm" style="color:${ml[1]}">${T(ml[0])}</b><span class="ts">${sc >= 2 ? this._biteText(rows, actNow) : "&nbsp;"}</span>${br ? br.html : ""}${this._dengueLine()}</div>`);

    // 5) beach time (opt-in): daylight, dry, no thunder, UV and waves below the limits, not near low tide
    if (this._config.beach) { const b = this._beachTile(rows, dayKey, today, cap); if (b) tiles.push(b); }

    // 6) flood risk (opt-in): measured rain of the last 24 / 72 h plus the forecast for the next 6 h
    if (this._config.flood) tiles.push(this._floodTile());

    // 7) run / work outside (opt-in): WBGT in the sun now and the next window below the limit
    if (this._config.activity) tiles.push(this._activityTile(h, rows, dayKey, today, cap, air));

    // 8) air quality (opt-in): AQI and / or PM2.5 sensor, US EPA category, 3 h trend, haze note
    if (air) tiles.push(this._airTile(air));

    // 9) sun protection (opt-in): minutes to sunburn for the skin type, UV-safe times, reapply note
    if (this._config.sun_protection) tiles.push(this._sunTile(rows, a, dayKey));

    const cls = ["", "", "", "", "", " five", " six", " seven", " eight", " nine"][tiles.length] || "";
    return `<div class="tiles ins-row${cls}">${tiles.join("")}</div>`;
  }

  // ---------- indoor: mould risk and "open the windows or run the AC?" ----------
  // humidity history of the indoor rooms (last 24 h) as {id: [{t, v}]}; loaded in the background,
  // refreshed every 10 minutes
  _indoorHist() {
    const ids = [...new Set((this._config.indoor || []).map((r) => r.humidity))];
    if (!ids.length || !this._hass.callWS) return null;
    const key = ids.join(","), c = this._ih;
    if (c && c.key === key && (c.busy || Date.now() - c.at < 600000)) return c.res;
    const entry = { key, at: Date.now(), busy: true, res: c && c.key === key ? c.res : null };
    this._ih = entry;
    const start = Date.now() - 24 * 3600000;
    Promise.resolve()
      .then(() => this._hass.callWS({ type: "history/history_during_period", start_time: new Date(start).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false }))
      .then((h) => {
        const res = {};
        for (const id of ids) {
          const rows = h && typeof h === "object" && Array.isArray(h[id]) ? h[id] : [];
          res[id] = rows.map((x) => ({ t: Math.max((num(x && (x.lu ?? x.lc)) ?? 0) * 1000, start), v: num(x && x.s) })).filter((x) => Number.isFinite(x.t)).sort((a, b) => a.t - b.t);
        }
        entry.res = res;
      })
      .catch(() => { entry.res = entry.res || {}; })
      .finally(() => { entry.busy = false; entry.at = Date.now(); if (this._ih === entry) this._queueRender(); });
    return entry.res;
  }

  // hours at or above `lim` and `lim + 10` in the last 24 h from the history (each reading holds until the next)
  _moldHours(pts, lim) {
    if (!pts || !pts.length) return null;
    const now = Date.now();
    let above = 0, high = 0, seen = false;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], end = i + 1 < pts.length ? pts[i + 1].t : now, dur = Math.max(0, end - p.t) / 3600000;
      if (p.v === null || p.v < 0 || p.v > 100) continue;
      seen = true;
      if (p.v >= lim) above += dur;
      if (p.v >= lim + 10) high += dur;
    }
    return seen ? { above, high } : null;
  }

  // tOut / rhOut: the outside values shown in the header (own sensors or the model), dpModel: dew point of the model
  _indoorTile(tOut, rhOut, dpModel, measured) {
    const rooms = this._config.indoor;
    if (!rooms || !rooms.length) return "";
    const lim = this._config.indoor_mold_rh, hist = this._indoorHist();
    const data = rooms.map((r) => {
      const t = this._num(r.temperature, "temp");
      let rh = this._num(r.humidity);
      if (rh !== null && (rh < 0 || rh > 100)) rh = null;
      const st = this._state(r.humidity);
      const name = r.name || (st && st.attributes && st.attributes.friendly_name) || r.humidity;
      const mh = hist ? this._moldHours(hist[r.humidity], lim) : null;
      const lvl = moldLevel(mh ? mh.above : null, mh ? mh.high : 0, rh, lim);
      return { name, t, rh, td: dewPoint(t, rh), hi: heatIndex(t, rh), mh, lvl };
    });
    const ok = data.filter((d) => d.td !== null);
    const mean = (k) => (ok.length ? ok.reduce((s, d) => s + d[k], 0) / ok.length : null);
    const tdIn = mean("td"), hiIn = mean("hi");
    const tdOut = measured && tOut !== null && rhOut !== null ? dewPoint(tOut, rhOut) : dpModel ?? dewPoint(tOut, rhOut);
    const hiOut = heatIndex(tOut, rhOut);
    // airing helps when the outside air is clearly drier (dew point 2 K or more below the inside) and does not
    // feel hotter than inside; not in rain or thunder (fewer than half of the models expect rain)
    const MARGIN = 2;
    const opens = (td, hi, r) => tdIn !== null && td !== null && hi !== null && td <= tdIn - MARGIN && hi <= hiIn + 0.5 && (!r || (r.pp < 50 && !r.storm));
    const now = Date.now();
    const hrs = this._ahead(25).map((x) => {
      const ta = num(x.temperature), rh = num(x.humidity) ?? rhFromDew(ta, num(x.dew_point));
      return { t: Date.parse(x.datetime), td: num(x.dew_point) ?? dewPoint(ta, rh), hi: heatIndex(ta, rh), pp: this._ppAt(x), storm: String(x.condition).startsWith("lightning") };
    });
    const cur = hrs.find((r) => r.t <= now && now < r.t + 3600000);
    const later = hrs.filter((r) => r.t > now);
    let head, col, sub;
    // smoke or haze outside (air sensors): windows stay closed, whatever the dew point says
    const air = this._air(), airPoor = !!air && (air.haze || (air.lvl !== null && air.lvl >= 2));
    if (tdIn === null || tdOut === null) { head = "–"; col = "#888"; sub = "&nbsp;"; }
    else if (airPoor) { head = T("in_closed"); col = "#ff9800"; sub = air.haze ? T("aq_haze") : T("in_air"); }
    else if (opens(tdOut, hiOut, cur)) {
      head = T("in_open"); col = "#4caf50";
      const stop = later.find((r) => !opens(r.td, r.hi, r));
      sub = stop ? T("in_until", { t: this._fmtTime(new Date(stop.t)) }) : later.length >= 12 ? T("in_long") : "&nbsp;";
    } else {
      const humid = tdOut > tdIn, hotter = hiOut !== null && hiOut > hiIn + 0.5;
      const reason = humid ? T("in_humid") : hotter ? T("in_hotter") : null;
      head = humid || hotter ? T("in_closed") : T("in_same");
      col = humid || hotter ? "#ff9800" : "#9e9e9e";
      const parts = [];
      if (reason) parts.push(reason);
      if (humid && data.some((d) => d.rh !== null && d.rh >= 60)) parts.push(T("in_ac"));
      const wins = [];
      for (const r of later) {
        if (!opens(r.td, r.hi, r)) continue;
        const w = wins[wins.length - 1];
        if (w && r.t - w.end <= 3600000) w.end = r.t; else wins.push({ start: r.t, end: r.t });
      }
      if (wins[0]) parts.push(T("in_window", { t: `${this._hh(wins[0].start)}–${this._hh(wins[0].end + 3600000)}` }));
      sub = parts.length ? parts.join(" · ") : "&nbsp;";
    }
    const dew = tdIn !== null && tdOut !== null ? `<span class="ts dgl">${T("in_dew", { o: this._deg(tdOut, 1), i: this._deg(tdIn, 1) })}</span>` : "";
    const roomHtml = data.map((d) => {
      const band = d.lvl === null ? null : MOLD_BANDS[d.lvl];
      const hrsTxt = d.mh ? T("mold_hours", { h: Math.round(d.mh.above), p: Math.round(lim) }) : "";
      return `<div class="room"><span class="rn">${esc(d.name)}</span><span class="rv">${this._deg(d.t, 1)} · ${d.rh === null ? "–" : Math.round(d.rh)} %</span><span class="rv">${T("in_dp", { d: this._deg(d.td, 1) })}</span>`
        + `<span class="rm"><i style="background:${band ? band[1] : "#888"}"></i>${T("mold")}: <b style="color:${band ? band[1] : "#888"}">${band ? T(band[0]) : "–"}</b></span>${hrsTxt ? `<span class="rh">${hrsTxt}</span>` : ""}</div>`;
    }).join("");
    return `<div class="tiles indoor-row"><div class="tile ins indoor"><span class="tl">${T("indoor")}</span><img class="tic" src="${TILE_ICONS.indoor || TILE_ICONS.best}" alt="">`
      + `<b class="sm" style="color:${col}">${head}</b><span class="ts">${sub}</span>${dew}<div class="rooms">${roomHtml}</div></div></div>`;
  }

  // ---------- run / work outside: WBGT ----------
  // WBGT for every forecast hour (Liljegren, see wbgtSun): air temperature, humidity (or dew point), wind
  // (10 m -> 2 m) and the modelled sunlight of the hour (clear-sky irradiance reduced by the cloud cover).
  // The current hour uses your own sensors where they are set (temperature, humidity, solar_radiation).
  _wbgtHours(h) {
    const a = this._wx(this._activeWeather()), { lat, lon } = this._geo();
    const p = num(a.pressure);
    const now = Date.now();
    const tSens = this._num(this._config.temperature, "temp");
    const rhSens = this._num(this._config.humidity);
    const gSens = this._num(this._config.solar_radiation);
    return h.map((x) => {
      const t = Date.parse(x.datetime), cur = t <= now && now < t + 3600000;
      const mid = cur ? now : t + 1800000, elev = sunElevation(mid, lat, lon);
      let ta = num(x.temperature);
      let rh = num(x.humidity) ?? rhFromDew(ta, num(x.dew_point));
      let g = irradiance(elev, num(x.cloud_coverage));
      if (cur) { if (tSens !== null) ta = tSens; if (rhSens !== null && rhSens > 0 && rhSens <= 100) rh = rhSens; if (gSens !== null && gSens >= 0 && gSens < 1500) g = gSens; }
      if (rh === null && ta !== null) rh = rhFromDew(ta, num(a.dew_point));
      const r = ta === null || rh === null ? null : wbgtSun(ta, rh, wind2m(toMs(num(x.wind_speed) ?? 0)), g, elev, p);
      return { t, cur, wbgt: r ? r.wbgt : null };
    });
  }

  _activityTile(h, rows, dayKey, today, cap, air) {
    const lim = this._config.activity_max_wbgt, now = Date.now();
    const wb = this._wbgtHours(h);
    const cur = wb.find((r) => r.cur) || wb[0];
    const v = cur ? cur.wbgt : null;
    const band = wbgtBand(v);
    const fUnit = this._u.temp === "°F";
    const show = (c) => this._deg(c, fUnit ? 0 : 1);
    const limTxt = fUnit ? this._fv("temp", lim) + "°F" : lim + "°C";
    // window: WBGT below the limit, dry (fewer than 30 % of the models expect rain), no thunder, 05-21 h local
    const good = rows.filter((r, i) => {
      const w = wb[i] && wb[i].wbgt, lh = this._localHour(r.t);
      return r.t + 3600000 > now && w !== null && w < lim && r.pp < 30 && !r.storm && lh >= 5 && lh <= 21;
    });
    const wins = [];
    for (const r of good) { const w = wins[wins.length - 1]; if (w && r.t - w.end <= 3600000) w.end = r.t; else wins.push({ start: r.t, end: r.t }); }
    const airBad = !!air && air.lvl !== null && air.lvl >= 3, airSens = !!air && air.lvl === 2;
    const w1 = airBad ? null : wins[0];
    const span = (w) => `${w.start <= now ? T("now") : this._hh(w.start)}–${this._hh(w.end + 3600000)}`;
    const win = w1 ? `${cap(dayKey(w1.start) === today ? T("today") : T("tomorrow"))} ${span(w1)}` : T("none_today");
    const airNote = airBad ? T("aq_bad") : airSens ? T("aq_sensitive") : "";
    const sub = band ? T(band[1]) : "&nbsp;";
    const tip = ` title="${esc(T("wb_under", { w: limTxt }))}"`;
    return `<div class="tile ins act"${tip}><span class="tl">${T("activity")}</span><img class="tic" src="${TILE_ICONS.activity || TILE_ICONS.best}" alt=""><b class="sm" style="color:${band ? band[2] : "#888"}">${v === null ? "–" : show(v)}</b><span class="ts">${sub}</span><span class="ts dgl">${T("wb_under", { w: limTxt })}: ${win}</span>${airNote ? `<span class="ts dgl aqn">${airNote}</span>` : ""}</div>`;
  }

  // ---------- air quality / haze ----------
  // current air from the optional sensors: aqi (any AQI sensor, read as US EPA scale), pm (PM2.5 in ug/m3),
  // lvl = worst US EPA category of both, trend over the last 3 h, haze = particles high and the view hazy
  _air() {
    const c = this._config;
    if (!c.air_quality && !c.pm25) return null;
    const rd = (id, max) => { const v = this._num(id); return v !== null && v >= 0 && v <= max ? v : null; };
    const aqi = rd(c.air_quality, 1000);
    let pm = rd(c.pm25, 5000);
    if (pm !== null) { const st = this._state(c.pm25); if (/^mg\s*\/\s*m/i.test(String(st && st.attributes && st.attributes.unit_of_measurement || ""))) pm *= 1000; }
    const pmAqi = pm25Aqi(pm);
    const lv = [aqiLevel(aqi), aqiLevel(pmAqi)].filter((x) => x !== null);
    const lvl = lv.length ? Math.max(...lv) : null;
    // trend: the main value (AQI sensor, else PM2.5 as AQI) now against 3 h ago; 10 AQI points count as a change
    const byAqi = aqi !== null, id = byAqi ? c.air_quality : c.pm25, now = byAqi ? aqi : pmAqi;
    let trend = null;
    if (now !== null && this._hass.callApi) {
      const pts = this._history(id, 180);
      const first = pts && pts.length ? pts[0].v : null;
      const unitK = !byAqi && /^mg/i.test(String((this._state(id) || { attributes: {} }).attributes.unit_of_measurement || "")) ? 1000 : 1;
      const then = first === null ? null : byAqi ? (first >= 0 && first <= 1000 ? first : null) : pm25Aqi(first * unitK);
      if (then !== null) trend = now - then >= 10 ? "rising" : then - now >= 10 ? "falling" : "steady";
    }
    // haze: PM2.5 in "Unhealthy for sensitive groups" or worse (or the AQI there when only an AQI is set)
    // and the weather reports fog / haze or visibility of 5 km or less
    const wid = this._activeWeather(), wst = this._state(wid);
    const cond = String(wst ? wst.state : "").toLowerCase();
    const vis = num(this._wx(wid).visibility);
    const dirty = pmAqi !== null ? pmAqi >= 101 : aqi !== null && aqi >= 101;
    const haze = dirty && (/^(fog|hazy|haze|smoke|smoky|dust)$/.test(cond) || (vis !== null && vis >= 0 && vis <= 5));
    return { aqi, pm, pmAqi, lvl, trend, haze };
  }

  _airTile(a) {
    const band = a.lvl === null ? null : AQI_BANDS[a.lvl];
    const col = band ? band[2] : "#888";
    const head = a.aqi !== null ? `AQI ${Math.round(a.aqi)}` : a.pm !== null ? `${a.pm < 100 ? a.pm.toFixed(1) : Math.round(a.pm)}&nbsp;µg/m³` : "–";
    const lines = [];
    if (a.aqi !== null && a.pm !== null) lines.push(`PM2.5 ${a.pm < 100 ? a.pm.toFixed(1) : Math.round(a.pm)}&nbsp;µg/m³`);
    else if (a.aqi === null && a.pmAqi !== null) lines.push(`AQI ${a.pmAqi}`);
    if (a.trend) lines.push(`${{ rising: "↑", falling: "↓", steady: "→" }[a.trend]} ${T("trend." + a.trend)} · 3 h`);
    const tip = band ? ` title="${esc(T(band[1]))}"` : "";
    return `<div class="tile ins air"${tip}><span class="tl">${T("air")}</span><img class="tic" src="${TILE_ICONS.air || TILE_ICONS.best}" alt=""><b class="sm" style="color:${col}">${head}</b><span class="ts">${band ? T(band[1]) : "&nbsp;"}</span>`
      + `${lines.length ? `<span class="ts dgl">${lines.join(" · ")}</span>` : ""}${a.haze ? `<span class="ts dgl aqh">${T("aq_haze")}</span>` : ""}</div>`;
  }

  // ---------- sun protection ----------
  // UV now: the weather entity's uv_index, else the current forecast hour; null when neither reports UV
  _sunTile(rows, a, dayKey) {
    const now = Date.now(), skin = this._config.skin_type;
    const cur = rows.find((r) => r.t <= now && now < r.t + 3600000);
    const ua = num(a.uv_index);
    const uvNow = ua !== null && ua >= 0 && ua <= 25 ? ua : cur && cur.uv !== null && cur.uv >= 0 && cur.uv <= 25 ? cur.uv : null;
    const fc = uvSafeTimes(rows.filter((r) => r.uv === null || (r.uv >= 0 && r.uv <= 25)), now, dayKey);
    const st = { s: SKIN_ROMAN[skin - 1] };
    const tip = ` title="${esc(T("sp_tip", st))}"`;
    const ic = `<img class="tic" src="${TILE_ICONS.sun || TILE_ICONS.best}" alt="">`;
    if (uvNow === null && !fc) return `<div class="tile ins sun"${tip}><span class="tl">${T("sp_title")}</span>${ic}<b class="sm" style="color:#888">–</b><span class="ts">${T("sp_no_uv")}</span></div>`;
    const m = burnMinutes(uvNow, skin);
    const lvl = uvLevel(uvNow);
    let head, sub;
    if (uvNow === null) { head = "–"; sub = T("sp_no_now"); }
    else if (m === null) { head = T("sp_none"); sub = T("sp_uvskin", { u: uvNow.toFixed(1), s: st.s }); }
    else {
      const d = m > 300 ? "> " + T("sp_hrs", { h: 5 }) : m >= 90 ? "≈ " + T("sp_hrs", { h: (Math.round(m / 30) / 2).toFixed(1) }) : "≈ " + T("sp_min", { m: Math.max(1, Math.round(m)) });
      head = d; sub = `${T("sp_burn", st)} · UV ${uvNow.toFixed(1)}`;
    }
    let safe;
    if (!fc) safe = T("sp_no_fc");
    else if (fc.low) safe = T("sp_low");
    else {
      const pre = fc.day === "tomorrow" ? `${String(T("tomorrow")).charAt(0).toUpperCase() + String(T("tomorrow")).slice(1)}: ` : "";
      const b = this._fmtTime(new Date(fc.until));
      safe = pre + (fc.nowIn ? T("sp_after", { b }) : T("sp_safe", { a: this._fmtTime(new Date(fc.from)), b }));
    }
    const needs = (uvNow !== null && uvNow >= 3) || (fc && !fc.low && fc.day === "today");
    return `<div class="tile ins sun"${tip}><span class="tl">${T("sp_title")}</span>${ic}<b class="sm" style="color:${uvNow === null ? "#888" : m === null ? "#4caf50" : lvl.c}">${head}</b><span class="ts">${sub}</span>`
      + `<span class="ts dgl">${safe}</span>${needs ? `<span class="ts dgl spr">${T("sp_reapply")}</span>` : ""}</div>`;
  }

  // ---------- heavy rain / flood risk ----------
  // measured rain of the last 72 h from the rain gauge (rain_rate) as pieces {t, mm, dur}: recorder long-term
  // statistics (hourly mean of a rate sensor in mm/h, hourly change of an accumulating sensor in mm), the time
  // after the last statistic from the state history. Loaded in the background, refreshed every 10 minutes.
  _rainHist() {
    const id = this._config.rain_rate;
    if (!id || !this._hass.callWS) return null;
    const c = this._rh;
    if (c && c.id === id && (c.busy || Date.now() - c.at < 600000)) return c.res;
    const entry = { id, at: Date.now(), busy: true, res: c && c.id === id ? c.res : null };
    this._rh = entry;
    this._loadRain(id)
      .then((res) => { entry.res = res; })
      .catch(() => { entry.res = entry.res || { pieces: [] }; })
      .finally(() => { entry.busy = false; entry.at = Date.now(); if (this._rh === entry) this._queueRender(); });
    return entry.res;
  }

  async _loadRain(id) {
    const now = Date.now(), start = now - 72 * 3600000;
    const ws = (msg) => Promise.resolve().then(() => this._hass.callWS(msg)).catch(() => null);
    const meta = await ws({ type: "recorder/get_statistics_metadata", statistic_ids: [id] });
    const m = Array.isArray(meta) ? meta.find((x) => x && x.statistic_id === id) : null;
    const st = this._hass.states[id], a = (st && st.attributes) || {};
    const unit = String((m && m.statistics_unit_of_measurement) || a.unit_of_measurement || "mm");
    const rate = /\/\s*h$|per hour/i.test(unit) || a.device_class === "precipitation_intensity";
    const k = UNIT_IN.rain(1, unitKey(unit)); // inches or cm -> mm
    const pieces = [];
    let statEnd = start;
    if (m && (rate ? m.has_mean !== false : m.has_sum !== false)) {
      const r = await ws({ type: "recorder/statistics_during_period", start_time: new Date(start).toISOString(), statistic_ids: [id], period: "hour", types: [rate ? "mean" : "change"] });
      const rows = r && Array.isArray(r[id]) ? r[id] : [];
      for (const row of rows) {
        if (!row || typeof row !== "object") continue;
        const t = typeof row.start === "number" ? row.start : Date.parse(row.start);
        const v = num(rate ? row.mean : row.change);
        if (!Number.isFinite(t) || t < start - 3600000 || t > now || v === null) continue;
        pieces.push({ t, mm: Math.max(0, v) * k, dur: 3600000 });
        statEnd = Math.max(statEnd, t + 3600000);
      }
    }
    // the rest (the running hour, or everything without long-term statistics) from the state history
    if (statEnd < now - 60000) {
      const h = await ws({ type: "history/history_during_period", start_time: new Date(statEnd).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false });
      const pts = (h && Array.isArray(h[id]) ? h[id] : []).map((x) => ({ t: Math.max(num(x && (x.lu ?? x.lc)) * 1000, statEnd), v: num(x && x.s) })).filter((x) => Number.isFinite(x.t));
      pts.push({ t: now, v: null, end: true });
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1], dur = q.t - p.t;
        if (dur <= 0 || p.v === null) continue;
        if (rate) pieces.push({ t: p.t, mm: Math.max(0, p.v) * k * dur / 3600000, dur });
        else if (!q.end && q.v !== null) pieces.push({ t: p.t, mm: (q.v >= p.v ? q.v - p.v : Math.max(q.v, 0)) * k, dur }); // a total that was reset in between
        else pieces.push({ t: p.t, mm: 0, dur }); // the time since the last reading of a total: no rise seen
      }
    }
    return { pieces };
  }

  // measured rain and covered hours since `hours` ago
  _rainSince(pieces, hours) {
    const from = Date.now() - hours * 3600000;
    let mm = 0, cov = 0;
    for (const p of pieces) {
      if (p.t + p.dur <= from) continue;
      const part = p.t >= from ? 1 : (p.t + p.dur - from) / p.dur;
      mm += p.mm * part; cov += p.dur * part;
    }
    return { mm, h: Math.min(hours, Math.round(cov / 3600000)) };
  }

  _floodTile() {
    const c = this._config, heavy = c.flood_heavy_mm, very = c.flood_very_heavy_mm, now = Date.now();
    // forecast: rain of the next 6 h (per hour the median of all sources with rain_consensus), the running hour pro rata
    let f6 = 0;
    for (const x of this._ahead(7)) {
      const t = Date.parse(x.datetime), from = Math.max(t, now), to = Math.min(t + 3600000, now + 6 * 3600000);
      if (!(to > from)) continue;
      const mm = num(this._rainVote(x).mm);
      if (mm !== null && mm > 0) f6 += mm * (to - from) / 3600000;
    }
    // measured: only while the gauge is online (an offline gauge has gaps that look like dry hours)
    const id = c.rain_rate, st = this._state(id);
    const live = !!st && num(st.state) !== null;
    let d24 = null, d72 = null, note = "";
    if (live) {
      const rh = this._rainHist();
      if (rh && Array.isArray(rh.pieces)) {
        const a = this._rainSince(rh.pieces, 24), b = this._rainSince(rh.pieces, 72);
        if (a.h >= 1) { d24 = a; d72 = b; } else note = T("fl_fc_only");
      }
    } else note = id && st ? T("fl_offline") : T("fl_fc_only");
    const m24 = d24 ? d24.mm : 0, load = m24 + f6;
    const sat = !!d72 && d72.mm >= very;
    const lvl = load >= very || (sat && load >= heavy) ? 3 : load >= heavy || (sat && f6 >= 0.3 * heavy) ? 2 : sat || load >= heavy / 2 ? 1 : 0;
    const look = [["uv.low", "#4caf50"], ["uv.moderate", "#ffc107"], ["uv.high", "#ff9800"], ["uv.very_high", "#f44336"]][lvl];
    // amounts: mm with one decimal below 10, whole mm above; inches with two decimals
    const amt = (v, u) => (u === "in" ? (v < 0.005 ? "0" : v.toFixed(2)) : v < 0.05 ? "0" : v < 9.95 ? v.toFixed(1) : String(Math.round(v)));
    const R = { m: "rain" }, F = { m: amt };
    const status = sat ? T("fl_saturated") : load >= very ? T("fl_very_heavy") : load >= heavy ? T("fl_heavy") : "";
    const sub = [status, d24 ? this._ut("fl_past", { m: d24.mm, h: d24.h }, R, F) : "", this._ut("fl_next", { m: f6 }, R, F)].filter(Boolean).join(" · ");
    const line2 = d72 && d72.h > d24.h ? this._ut("fl_past", { m: d72.mm, h: d72.h }, R, F) : note;
    const thr = (v, u) => (u === "in" ? v.toFixed(1) : String(Math.round(v * 10) / 10));
    const tip = ` title="${esc(this._ut("fl_thresholds", { a: heavy, b: very }, { a: "rain", b: "rain" }, { a: thr, b: thr }))}"`;
    return `<div class="tile ins fld"${tip}><span class="tl">${T("flood")}</span><img class="tic" src="${TILE_ICONS.flood}" alt=""><b class="sm" style="color:${look[1]}">${T(look[0])}</b><span class="ts">${sub}</span>${line2 ? `<span class="ts dgl">${line2}</span>` : ""}</div>`;
  }

  // Aedes biting peaks from the forecast hours: the sun-based peak window now, or the next one
  _biteText(rows, actNow) {
    if (actNow >= 0.9) return T("bites_now");
    const now = Date.now(), { lat, lon } = this._geo();
    const act = rows.map((r) => mosquitoActivity(r.elev, sunElevation(r.t + 3600000, lat, lon) > r.elev, null));
    const i = rows.findIndex((r, k) => r.t > now && act[k] >= 0.9);
    if (i < 0) return "&nbsp;";
    let j = i;
    while (j + 1 < rows.length && act[j + 1] >= 0.9) j++;
    const ymd = (t) => dtf("en-CA", { timeZone: this._tz() }).format(new Date(t));
    const day = ymd(rows[i].t) !== ymd(now) ? `${T("tomorrow")} ` : "";
    return T("next_peak", { t: trusted(`${day}${this._hh(rows[i].t)}–${this._hh(rows[j].t + 3600000)}`) });
  }

  _lightning() {
    const c = this._config;
    if (!c.lightning_distance && !c.lightning_counter) return null;
    const d = this._num(c.lightning_distance, "dist"), n = this._num(c.lightning_counter), az = this._num(c.lightning_azimuth);
    const active = d !== null && (n === null || n > 0);
    return { active, d, n: n || 0, az, near: active && d <= (num(c.lightning_alert_km) || 15) };
  }

  // ---- official weather warnings -------------------------------------------------
  // alerts: list of entity ids; the word "auto" adds every CAP alert sensor
  // (an entity with "severity" plus "geocodes" or "identifier", e.g. the CAP Alerts integration)
  // looking through all entities is slow and hass changes several times a second: a new look every 10 s is enough
  _autoAlertIds() {
    const c = this._aids, now = Date.now();
    if (c && now - c.at >= 0 && now - c.at < 10000) return c.ids;
    const ids = Object.entries(this._hass.states).filter(([, st]) => { const at = st.attributes; return at && at.severity !== undefined && (at.geocodes !== undefined || at.identifier !== undefined); }).map(([id]) => id);
    this._aids = { at: now, ids };
    return ids;
  }
  _alertIds() {
    const c = this._config;
    if (!c.alerts || !c.alerts.length || !this._hass) return [];
    const out = [];
    for (const a of c.alerts) {
      if (a === "auto") {
        for (const id of this._autoAlertIds()) if (!out.includes(id)) out.push(id);
      } else if (!out.includes(a)) out.push(a);
    }
    return out;
  }

  _alerts() {
    const c = this._config;
    const now = Date.now();
    const minRank = ALERT_RANK[String(c.alert_min_severity || "minor").toLowerCase()] || 1;
    const areas = (c.alert_areas || []).map((x) => String(x).toLowerCase());
    const pick = (at, ...keys) => { for (const k of keys) if (at[k] !== undefined && at[k] !== null && at[k] !== "") return at[k]; return null; };
    const time = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? t : null; };
    const list = [];
    for (const id of this._alertIds()) {
      const st = this._state(id);
      if (!st) continue;
      const at = st.attributes || {};
      const domain = id.split(".")[0];
      const state = String(st.state).toLowerCase();
      if (["unavailable", "unknown", "off", "none", "no", "0", "", "inactive", "expired", "cancel"].includes(state) && domain !== "event") continue;
      if (domain === "event") {
        // feed / event entities: the state is the time of the last event
        const t = time(st.state);
        if (t === null || now - t > (num(c.alert_max_age) || 24) * 3600000) continue;
      }
      if (String(pick(at, "status") || "actual").toLowerCase() !== "actual") continue;
      if (String(pick(at, "msg_type", "msgType", "phase") || "").toLowerCase() === "cancel") continue;
      const expires = time(pick(at, "expires", "expires_at", "ends", "end", "end_time"));
      if (expires !== null && expires < now) continue;
      const onset = time(pick(at, "onset", "effective", "start", "start_time"));
      // area filter only for entities that say where they apply
      const geo = at.geocodes ? JSON.stringify(at.geocodes).toLowerCase() : "";
      const areaTxt = String(pick(at, "areaDesc", "area_desc", "area", "areas") || "").toLowerCase();
      if (areas.length && (geo || areaTxt) && !areas.some((a) => geo.includes(a) || areaTxt.includes(a))) continue;
      let sev = String(pick(at, "severity", "awareness_level") || "").toLowerCase();
      if (/4|red|extreme/.test(sev)) sev = "extreme"; else if (/3|orange|severe/.test(sev)) sev = "severe"; else if (/2|yellow|moderate/.test(sev)) sev = "moderate"; else sev = "minor";
      if (ALERT_RANK[sev] < minRank) continue;
      const title = pick(at, "headline", "event", "title") || (domain === "sensor" && isNaN(parseFloat(st.state)) ? st.state : null) || at.friendly_name || T("warning");
      list.push({
        id, sev, title: String(title),
        event: String(pick(at, "event", "title") || ""),
        text: String(pick(at, "description", "summary", "content") || ""),
        instruction: String(pick(at, "instruction") || ""),
        link: pick(at, "web", "link", "url"),
        sender: pick(at, "sender_name", "senderName", "sender"),
        expires, onset,
        when: time(pick(at, "sent", "published")) || time(st.state) || Date.parse(st.last_changed),
      });
    }
    // drop feed items that repeat a structured CAP alert with the same event name
    const capEvents = new Set(list.filter((a) => !a.id.startsWith("event.")).map((a) => a.event.toLowerCase()).filter(Boolean));
    const out = list.filter((a) => !(a.id.startsWith("event.") && capEvents.has(a.title.toLowerCase())));
    out.sort((a, b) => ALERT_RANK[b.sev] - ALERT_RANK[a.sev] || b.when - a.when);
    return out;
  }

  _fmtWhen(t) {
    const d = new Date(t);
    const sameDay = this._dayKey(d) === this._dayKey(new Date());
    return (sameDay ? "" : this._dayName(d) + " ") + this._fmtTime(d);
  }
  _dayKey(d) { return dtf("en-CA", { timeZone: this._tz() }).format(d); }

  _alertBanner() {
    const all = this._alerts();
    if (!all.length) return "";
    const tri = (cls) => `<svg class="atri ${cls}" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 2.5 1.5 21h21L12 2.5z" fill="currentColor" opacity=".22"/><path d="M12 2.5 1.5 21h21L12 2.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="11" y="9" width="2" height="6.5" rx="1" fill="currentColor"/><circle cx="12" cy="18" r="1.2" fill="currentColor"/></svg>`;
    const top = all[0];
    const sevLabel = (a) => T("sev_" + a.sev);
    const meta = (a) => [sevLabel(a), a.expires ? T("valid_until", { t: this._fmtWhen(a.expires) }) : (a.onset && a.onset > Date.now() ? "▸ " + this._fmtWhen(a.onset) : this._fmtWhen(a.when))].filter(Boolean).join(" · ");
    const open = !!this._alertOpen;
    const details = open ? `<div class="adet">${all.map((a, i) => `
        <div class="aitem">
          ${i > 0 || all.length > 1 ? `<div class="ahead"><span class="adot ${a.sev}"></span><b>${esc(a.title)}</b><small>${esc(meta(a))}</small></div>` : ""}
          ${a.text ? `<p>${esc(a.text.length > 700 ? a.text.slice(0, 700) + " …" : a.text).replace(/\n+/g, "<br>")}</p>` : ""}
          ${a.instruction ? `<p class="ainst">${esc(a.instruction)}</p>` : ""}
          <div class="asrc">${a.sender ? esc(a.sender) : ""}${a.link && /^https?:/i.test(a.link) ? `${a.sender ? " · " : ""}<a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">${T("details")} ↗</a>` : ""}</div>
        </div>`).join("")}</div>` : "";
    return `<div class="alert wx ${top.sev}${open ? " open" : ""}" data-alert="1" role="button" tabindex="0">
        <div class="arow">${tri(top.sev)}<span class="atxt"><b>${esc(top.title)}</b><small>${esc(meta(top))}</small></span>${all.length > 1 ? `<em class="amore">${T("more_alerts", { n: all.length - 1 })}</em>` : ""}<i class="achev">${open ? "▴" : "▾"}</i></div>
        ${details}
      </div>`;
  }

  _cyclone() {
    const s = this._state(this._config.cyclone);
    if (!s || ["unknown", "unavailable", "none", "", "None"].includes(s.state)) return null;
    const a = s.attributes || {};
    const dist = num(a.distance_km ?? a.distance ?? a.distance_to_home_km);
    return { name: s.state, dist, near: dist === null ? false : dist <= (num(this._config.cyclone_alert_km) || 400) };
  }

  _pressureTrend() {
    const t = this._num(this._config.pressure_trend, "press");
    if (t === null) return null;
    let label = T("trend.steady"), arrow = "▶";
    if (t <= -3) { label = T("trend.falling_fast"); arrow = "▼"; } else if (t < -0.5) { label = T("trend.falling"); arrow = "▼"; }
    else if (t >= 3) { label = T("trend.rising_fast"); arrow = "▲"; } else if (t > 0.5) { label = T("trend.rising"); arrow = "▲"; }
    return { t, label, arrow };
  }

  async _ensureRadar() {
    if (this._radarEl || !this._config.radar_card || this._radarLoading) return;
    this._radarLoading = true;
    try {
      const helpers = await window.loadCardHelpers();
      const el = await helpers.createCardElement(this._config.radar_card);
      el.hass = this._hass;
      this._radarEl = el;
      if (this._root) this._root.radar.appendChild(el);
    } catch (e) {
      if (this._root) this._root.radar.innerHTML = `<div class="empty">${T("radar_error")}</div>`;
    }
    this._radarLoading = false;
  }

  // true when the sun is down at time t (sunrise/sunset of today repeated daily; fine for a 48 h forecast)
  _nightAt(t) {
    const s = this._state(this._config.sun);
    if (!s) return false;
    const r = Date.parse(s.attributes.next_rising), st = Date.parse(s.attributes.next_setting);
    if (isNaN(r) || isNaN(st)) return false;
    const D = 86400000, mod = (x) => ((x % D) + D) % D;
    return mod(t - st) < mod(r - st);
  }

  _sunInfo() {
    const s = this._state(this._config.sun);
    const now = Date.now();
    if (!s) return { frac: 0.5, up: true, rise: null, set: null, elev: 45 };
    const nr = Date.parse(s.attributes.next_rising), ns = Date.parse(s.attributes.next_setting);
    const up = s.state === "above_horizon";
    let rise, set;
    if (up) { set = ns; rise = nr - 86400000; if (rise > set) rise -= 86400000; }
    else { rise = nr; set = ns; if (set > rise) set -= 86400000; }
    const frac = up ? clamp((now - rise) / (set - rise), 0, 1) : clamp((now - set) / (rise - set), 0, 1);
    return { frac, up, rise: up ? rise : nr, set: up ? set : ns, elev: num(s.attributes.elevation) };
  }

  // hours of the main forecast grouped by local day, once per forecast
  _hoursByDay() {
    const h = this._hourly, tz = this._tz();
    if (this._hbd && this._hbd.h === h && this._hbd.tz === tz) return this._hbd.m;
    const m = new Map();
    for (const x of h || []) {
      const t = new Date(Date.parse(x.datetime));
      if (isNaN(t)) continue;
      const k = this._dayKey(t);
      if (m.has(k)) m.get(k).push(x); else m.set(k, [x]);
    }
    this._hbd = { h, tz, m };
    return m;
  }

  _dayIcon(day) {
    // daily icon from real hourly data of that local day (max rain rate, max feels-like)
    const hrs = this._hoursByDay().get(this._dayKey(new Date(Date.parse(day.datetime)))) || [];
    const rate = hrs.length ? Math.max(...hrs.map((h) => num(h.precipitation) || 0)) : 0;
    // beyond the hourly horizon the daily feels-like maximum (Pirate Weather 1.10+) is used
    const feels = hrs.length ? Math.max(...hrs.map((h) => num(h.apparent_temperature) || 0)) : (num(day.apparent_temperature) || 0);
    return resolveWeatherIcon(day.condition, { precipitationRate: rate, uvIndex: num(day.uv_index) || 0, apparentTemp: feels, windSpeed: num(day.wind_speed) || 0, tropicalMode: this._config.tropical_mode, heatFrom: this._heatFrom() });
  }

  _tideNow() {
    const s = this._state(this._config.tide);
    if (!s || !Array.isArray(s.attributes.predictions)) return null;
    const tu = s.attributes.unit_of_measurement || s.attributes.height_unit || s.attributes.unit;
    const p = s.attributes.predictions.map((x) => ({ t: Date.parse(x.time), h: toMetric("height", x.height, tu), type: x.type })).filter((x) => x.h !== null).sort((a, b) => a.t - b.t);
    const now = Date.now();
    // Sources often start their list at the next extreme (or at midnight UTC), so there may be no
    // extreme before "now". Mirror the first known half cycle backwards: the tide before the first
    // listed one has the type and height of the second, half a cycle earlier.
    if (p.length >= 2 && p[0].t > now && p[0].type !== p[1].type) {
      p.unshift({ t: p[0].t - (p[1].t - p[0].t), h: p[1].h, type: p[1].type, est: true });
    }
    const i = p.findIndex((x) => x.t > now);
    if (i <= 0) return null;
    const heightAt = (t) => {
      const j = p.findIndex((x) => x.t > t);
      if (j <= 0) return null;
      const a = p[j - 1], b = p[j];
      const f = (t - a.t) / (b.t - a.t);
      return a.h + (b.h - a.h) * (1 - Math.cos(Math.PI * f)) / 2;
    };
    const next = p[i];
    const nextOther = p[i + 1];
    return { p, now: heightAt(now), rising: next.type === "high", next, nextOther, heightAt };
  }

  // ---------- building blocks ----------
  _rainOutlook(hourly) {
    if (!hourly || !hourly.length) return { text: T("loading"), cls: "", icon: "cloudy" };
    const now = Date.now();
    const h = hourly.filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, 24);
    const votes = h.map((x) => this._rainVote(x));
    if (this._config.rain_consensus !== false && votes.length && Math.max(...votes.map((v) => v.n)) >= 2) {
      const at = (i) => this._fmtHour(new Date(Date.parse(h[i].datetime)));
      const m = Math.max(...votes.map((v) => v.n));
      const start = votes.slice(0, 12).findIndex((v) => v.frac >= 0.5);
      if (start === -1) {
        const poss = votes.slice(0, 12).findIndex((v) => v.votes >= 1);
        if (poss === -1) return { text: T("no_rain", { p: Math.round(Math.max(...votes.slice(0, 12).map((v) => v.frac * 100))) }), cls: "ok", icon: "partlycloudy" };
        const most = Math.max(...votes.slice(0, 12).map((v) => v.votes));
        return { text: `${T("showers_possible", { t: at(poss) })} · ${T("models_agree", { n: most, m })}`, cls: "ok", icon: "partlycloudy" };
      }
      const end = votes.findIndex((v, i) => i > start && v.frac < 0.5);
      const win = end === -1 ? votes.slice(start) : votes.slice(start, end);
      const most = Math.max(...win.map((v) => v.votes));
      const mm = win.reduce((a, v) => a + v.mm, 0);
      const lead = start === 0 ? T("rain_now") : T("rain_from", { t: at(start) });
      const t1 = end === -1 ? T("beyond_24h") : T("approx", { t: at(end) });
      const maxRate = Math.max(...win.map((v) => v.mm));
      const thunder = win.some((v) => v.thunder);
      const ic = this._config.tropical_mode && maxRate >= 12 ? "tropical-monsoon" : (thunder ? "lightning-rainy" : (most / m >= 0.75 ? "pouring" : "rainy"));
      return { text: `${lead} · ${T("until", { t: t1 })} · ${T("models_agree", { n: most, m })} · ${this._fu("rain", mm)}`, cls: most / m >= 0.75 ? "warn" : "info", icon: ic };
    }
    const obs = this._observed();
    const dry = !obs && this._gaugeDry();
    const p = h.map((x) => (obs && this._isNowHour(x) ? (obs.wet ? 100 : 0) : dry && this._isNowHour(x) ? 0 : (num(x.precipitation_probability) || 0)));
    const start = p.slice(0, 12).findIndex((v) => v >= 50);
    if (start === -1) {
      const mx = Math.max(...p.slice(0, 12));
      return { text: T("no_rain", { p: Math.round(mx) }), cls: "ok", icon: "partlycloudy" };
    }
    let end = p.findIndex((v, i) => i > start && v < 40);
    const hh = end === -1 ? h : h.slice(0, end);
    const peak = Math.max(...p.slice(0, hh.length));
    const mm = hh.reduce((s, x) => s + (num(x.precipitation) || 0), 0);
    const t0 = this._fmtHour(new Date(Date.parse(h[start].datetime)));
    const t1 = end === -1 ? T("beyond_24h") : T("approx", { t: this._fmtHour(new Date(Date.parse(h[end].datetime))) });
    const lead = start === 0 ? T("rain_now") : T("rain_from", { t: t0 });
    const maxRate = Math.max(...hh.map((r) => num(r.precipitation) || 0));
    const thunder = hh.some((r) => String(r.condition).startsWith("lightning"));
    const ic = this._config.tropical_mode && maxRate >= 12 ? "tropical-monsoon" : (thunder ? "lightning-rainy" : (peak >= 80 ? "pouring" : "rainy"));
    return { text: `${lead} · ${T("until", { t: t1 })} · ${T("peak", { p: Math.round(peak) })} · ${this._fu("rain", mm)}`, cls: peak >= 80 ? "warn" : "info", icon: ic };
  }

  _consensus() {
    // values are compared in metric units and shown in the display units
    const u = this._u;
    const metrics = [
      { k: "temperature", label: T("temperature"), kind: "temp", unit: "°", dec: 1 },
      { k: "wind_speed", label: T("wind"), kind: "speed", unit: " " + u.speed, dec: u.speed === "m/s" ? 1 : 0 },
      { k: "humidity", label: T("humidity"), kind: null, unit: " %", dec: 0 },
      { k: "pressure", label: T("pressure"), kind: "press", unit: " " + u.press, dec: UNIT_DEC[u.press] ?? 0 },
    ];
    const show = (m, v, delta) => (m.kind ? this._fv(m.kind, v, m.dec, delta) : v.toFixed(m.dec));
    const srcs = this._config.sources.map((id) => ({ id, s: this._state(id) })).filter((x) => x.s);
    const short = (id) => { const s = this._state(id); const a = (s && s.attributes.attribution) || id; if (/pirate/i.test(a + id)) return "Pirate"; if (/openweather/i.test(a + id)) return "OWM"; if (/met\.no/i.test(a)) return "Met.no"; if (/tmd|thai meteorological/i.test(a + id)) return "TMD"; return (s && s.attributes.friendly_name) || id; };
    const local = { temperature: this._num(this._config.temperature, "temp"), humidity: this._num(this._config.humidity), pressure: this._localPressure() };
    const tolerance = { temperature: 1.5, wind_speed: 5, humidity: 8, pressure: 2 };
    return metrics.map((m) => {
      const vals = srcs.map((x) => ({ n: short(x.id), v: num(this._wx(x.id)[m.k]) })).filter((x) => x.v !== null);
      const all = vals.map((x) => x.v);
      if (local[m.k] != null) all.push(local[m.k]);
      if (!all.length) return null;
      const lo = Math.min(...all), hi = Math.max(...all);
      const spread = hi - lo;
      const med = median(vals.map((x) => x.v));
      const agree = spread <= tolerance[m.k];
      const pad = Math.max(spread * 0.15, tolerance[m.k] * 0.5);
      const a = lo - pad, b = hi + pad;
      const pos = (v) => ((v - a) / (b - a)) * 100;
      // labels are placed in three lanes (below, above, lower) so that close values never overlap;
      // the gold local label always takes the lane above the line
      // models with (almost) the same value share one dot and one label, e.g. "OWM · TMD"
      const sorted = [];
      vals.map((x) => ({ ...x, p: pos(x.v) })).sort((x, y) => x.p - y.p).forEach((x) => {
        const last = sorted[sorted.length - 1];
        if (last && x.p - last.p < 3) { last.n += " · " + x.n; last.vs.push(x.v); last.p = (last.p * (last.vs.length - 1) + x.p) / last.vs.length; }
        else sorted.push({ ...x, vs: [x.v] });
      });
      const locP = local[m.k] != null ? pos(local[m.k]) : null;
      const GAP = 17;
      const lanes = { below: [], up: locP === null ? [] : [locP], low: [] };
      const room = (lane, p) => Math.min(Infinity, ...lanes[lane].map((q) => Math.abs(q - p)));
      sorted.forEach((x) => {
        // first lane with enough room, otherwise the lane where the nearest label is farthest away
        const order = ["below", "up", "low"];
        x.lane = order.find((l) => room(l, x.p) >= GAP) || order.reduce((b, l) => (room(l, x.p) > room(b, x.p) ? l : b), "low");
        lanes[x.lane].push(x.p);
      });
      const deep = sorted.some((x) => x.lane === "low");
      const high = sorted.some((x) => x.lane === "up");
      const dots = sorted.map((x) => `<span class="dot${x.lane === "below" ? "" : " " + x.lane}" style="left:${x.p}%" title="${esc(x.n)}: ${x.vs.map((v) => show(m, v)).join(" / ")}${m.unit}"><i>${esc(x.n)}</i></span>`).join("")
        + (local[m.k] != null ? `<span class="dot loc" style="left:${pos(local[m.k])}%" title="${T("measured")}: ${show(m, local[m.k])}${m.unit}"><i>${T("local")}</i></span>` : "");
      const shown = local[m.k] != null ? local[m.k] : med;
      return `<div class="cons">
        <div class="ch"><span>${m.label}</span><b>${show(m, shown)}${m.unit}</b><em class="${agree ? "ag" : "dg"}">${agree ? T("agree") : "± " + show(m, spread / 2, true)}</em></div>
        <div class="track${deep ? " deep" : ""}${high ? " high" : ""}"><div class="span" style="left:${pos(lo)}%;width:${pos(hi) - pos(lo)}%"></div>${dots}</div>
      </div>`;
    }).filter(Boolean).join("");
  }

  _hourlyView(hourly) {
    if (!hourly || !hourly.length) return `<div class="empty">${T("loading")}</div>`;
    const now = Date.now();
    const cwNow = this._cw || (this._root && this._root.content.clientWidth) || 0;
    // phone width: a few big hour columns instead of a 24 h chart squeezed to unreadable labels
    if (cwNow && cwNow < 520) {
      const n = clamp(Math.round(num(this._config.show_hours_compact) ?? 3), 1, 6);
      const hc = hourly.filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, n);
      return `<div class="hrs" style="--n:${hc.length}">` + hc.map((x, i) => {
        const t = Date.parse(x.datetime);
        const pp = clamp(num(x.precipitation_probability) || 0, 0, 100), mm = num(x.precipitation) || 0, tp = num(x.temperature);
        const ic = resolveWeatherIcon(x.condition, { precipitationRate: mm, uvIndex: num(x.uv_index) || 0, apparentTemp: num(x.apparent_temperature) || 0, windSpeed: num(x.wind_speed) || 0, tropicalMode: this._config.tropical_mode, heatFrom: this._heatFrom() });
        return `<div class="hr${i === 0 ? " now" : ""}">
          <span class="hh">${i === 0 ? T("now") : esc(this._fmtHour(new Date(t)))}</span>
          <img class="hic" src="${esc(this._iconUrl(nightIcon(ic, this._nightAt(t + 1800000))))}" alt="">
          <b class="ht">${this._deg(tp)}</b>
          <span class="hpv${pp >= 50 ? " wet" : ""}">💧 ${Math.round(pp)}%</span>
          <span class="hbar"><i style="width:${pp}%"></i></span>
          <span class="hmm">${mm >= 0.1 ? this._fu("rain", mm) : "&nbsp;"}</span>
        </div>`;
      }).join("") + `</div>`;
    }
    const h = hourly.filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, this._config.show_hours);
    const W = 600, H = 170, pl = 6, pr = 6, top = 30, base = 120;
    const cw = (W - pl - pr) / h.length;
    const temps = h.map((x) => num(x.temperature));
    const tmin = Math.min(...temps) - 0.5, tmax = Math.max(...temps) + 0.5;
    const ty = (t) => top + (1 - (t - tmin) / (tmax - tmin)) * 45;
    let bars = "", labels = "", uv = "", icons = "";
    const pts = [];
    h.forEach((x, i) => {
      const cx = pl + cw * i + cw / 2;
      const pp = num(x.precipitation_probability) || 0;
      const bh = (pp / 100) * 48;
      bars += `<rect x="${cx - cw * 0.34}" y="${base - bh}" width="${cw * 0.68}" height="${bh}" rx="2" fill="rgba(79,195,247,${0.25 + pp / 180})"/>`;
      pts.push([cx, ty(temps[i])]);
      const u = num(x.uv_index);
      if (u !== null && u >= 0.5) uv += `<rect x="${cx - cw / 2 + 0.5}" y="${base + 4}" width="${cw - 1}" height="4" fill="${uvLevel(u).c}"/>`;
      if (i % 3 === 0) {
        const d = new Date(Date.parse(x.datetime));
        labels += `<text x="${cx}" y="${base + 22}" class="lbl">${i === 0 ? T("now") : this._fmtHour(d).slice(0, 2)}</text>`;
        labels += `<text x="${cx}" y="${ty(temps[i]) - 8}" class="tv">${this._deg(temps[i])}</text>`;
        if (pp >= 20) labels += `<text x="${cx}" y="${base + 36}" class="pv">${Math.round(pp)}%</text>`;
        const ic = resolveWeatherIcon(x.condition, { precipitationRate: num(x.precipitation) || 0, uvIndex: num(x.uv_index) || 0, apparentTemp: num(x.apparent_temperature) || 0, windSpeed: num(x.wind_speed) || 0, tropicalMode: this._config.tropical_mode, heatFrom: this._heatFrom() });
        icons += `<image href="${esc(this._iconUrl(nightIcon(ic, this._nightAt(Date.parse(x.datetime) + 1800000))))}" x="${cx - 13}" y="${base + 37}" width="26" height="26"/>`;
      }
    });
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = line + ` L ${pts[pts.length - 1][0]} ${base} L ${pts[0][0]} ${base} Z`;
    return `<svg class="hourly" viewBox="0 0 ${W} ${H + 28}">
      <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,167,38,.35)"/><stop offset="1" stop-color="rgba(255,167,38,0)"/></linearGradient></defs>
      <line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="rgba(255,255,255,.08)"/>
      ${bars}<path d="${area}" fill="url(#tg)"/><path d="${line}" fill="none" stroke="#ffa726" stroke-width="2.2" stroke-linejoin="round"/>
      ${uv}${labels}${icons}
    </svg>
    <div class="legend"><span><i style="background:#ffa726"></i>${T("temperature")}</span><span><i style="background:#4fc3f7"></i>${T("rain_probability")}</span><span><i style="background:linear-gradient(90deg,#4caf50,#fdd835,#fb8c00,#e53935)"></i>UV</span></div>`;
  }

  _dailyView(daily) {
    if (!daily || !daily.length) return `<div class="empty">${T("loading")}</div>`;
    const d = daily.slice(0, 8);
    const lo = Math.min(...d.map((x) => num(x.templow) ?? num(x.temperature))), hi = Math.max(...d.map((x) => num(x.temperature)));
    const mmMax = Math.max(10, ...d.map((x) => num(x.precipitation) || 0));
    const pos = (v) => ((v - lo) / (hi - lo || 1)) * 100;
    return `<div class="days">` + d.map((x, i) => {
      const t = new Date(Date.parse(x.datetime));
      const tl = num(x.templow), th = num(x.temperature), mm = num(x.precipitation) || 0, pp = num(x.precipitation_probability);
      const ws = num(x.wind_speed), app = num(x.apparent_temperature);
      const hl = app !== null ? heatLevel(app, this._zone()) : null;
      const last = ws !== null && ws >= 20 ? "💨 " + this._fv("speed", ws, 0)
        : hl ? `<span title="${T("feels_like")}" style="color:${hl.hot ? hl.c : "inherit"}">≈ ${this._deg(app)}</span>` : "";
      return `<div class="day">
        <span class="dn">${i === 0 ? T("today") : this._dayName(t)}</span>
        <span class="di">${this._icon(this._dayIcon(x), 28)}</span>
        <span class="dp">${pp !== null ? Math.round(pp) + "%" : ""}</span>
        <span class="dmm"><i style="width:${(mm / mmMax) * 100}%"></i><b>${this._fv("rain", mm)}</b></span>
        <span class="dlo">${tl !== null ? this._deg(tl) : ""}</span>
        <span class="drange"><i style="left:${pos(tl ?? th)}%;width:${Math.max(4, pos(th) - pos(tl ?? th))}%"></i></span>
        <span class="dhi">${this._deg(th)}</span>
        <span class="dw">${last}</span>
      </div>`;
    }).join("") + `</div>`;
  }

  _rangeBar(today, temp) {
    if (!today) return "";
    const lo = num(today.templow), hi = num(today.temperature);
    if (lo === null || hi === null) return "";
    const f = temp === null ? null : clamp((temp - lo) / (hi - lo || 1), 0, 1);
    return `<div class="rng"><span>${this._deg(lo)}</span><i>${f !== null ? `<b style="left:${(f * 100).toFixed(1)}%"></b>` : ""}</i><span>${this._deg(hi)}</span></div>`;
  }

  _windGraph() {
    // next 24 h from the hourly forecast: wind (area) and gusts (dashed)
    const now = Date.now();
    const h = (this._hourly || []).filter((x) => Date.parse(x.datetime) + 3600000 > now).slice(0, 24);
    if (h.length < 4) return "";
    const w = h.map((x) => num(x.wind_speed) || 0), g = h.map((x) => num(x.wind_gust_speed));
    const hasG = g.some((v) => v !== null);
    const mx = Math.max(15, ...w, ...(hasG ? g.filter((v) => v !== null) : []));
    const W = 200, H = 54, X = (i) => (i / (h.length - 1)) * W, Y = (v) => H - 4 - (v / mx) * (H - 12);
    const line = (arr) => arr.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v ?? 0).toFixed(1)).join(" ");
    const wl = line(w);
    const peak = Math.max(...w), gpk = hasG ? Math.max(...g.filter((v) => v !== null)) : null;
    return `<div class="wg"><div class="wgh"><span>${T("next_24h")}</span><span>${T("max")} ${this._fv("speed", peak, 0)}${gpk !== null ? ` · ${T("gust")} ${this._fv("speed", gpk, 0)}` : ""} ${this._u.speed}</span></div>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="wgF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(0,188,212,.45)"/><stop offset="1" stop-color="rgba(0,188,212,0)"/></linearGradient></defs>
      <path d="${wl} L ${W} ${H} L 0 ${H} Z" fill="url(#wgF)"/><path d="${wl}" fill="none" stroke="#00bcd4" stroke-width="2" vector-effect="non-scaling-stroke"/>
      ${hasG ? `<path d="${line(g)}" fill="none" stroke="#ffc107" stroke-width="1.5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>` : ""}</svg></div>`;
  }

  _gust() {
    const g = this._num(this._config.wind_gust, "speed");
    return g !== null ? g : this._attr(this._activeWeather(), "wind_gust_speed");
  }

  _colsFor(w) { return !w ? 5 : w < 520 ? 3 : w < 660 ? 4 : 5; }

  // lays the tiles out so every row is full: the wind tile stretches to fill, otherwise the last tile does
  _tiles(tiles, wind) {
    const cw = this._cw || (this._root && this._root.content.clientWidth) || 0;
    const cols = this._colsFor(cw);
    this._colsNow = cols;
    const n = tiles.filter((t) => typeof t === "string").length;
    let w = 0, last = 1;
    if (tiles.some((t) => t && t.wind)) {
      for (let k = 2; k <= cols; k++) if ((n + k) % cols === 0) { w = k; break; }
      if (!w) { w = cols; const r = n % cols; if (r) last = cols - r + 1; }
    } else { const r = n % cols; if (r) last = cols - r + 1; }
    const strs = tiles.filter((t) => typeof t === "string");
    const lastStr = strs[strs.length - 1];
    const html = tiles.map((t) => {
      if (t && t.wind) return this._windTile(wind, w, cols);
      if (t === lastStr && last > 1) return t.replace('<div class="tile', `<div style="grid-column:span ${last}" class="tile`);
      return t;
    }).join("");
    return `<div class="tiles" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${html}</div>`;
  }

  _windTile({ ws, wb, gust }, span, cols) {
    const BFT = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
    const NAMES = T("bft");
    const sp = ws ?? 0;
    const bft = BFT.filter((t) => sp >= t).length;
    const col = sp < 20 ? "#00bcd4" : sp < 29 ? "#4caf50" : sp < 50 ? "#ff9800" : "#ff4444";
    const gc = gust === null ? "#9e9e9e" : gust < 30 ? "#4caf50" : gust < 50 ? "#ffc107" : gust < 75 ? "#ff9800" : "#f44336";
    const chips = `<div class="chips">${gust !== null ? `<span class="chip" style="--cc:${gc}">${T("gust")} ${this._fu("speed", gust, 0)}</span>` : ""}<span class="chip" style="--cc:${col}">Bft ${bft}</span></div>`;
    return `<div class="tile wnd" style="grid-column:span ${span}">
      <div class="wnd-l"><span class="tl">${T("wind")}</span><b>${ws !== null ? this._fv("speed", ws, this._u.speed === "m/s" ? 1 : 0) : "–"}<small> ${this._u.speed}</small></b><span class="ts" style="color:${col};opacity:1;font-weight:600">${NAMES[bft]}</span>${chips}</div>
      ${span >= 3 ? this._windGraph() : ""}
      ${this._compass(wb, sp)}
    </div>`;
  }

  _compass(wb, sp) {
    const c = 46, R = 31;
    let ticks = "";
    for (let a = 0; a < 360; a += 30) {
      const major = a % 90 === 0, r1 = R - (major ? 6 : 4), rad = (a * Math.PI) / 180;
      ticks += `<line x1="${(c + Math.sin(rad) * r1).toFixed(1)}" y1="${(c - Math.cos(rad) * r1).toFixed(1)}" x2="${(c + Math.sin(rad) * R).toFixed(1)}" y2="${(c - Math.cos(rad) * R).toFixed(1)}" stroke="rgba(255,255,255,${major ? 0.4 : 0.18})" stroke-width="${major ? 1.6 : 1}"/>`;
    }
    const lab = (t, x, y, f) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="8.5" font-weight="700" fill="${f}">${t}</text>`;
    const letters = lab("N", c, c - R - 8, "#d4af37") + lab("E", c + R + 8, c, "rgba(255,255,255,.45)") + lab("S", c, c + R + 8, "rgba(255,255,255,.45)") + lab("W", c - R - 8, c, "rgba(255,255,255,.45)");
    let needle = "", centre = `<text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="13" fill="#9a9aa0">–</text>`;
    if (wb !== null) {
      const blow = sp >= 1, d = Math.max(0.6, 3 - sp / 12).toFixed(2);
      const stream = (begin) => `<line x1="${c}" y1="${c - R + 7}" x2="${c}" y2="${c - R + 19}" stroke="url(#cmpS)" stroke-width="3" stroke-linecap="round" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;0 20" dur="${d}s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${d}s" begin="${begin}s" repeatCount="indefinite"/></line>`;
      needle = `<g transform="rotate(${wb} ${c} ${c})">
        <defs><linearGradient id="cmpS" gradientUnits="userSpaceOnUse" x1="0" y1="${c - R + 7}" x2="0" y2="${c - R + 19}"><stop offset="0" stop-color="#ff4444" stop-opacity=".95"/><stop offset="1" stop-color="#ff4444" stop-opacity="0"/></linearGradient></defs>
        ${blow ? stream(0) + stream(-d / 2) : ""}
        ${blow ? `<circle cx="${c}" cy="${c - R}" r="5" fill="none" stroke="#ff4444" stroke-width="1.5"><animate attributeName="r" values="5;13" dur="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="${d}s" repeatCount="indefinite"/></circle>` : ""}
        <circle cx="${c}" cy="${c - R}" r="5" fill="#ff4444" stroke="#fff" stroke-width="1.5"/>
      </g>`;
      centre = `<text x="${c}" y="${c - 3}" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="800" fill="#fff">${COMPASS[Math.round(wb / 45) % 8]}</text><text x="${c}" y="${c + 12}" text-anchor="middle" dominant-baseline="central" font-size="9" fill="#9a9aa0">${Math.round(wb)}°</text>`;
    }
    return `<svg class="cmp" viewBox="0 0 92 92"><circle cx="${c}" cy="${c}" r="${R}" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.14)" stroke-width="2"/>${ticks}${letters}${needle}${centre}</svg>`;
  }

  _weekStrip(daily) {
    // compact week at a glance, always visible (no tab)
    if (!daily || !daily.length) return "";
    const d = daily.slice(0, 8);
    return `<div class="week">` + d.map((x, i) => {
      const t = new Date(Date.parse(x.datetime));
      const tl = num(x.templow), th = num(x.temperature), pp = num(x.precipitation_probability), mm = num(x.precipitation) || 0;
      const wet = (pp !== null && pp >= 60) || mm >= 10;
      return `<div class="wd${i === 0 ? " now" : ""}">
        <span class="wn">${i === 0 ? T("today") : this._dayName(t)}</span>
        ${this._icon(this._dayIcon(x), 34)}
        <span class="wh">${this._deg(th)}</span>
        <span class="wl">${tl !== null ? this._deg(tl) : ""}</span>
        <span class="wp${wet ? " wet" : ""}">${pp !== null ? "💧" + Math.round(pp) + "%" : ""}</span>
      </div>`;
    }).join("") + `</div>`;
  }

  _tideView(tide) {
    if (!tide) return `<div class="empty">${T("no_tide")}</div>`;
    const now = Date.now(), from = now - 6 * 3600000, to = now + 24 * 3600000;
    const W = 600, H = 150, top = 20, bot = 115;
    const hs = tide.p.filter((x) => x.t > from - 86400000 && x.t < to + 86400000).map((x) => x.h);
    const hmin = Math.min(...hs), hmax = Math.max(...hs);
    const X = (t) => ((t - from) / (to - from)) * W;
    const Y = (h) => bot - ((h - hmin) / (hmax - hmin)) * (bot - top);
    let d = "";
    for (let t = from; t <= to; t += 15 * 60000) { const h = tide.heightAt(t); if (h !== null) d += (d ? "L" : "M") + X(t).toFixed(1) + " " + Y(h).toFixed(1) + " "; }
    const marks = tide.p.filter((x) => x.t > from && x.t < to).map((x) => ({ ...x, lx: clamp(X(x.t), 22, W - 22) })).map((x) =>
      `<circle cx="${X(x.t)}" cy="${Y(x.h)}" r="3.5" fill="${x.type === "high" ? "#4fc3f7" : "#90a4ae"}"/>
       <text x="${x.lx}" y="${x.type === "high" ? Y(x.h) - 9 : Y(x.h) + 18}" class="tv">${this._fmtTime(new Date(x.t))}</text>
       <text x="${x.lx}" y="${x.type === "high" ? Y(x.h) - 21 : Y(x.h) + 30}" class="pv">${this._fu("height", x.h)}</text>`).join("");
    const nx = X(now), ny = Y(tide.now);
    return `<svg class="tide" viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(79,195,247,.45)"/><stop offset="1" stop-color="rgba(79,195,247,.03)"/></linearGradient></defs>
      <path d="${d} L ${W} ${H} L 0 ${H} Z" fill="url(#wg)"/><path d="${d}" fill="none" stroke="#4fc3f7" stroke-width="2"/>
      <line x1="${nx}" y1="0" x2="${nx}" y2="${H}" stroke="rgba(212,175,55,.6)" stroke-dasharray="3 4"/>
      <circle cx="${nx}" cy="${ny}" r="5.5" fill="#d4af37" stroke="#141416" stroke-width="2"/>
      ${marks}
    </svg>
    <div class="legend"><span>${T("now")} ${this._fu("height", tide.now, 2)} · ${tide.rising ? T("rising") + " ▲" : T("falling") + " ▼"}</span><span>${tide.next.type === "high" ? T("high_tide") : T("low_tide")} ${this._fmtTime(new Date(tide.next.t))} (${this._fu("height", tide.next.h, 2)})</span></div>`;
  }

  // ---------- Render ----------
  _render() {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
    if (!this._hass || !this._config) return;
    LANG = this._lang();
    const c = this._config;
    const wid = this._activeWeather();
    const w = this._state(wid);
    if (!w) { this._root = null; this._skyKey = null; this.shadowRoot.innerHTML = `<ha-card style="padding:16px">${T("entity_missing", { e: c.weather })}</ha-card>`; return; }
    this._u = this._unitSet();
    const a = this._wx(wid);
    const sun = this._sunInfo();
    const obsNow = this._observed();
    const hourly = this._hourly;
    const nowH = hourly && hourly.find((h) => Date.parse(h.datetime) + 3600000 > Date.now());
    let cond = obsNow ? obsNow.cond : w.state;
    // no observation: one model alone does not make it rain. Its rain condition only stands
    // when most sources expect rain this hour; otherwise it is shown as cloudy.
    const modelDry = !obsNow && /rain|pouring|lightning/.test(String(cond)) && nowH && !(this._rainVote(nowH).frac > 0.5);
    if (modelDry) cond = "cloudy";
    if (cond === "sunny" && !sun.up) cond = "clear-night";
    const cloudCov = num(a.cloud_coverage) ?? (cond === "cloudy" ? 95 : cond === "partlycloudy" ? 50 : 15);

    const locT = this._num(c.temperature, "temp");
    const locH = this._num(c.humidity);
    const temp = locT ?? num(a.temperature);
    const hum = locH ?? num(a.humidity);
    const hi = heatIndex(temp, hum);
    const hl = heatLevel(hi, this._zone());
    const dp = num(a.dew_point);
    const uvMax = hourly ? Math.max(...hourly.filter((x) => { const t = Date.parse(x.datetime); return t + 3600000 > Date.now() && t < Date.now() + 14 * 3600000; }).map((x) => num(x.uv_index) || 0)) : null;
    const ul = uvLevel(uvMax);
    const today = this._daily && this._daily[0];
    const rain = this._rainOutlook(hourly);
    const tide = this._tideNow();
    const wsList = c.sources.map((id) => this._attr(id, "wind_speed"));
    const ws = median(wsList);
    const wb = num(a.wind_bearing);
    let heroIcon = resolveWeatherIcon(cond, { precipitationRate: (obsNow && !obsNow.wet) || modelDry ? 0 : (nowH ? num(nowH.precipitation) || 0 : 0), uvIndex: num(a.uv_index) ?? (nowH ? num(nowH.uv_index) || 0 : 0), apparentTemp: hi || 0, windSpeed: ws || 0, tropicalMode: c.tropical_mode, heatFrom: this._heatFrom() });
    if (!sun.up && heroIcon === "tropical-heat") heroIcon = cond;
    const cyc = this._cyclone();
    if (c.tropical_mode && cyc && cyc.near) heroIcon = "tropical-cyclone";
    const lt = this._lightning();
    const pt = this._pressureTrend();
    const sea = this._num(c.sea_temperature, "temp");
    const pLocal = this._localPressure();
    const pShown = pLocal ?? num(a.pressure);
    const name = c.name || (this._hass.config && this._hass.config.location_name) || T("weather");
    const daylightLeft = sun.up ? Math.max(0, sun.set - Date.now()) : null;
    const dl = daylightLeft !== null ? T("daylight_left", { h: Math.floor(daylightLeft / 3600000), m: Math.floor((daylightLeft % 3600000) / 60000) }) : T("to_sunrise", { h: Math.floor(Math.max(0, sun.rise - Date.now()) / 3600000), m: Math.floor((Math.max(0, sun.rise - Date.now()) % 3600000) / 60000) });

    const tabs = [["hourly", T("tab.hourly")], ["daily", T("tab.daily")], ["tide", T("tab.tide")], ["sources", T("tab.sources")], ["radar", T("tab.radar")]].filter(([k]) => (k !== "tide" || c.tide) && (k !== "radar" || c.radar_card));
    let body;
    if (this._tab === "daily") body = this._dailyView(this._daily);
    else if (this._tab === "tide") body = this._tideView(tide);
    else if (this._tab === "sources") body = `<div class="conswrap">${this._consensus()}</div><div class="note">${T("sources_note")}</div>`;
    else if (this._tab === "radar") body = "";
    else body = this._hourlyView(hourly);

    // build the skeleton once and redraw the sky only on real changes (otherwise animations restart)
    if (!this._root) {
      this.shadowRoot.innerHTML = `<style>${TropicalWeatherCard.styles}</style><ha-card><div class="hero"><div class="skyhost"></div><div class="overlay"></div></div><div class="content"></div><div class="radar"></div></ha-card>`;
      this._root = { sky: this.shadowRoot.querySelector(".skyhost"), overlay: this.shadowRoot.querySelector(".overlay"), content: this.shadowRoot.querySelector(".content"), radar: this.shadowRoot.querySelector(".radar") };
      if (window.ResizeObserver) {
        this._ro = new ResizeObserver((en) => { const w = en[0].contentRect.width; const b = this._colsFor(w); this._cw = w; if (b !== this._colsNow) this._render(); });
        this._ro.observe(this._root.content);
      }
      this._root.content.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-tab]"); if (b) { this._tab = b.dataset.tab; this._render(); return; }
        if (e.target.closest("a")) return;
        if (e.target.closest("[data-alert]")) { this._alertOpen = !this._alertOpen; this._render(); }
      });
      this._root.content.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-alert]")) { e.preventDefault(); this._alertOpen = !this._alertOpen; this._render(); } });
    }
    const skyKey = [heroIcon, sun.up].join("|");
    if (skyKey !== this._skyKey) {
      this._skyKey = skyKey;
      const bg = nightBg(heroIcon, !sun.up);
      const dimmed = (k) => `linear-gradient(rgba(5,8,20,.5), rgba(5,8,20,.5)), url("${this._bgUrl(k)}")`;
      // a night scene is opaque; if a custom pack lacks it, the dimmed day scene underneath shows instead
      const layers = !sun.up && bg === "clear-night" && heroIcon === "clear-night" ? `url("${this._bgUrl(bg)}")`
        : !sun.up && NIGHT_FALLBACK[bg] ? `url("${this._bgUrl(bg)}"), ${dimmed(NIGHT_FALLBACK[bg])}`
        : !sun.up && !bg.endsWith("night") ? dimmed(bg) : `url("${this._bgUrl(bg)}")`;
      this._root.sky.style.backgroundImage = `linear-gradient(180deg, rgba(20,20,22,0) 55%, rgba(20,20,22,.9) 100%), ${layers}`;
    }
    this._root.overlay.innerHTML = `
        <div class="htop">
          <div class="hl">${this._icon(nightIcon(heroIcon, !sun.up), 64)}<div><div class="place">${esc(name)}</div><div class="cond">${((k) => { const v = T("cond." + k); return v.startsWith("cond.") ? esc(k) : v; })(heroIcon !== cond && heroIcon.startsWith("tropical") ? heroIcon : cond)}${obsNow ? ` <span class="gold odot" title="${T("measured")}">●</span>` : ""}</div><div class="osrc">${this._srcLine(obsNow)}</div>${wid !== c.weather ? `<div class="fb">↺ ${esc((w.attributes && w.attributes.friendly_name) || wid)}</div>` : ""}</div></div>
          <div class="sunbox">${sun.up ? "☀︎ ↓" : "☀︎ ↑"} ${this._fmtTime(new Date(sun.up ? sun.set : sun.rise))}<br><span>${dl}</span></div>
        </div>
        <div class="hbot">
          <div class="temp">${temp !== null ? this._fv("temp", temp, 1) : "–"}<sup>${this._u.temp}${locT !== null ? `<span class="gold tdot" title="${T("measured")}">●</span>` : ""}</sup></div>
          <div class="hmeta">
            <div>${T("feels_like")} <b style="color:${hl.c}">${this._deg(hi)}</b> · ${hl.t}</div>
            ${hum !== null ? `<div class="hhum"><svg width="11" height="13" viewBox="0 0 24 28"><path d="M12 2C12 2 3 13 3 18.5a9 9 0 0 0 18 0C21 13 12 2 12 2z" fill="#4fc3f7"/></svg>${T("humidity")} <b>${Math.round(hum)} %</b>${locH !== null ? ` <span class="gold">●</span>` : ""}</div>` : ""}
            ${this._rangeBar(today, temp)}${locT !== null || locH !== null ? `<div class="msr">● ${T("measured")}</div>` : ""}
          </div>
        </div>`;
    const storm = this._stormTrack();
    const tiles = [
      `<div class="tile"><span class="tl">${T("heat_index")}</span><b style="color:${hl.c}">${this._deg(hi)}</b><span class="ts">${hl.t}</span></div>`,
      `<div class="tile"><span class="tl">${T("mugginess")}</span><b>${this._deg(dp)}</b><span class="ts">${dewLevel(dp)} · ${hum !== null ? Math.round(hum) : "–"} %</span></div>`,
      `<div class="tile"><span class="tl">${T("uv_max")}</span><b style="color:${ul.c}">${uvMax !== null ? uvMax.toFixed(1) : "–"}</b><span class="ts">${ul.t}</span></div>`,
      { wind: true },
      pShown !== null ? `<div class="tile"><span class="tl">${T("pressure")}</span><b>${this._fv("press", pShown)}<small> ${this._u.press}</small></b><span class="ts">${pt ? `${pt.arrow} ${pt.t > 0 ? "+" : ""}${this._fv("press", pt.t, this._u.press === "inHg" ? 2 : 1)} / 3 h · ${pt.label}` : (pLocal !== null ? T("measured") : "")}</span></div>` : "",
      lt ? `<div class="tile${lt.near ? " hot" : ""}"><span class="tl">${T("lightning")}</span>${lt.active ? `<b>${this._fv("dist", lt.d, 0)}<small> ${this._u.dist}</small></b><span class="ts">${lt.az !== null ? `${T("from", { d: COMPASS[Math.round(lt.az / 45) % 8] })} · ` : ""}${T("strikes", { n: lt.n })}${storm.trend ? ` · ${storm.trend === "approach" ? "▼ ~" + storm.eta + " min" : T(storm.trend === "away" ? "storm_away" : "storm_steady")}` : ""}</span>` : `<b>–</b><span class="ts">${T("none_nearby")}</span>`}</div>` : "",
      sea !== null ? `<div class="tile"><span class="tl">${T("sea")}</span><b>${this._deg(sea, 1)}</b><span class="ts">${T("water_temp")}</span></div>` : "",
      tide ? `<div class="tile"><span class="tl">${T("tide")}</span><b>${this._fv("height", tide.now, 1)}<small> ${this._u.height}</small></b><span class="ts">${tide.rising ? "▲ " + T("rising") : "▼ " + T("falling")} · ${tide.next.type === "high" ? T("high") : T("low")} ${this._fmtTime(new Date(tide.next.t))}</span></div>` : ""
    ].filter(Boolean);
    this._root.content.innerHTML = `
      ${this._alertBanner()}
      ${cyc ? `<div class="alert cyc">${this._icon("tropical-cyclone", 30)}<span>${T("cond.tropical-cyclone")}: <b>${esc(cyc.name)}</b>${cyc.dist !== null ? ` · ${this._ut("km_away", { d: cyc.dist }, { d: "dist" }, { d: (v) => String(Math.round(v)) })}` : ""}</span></div>` : ""}
      ${lt && lt.near && storm.trend !== "approach" ? `<div class="alert bolt">${this._icon("lightning", 30)}<span>${T("lightning")} <b>${this._fu("dist", lt.d, 0)}</b>${lt.az !== null ? ` ${T("to_the", { d: COMPASS[Math.round(lt.az / 45) % 8] })}` : ""} · ${T("strikes", { n: lt.n })}</span></div>` : ""}
      ${storm.trend === "approach" && lt && lt.active && (storm.eta <= 60 || lt.d <= 30) ? `<div class="alert bolt">${this._icon("lightning-rainy", 30)}<span>${T("storm_approach", { d: lt.az !== null ? COMPASS[Math.round(lt.az / 45) % 8] : "–", m: storm.eta })}</span></div>` : ""}
      ${storm.until && storm.until > Date.now() ? `<div class="alert bolt">${this._icon("lightning", 30)}<span>${T("stay_inside", { t: this._fmtTime(new Date(storm.until)) })}</span></div>` : ""}
      ${((nc) => `<div class="rain ${nc && rain.cls === "ok" ? "info" : rain.cls}">${this._icon(nightIcon(nc && rain.cls === "ok" ? "rainy" : rain.icon, !sun.up), 30)}<span>${nc ? `<b class="nc">${nc}</b><br>` : ""}${rain.text}</span></div>`)(this._nowcast())}
      ${c.insights !== false ? this._insights(temp, ws) : ""}
      ${c.indoor ? this._indoorTile(temp, hum, dp, locT !== null && locH !== null) : ""}
      ${this._tiles(tiles, { ws, wb, gust: this._gust(), sources: c.sources })}
      ${c.show_week !== false ? this._weekStrip(this._daily) : ""}
      <div class="tabs">${tabs.map(([k, l]) => `<button data-tab="${k}" class="${this._tab === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <div class="body">${body}</div>`;
    this._root.radar.style.display = this._tab === "radar" ? "block" : "none";
    if (this._tab === "radar") this._ensureRadar();
  }
}

TropicalWeatherCard.styles = `
  :host { --gold: #d4af37; }
  ha-card { display: block; overflow: hidden; background: #141416; color: #e8e8ea; border-radius: 12px; border: none;
    box-shadow: 0 10px 28px -12px rgba(212, 175, 55, 0.5), 0 0 16px 0 rgba(212, 175, 55, 0.22); font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
  :host([noglow]) ha-card { box-shadow: var(--ha-card-box-shadow, none); }
  .hero { position: relative; height: 244px; }
  .skyhost, .sky { position: absolute; inset: 0; width: 100%; height: 100%; }
  .skyhost { background-size: cover; background-position: center; background-repeat: no-repeat; }
  .htop, .hbot { position: absolute; left: 18px; right: 18px; display: flex; justify-content: space-between; text-shadow: 0 1px 2px rgba(0,0,0,.65), 0 1px 7px rgba(0,0,0,.55); }
  /* soft dark patch behind each text block: keeps the text readable on bright clouds in every scene */
  .hl > div, .sunbox, .hmeta { position: relative; z-index: 0; }
  .hl > div::before, .sunbox::before, .hmeta::before { content: ""; position: absolute; z-index: -1; inset: -14px -20px; border-radius: 36px;
    background: rgba(10,16,32,.56); filter: blur(18px); pointer-events: none; }
  .htop { top: 14px; align-items: flex-start; }
  .hbot { bottom: 26px; align-items: flex-end; }
  .hl { display: flex; align-items: center; gap: 10px; }
  .hl .wxi { width: 64px; height: 64px; padding: 6px; box-sizing: border-box; border-radius: 50%; background: rgba(10,12,20,.55); box-shadow: 0 0 0 1px rgba(255,215,0,.55), 0 0 12px rgba(255,215,0,.35); }
  .wxi { display: block; }
  .rain .wxi { flex: 0 0 30px; }
  .place { font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: var(--gold); font-weight: 600; }
  .cond { font-size: 22px; font-weight: 500; margin-top: 2px; }
  .sunbox { text-align: right; font-size: 13px; font-weight: 600; }
  .sunbox span { font-weight: 400; opacity: .95; font-size: 12px; }
  .temp { font-size: 64px; font-weight: 300; line-height: 1; letter-spacing: -2px; }
  .temp sup { font-size: 20px; vertical-align: top; margin-left: 4px; letter-spacing: 0; opacity: .8; }
  .hmeta { text-align: right; font-size: 13px; line-height: 1.6; }
  .gold { color: var(--gold); }
  .rain { display: flex; align-items: center; gap: 10px; margin: 12px 14px 0; padding: 10px 12px; border-radius: 10px; font-size: 14px;
    background: rgba(79,195,247,.08); border: 1px solid rgba(79,195,247,.25); }
  .rain.warn { background: rgba(41,121,255,.14); border-color: rgba(79,195,247,.55); }
  .rain.ok { background: rgba(76,175,80,.08); border-color: rgba(76,175,80,.3); }
  .alert { display: flex; align-items: center; gap: 10px; margin: 12px 14px 0; padding: 10px 12px; border-radius: 10px; font-size: 14px; }
  .alert .wxi { flex: 0 0 30px; }
  .alert.bolt { background: rgba(250,204,21,.12); border: 1px solid rgba(250,204,21,.55); animation: pulse 1.6s ease-in-out infinite; }
  .alert.cyc { background: rgba(239,68,68,.14); border: 1px solid rgba(239,68,68,.6); animation: pulse 1.6s ease-in-out infinite; }
  .alert.wx { display: block; cursor: pointer; padding: 9px 12px; }
  .alert.wx .arow { display: flex; align-items: center; gap: 10px; }
  .alert.wx .atri { flex: 0 0 28px; }
  .alert.wx .atxt { display: flex; flex-direction: column; min-width: 0; flex: 1; }
  .alert.wx .atxt b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .alert.wx .atxt small { font-size: 12px; opacity: .8; margin-top: 1px; }
  .alert.wx .amore { font-style: normal; font-size: 11px; padding: 2px 8px; border-radius: 9px; background: rgba(255,255,255,.1); white-space: nowrap; }
  .alert.wx .achev { font-style: normal; opacity: .6; font-size: 12px; }
  .alert.wx.minor { background: rgba(56,189,248,.10); border: 1px solid rgba(56,189,248,.45); }
  .alert.wx.minor .atri, .adot.minor { color: #38bdf8; }
  .alert.wx.moderate { background: rgba(250,204,21,.11); border: 1px solid rgba(250,204,21,.5); }
  .alert.wx.moderate .atri, .adot.moderate { color: #facc15; }
  .alert.wx.severe { background: rgba(249,115,22,.14); border: 1px solid rgba(249,115,22,.6); }
  .alert.wx.severe .atri, .adot.severe { color: #fb923c; }
  .alert.wx.extreme { background: rgba(239,68,68,.16); border: 1px solid rgba(239,68,68,.7); animation: pulse 1.6s ease-in-out infinite; }
  .alert.wx.extreme .atri, .adot.extreme { color: #f87171; }
  .adet { margin: 8px 0 2px 38px; font-size: 13px; line-height: 1.45; cursor: auto; }
  .adet p { margin: 6px 0; opacity: .9; }
  .adet .ainst { font-weight: 500; opacity: 1; }
  .aitem + .aitem { border-top: 1px solid rgba(255,255,255,.1); margin-top: 8px; padding-top: 8px; }
  .ahead { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
  .ahead small { opacity: .7; font-size: 11.5px; }
  .adot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; display: inline-block; }
  .asrc { font-size: 11.5px; opacity: .7; margin-top: 4px; }
  .asrc a { color: inherit; text-decoration: underline; }
  @keyframes pulse { 50% { box-shadow: 0 0 14px rgba(255,200,0,.35); } }
  .tile.hot { border-color: rgba(250,204,21,.7); box-shadow: 0 0 10px rgba(250,204,21,.35); animation: pulse 1.6s ease-in-out infinite; }
  .tile.hot b { color: #facc15; }
  .radar { padding: 0 14px 14px; }
  .radar > * { display: block; border-radius: 12px; overflow: hidden; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; margin: 12px 14px 0; }
  .tile { background: #1c1c1f; border: 1px solid rgba(255,255,255,.06); border-radius: 10px; padding: 9px 10px; display: flex; flex-direction: column; gap: 2px; }
  .tl { font-size: 10.5px; text-transform: uppercase; letter-spacing: .06em; opacity: .6; }
  .tile b { font-size: 21px; font-weight: 500; }
  .tile b small { font-size: 12px; opacity: .7; }
  .ts { font-size: 11.5px; opacity: .75; }
  .tabs { display: flex; gap: 4px; margin: 14px 14px 0; border-bottom: 1px solid rgba(255,255,255,.08); }
  .tabs button { background: none; border: none; color: #9a9aa0; font: inherit; font-size: 13px; padding: 8px 10px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; }
  .tabs button.on { color: var(--gold); border-bottom-color: var(--gold); }
  .body { padding: 10px 14px 14px; }
  svg.hourly, svg.tide { width: 100%; display: block; }
  .hrs { display: grid; grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr)); gap: 8px; margin: 4px 0 2px; }
  .hr { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 10px 4px 8px; border-radius: 12px; background: rgba(255,255,255,.04); }
  .hr.now { background: rgba(255,193,7,.08); box-shadow: inset 0 0 0 1px rgba(255,193,7,.25); }
  .hh { font-size: 14px; color: #b9b9bf; font-weight: 600; }
  .hic { width: 46px; height: 46px; }
  .ht { font-size: 22px; font-weight: 700; color: #f2f2f4; line-height: 1.1; }
  .hpv { font-size: 15px; color: #7fb3d5; font-weight: 600; }
  .hpv.wet { color: #4fc3f7; }
  .hbar { width: 80%; height: 6px; border-radius: 3px; background: rgba(255,255,255,.08); overflow: hidden; }
  .hbar i { display: block; height: 100%; border-radius: 3px; background: #4fc3f7; }
  .hmm { font-size: 12.5px; color: #9ecbe6; min-height: 15px; }
  .lbl { fill: #8c8c92; font-size: 11px; text-anchor: middle; }
  .tv { fill: #e8e8ea; font-size: 11.5px; text-anchor: middle; font-weight: 500; }
  .pv { fill: #4fc3f7; font-size: 10.5px; text-anchor: middle; }
  .legend { display: flex; flex-wrap: wrap; gap: 14px; font-size: 11.5px; opacity: .75; margin-top: 4px; }
  .legend i { display: inline-block; width: 14px; height: 4px; border-radius: 2px; vertical-align: middle; margin-right: 5px; }
  .content { container-type: inline-size; }
  .tiles { grid-auto-flow: row dense; }
  .ins-row { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .ins-row.five { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .ins-row.six { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ins-row.seven, .ins-row.eight { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .ins-row.nine { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .tile .spr { color: #ffd54f; }
  .ins-row.seven .tile:last-child { grid-column: span 2; }
  .rain b.nc { font-weight: 600; }
  .tile.ins { position: relative; }
  .tile.ins .tl { padding-right: 44px; }
  .tile.ins .tic { position: absolute; top: 5px; right: 5px; width: 44px; height: 44px; pointer-events: none; filter: drop-shadow(0 1px 3px rgba(0,0,0,.5)); }
  .tile b.sm { font-size: 17px; }
  .indoor-row { grid-template-columns: 1fr; }
  .rooms { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 6px; margin-top: 8px; }
  .room { display: flex; flex-direction: column; gap: 1px; padding: 6px 8px; border-radius: 8px; background: rgba(255,255,255,.04); min-width: 0; }
  .room .rn { font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .room .rv, .room .rh { font-size: 11px; opacity: .75; }
  .room .rm { font-size: 11.5px; display: flex; align-items: center; gap: 5px; }
  .room .rm i { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex: none; }
  .room .rm b { font-size: 11.5px; font-weight: 600; }
  @container (max-width: 660px) { .ins-row.five { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ins-row.five .tile:last-child { grid-column: span 2; } }
  @container (max-width: 660px) { .ins-row.seven, .ins-row.eight { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ins-row.seven .tile:last-child { grid-column: span 3; } .ins-row.eight .tile:last-child { grid-column: span 2; } }
  @container (max-width: 520px) { .ins-row, .ins-row.five, .ins-row.six, .ins-row.seven, .ins-row.eight, .ins-row.nine { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ins-row.seven .tile:last-child, .ins-row.nine .tile:last-child { grid-column: span 2; } .ins-row.eight .tile:last-child { grid-column: auto; } }
  .content > :first-child { margin-top: -18px; position: relative; z-index: 2; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); background-color: rgba(20,24,32,.72); }
  .rng { display: flex; align-items: center; gap: 6px; justify-content: flex-end; font-size: 12px; margin-top: 3px; }
  .rng span { opacity: .95; }
  .rng i { position: relative; width: 74px; height: 5px; border-radius: 3px; background: linear-gradient(90deg, #4fc3f7, #ffca28, #ff7043); }
  .rng b { position: absolute; top: 50%; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px rgba(20,20,22,.8), 0 0 6px rgba(255,255,255,.7); }
  .msr { font-size: 11px; color: var(--gold); margin-top: 2px; }
  .fb { font-size: 11px; opacity: .92; margin-top: 2px; }
  .osrc { font-size: 11px; opacity: .92; margin-top: 2px; }
  .osrc .gold { font-size: 8px; vertical-align: middle; }
  .hhum { display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
  .hhum b { font-weight: 600; }
  .hhum .gold { font-size: 9px; }
  .tile .dgl { display: block; margin-top: 3px; font-size: 11px; opacity: 1; }
  .tile .aqn { color: #ffb74d; }
  .tile .aqh { color: #ffb74d; font-weight: 600; }
  .cond .odot { font-size: 10px; vertical-align: middle; }
  .temp .tdot { font-size: 9px; vertical-align: top; margin-left: 3px; opacity: 1; }
  .wg { flex: 1 1 auto; min-width: 0; align-self: stretch; display: flex; flex-direction: column; justify-content: flex-end; padding: 0 4px; }
  .wg svg { width: 100%; height: 54px; display: block; }
  .wgh { display: flex; justify-content: space-between; gap: 6px; font-size: 10.5px; opacity: .7; margin-bottom: 4px; white-space: nowrap; }
  .tile.wnd { flex-direction: row; align-items: center; justify-content: space-between; gap: 10px; }
  .wnd-l { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
  .chip { font-size: 10.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; white-space: nowrap; color: var(--cc);
    background: color-mix(in srgb, var(--cc) 14%, transparent); border: 1px solid color-mix(in srgb, var(--cc) 45%, transparent); }
  .cmp { flex: 0 0 92px; width: 92px; height: 92px; }
  .week { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; margin: 12px 14px 0; }
  .wd { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 7px 2px 6px; background: #1c1c1f; border: 1px solid rgba(255,255,255,.06); border-radius: 10px; font-size: 12px; }
  .wd.now { border-color: rgba(212,175,55,.55); }
  .wn { color: #9a9aa0; font-size: 11px; }
  .wd.now .wn { color: var(--gold); }
  .wh { font-size: 15px; font-weight: 500; }
  .wl { color: #8a8a90; font-size: 12px; }
  .wp { color: #7fb3d5; font-size: 11px; min-height: 14px; }
  .wp.wet { color: #4fc3f7; font-weight: 500; }
  /* phone: the hero is measured against the card width, so it also works in narrow dashboard columns */
  ha-card { container-type: inline-size; container-name: twc; }
  @container twc (max-width: 480px) {
    .hero { height: 290px; }
    .htop { left: 14px; right: 14px; top: 12px; gap: 8px; }
    .hl { gap: 8px; min-width: 0; }
    .hl .wxi { width: 48px; height: 48px; padding: 4px; }
    .place { font-size: 11.5px; }
    .cond { font-size: 17px; line-height: 1.2; }
    .sunbox { font-size: 12px; flex: 0 0 auto; }
    .sunbox span { font-size: 10.5px; }
    .hbot { left: 14px; right: 14px; bottom: 24px; gap: 10px; }
    .temp { font-size: 50px; letter-spacing: -1px; flex: 0 0 auto; }
    .temp sup { font-size: 15px; }
    .hmeta { font-size: 12px; line-height: 1.55; min-width: 0; }
    .hmeta > div { white-space: nowrap; }
    .rng i { width: 52px; }
  }
  @container (max-width: 440px) {
    .week { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px; margin: 12px 12px 0; }
    .wd:nth-child(n+7) { display: none; }
    .wd .wxi { width: 32px; height: 32px; }
    .wp { font-size: 10.5px; }
    .cmp { flex-basis: 78px; width: 78px; height: 78px; }
  }
  .days { display: flex; flex-direction: column; }
  .day { display: grid; grid-template-columns: 44px 30px 38px 1fr 30px 1.2fr 30px 46px; align-items: center; gap: 6px; padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,.05); font-size: 13px; }
  .day:last-child { border-bottom: none; }
  .dp { color: #4fc3f7; font-size: 12px; }
  .dmm { position: relative; height: 16px; background: rgba(255,255,255,.04); border-radius: 4px; overflow: hidden; }
  .dmm i { position: absolute; left: 0; top: 0; bottom: 0; background: rgba(79,195,247,.45); }
  .dmm b { position: relative; font-size: 11px; font-weight: 400; padding-left: 5px; line-height: 16px; }
  .dlo { text-align: right; opacity: .65; }
  .drange { position: relative; height: 6px; background: rgba(255,255,255,.07); border-radius: 3px; }
  .drange i { position: absolute; top: 0; bottom: 0; border-radius: 3px; background: linear-gradient(90deg, #ffca28, #ff7043); }
  .dw { font-size: 11px; opacity: .8; }
  .conswrap { display: flex; flex-direction: column; gap: 16px; padding-top: 6px; }
  .ch { display: flex; align-items: baseline; gap: 8px; font-size: 13px; }
  .ch span { opacity: .7; min-width: 96px; flex: 0 0 auto; white-space: nowrap; margin-right: 6px; }
  .ch b { font-size: 16px; font-weight: 500; }
  .ch em { font-style: normal; font-size: 11px; padding: 1px 7px; border-radius: 8px; margin-left: auto; }
  .ag { background: rgba(76,175,80,.15); color: #81c784; }
  .dg { background: rgba(255,160,0,.15); color: #ffb74d; }
  .track { position: relative; height: 26px; margin-top: 14px; }
  .track::before { content: ""; position: absolute; left: 0; right: 0; top: 7px; height: 2px; background: rgba(255,255,255,.08); }
  .span { position: absolute; top: 5px; height: 6px; border-radius: 3px; background: rgba(255,255,255,.12); }
  .dot { position: absolute; top: 3px; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: #90a4ae; }
  .dot i { position: absolute; top: 12px; left: 50%; transform: translateX(-50%); font-size: 9.5px; font-style: normal; opacity: .7; white-space: nowrap; }
  .dot.loc { background: var(--gold); box-shadow: 0 0 6px rgba(212,175,55,.8); }
  .dot.loc i { color: var(--gold); opacity: 1; top: -13px; }
  .dot.up i { top: -21px; }
  .dot.low i { top: 27px; }
  .dot.up::after, .dot.low::after { content: ""; position: absolute; left: 4.5px; width: 1px; background: rgba(144,164,174,.55); }
  .dot.up::after { bottom: 10px; height: 9px; }
  .dot.low::after { top: 10px; height: 16px; }
  .track.high { margin-top: 22px; }
  .track.deep { height: 42px; }
  .note { font-size: 11.5px; opacity: .55; margin-top: 12px; }
  .empty { padding: 24px 0; text-align: center; opacity: .6; font-size: 13px; }
  @media (prefers-reduced-motion: reduce) { .alert, .tile.hot { animation: none; } }
`;

// ---------- Visual editor ----------
// ha-form and the selectors are loaded lazily by Home Assistant; opening the editor of a built-in
// card once makes sure they are defined before our form renders.
async function twcLoadEditorParts() {
  if (customElements.get("ha-form") && customElements.get("ha-selector")) return;
  try {
    const helpers = window.loadCardHelpers ? await window.loadCardHelpers() : null;
    const card = helpers && await helpers.createCardElement({ type: "entities", entities: [] });
    if (card && card.constructor.getConfigElement) await card.constructor.getConfigElement();
  } catch (e) { /* the editor still works once Home Assistant has loaded ha-form */ }
}

const TWC_LANG_NAMES = { en: "English", de: "Deutsch", th: "ไทย", vi: "Tiếng Việt", id: "Bahasa Indonesia", ms: "Bahasa Melayu", fil: "Filipino", km: "ខ្មែរ", lo: "ລາວ", my: "မြန်မာ", "zh-Hans": "简体中文", "zh-Hant": "繁體中文", ja: "日本語", ko: "한국어", hi: "हिन्दी", bn: "বাংলা", ne: "नेपाली", si: "සිංහල", ta: "தமிழ்" };

// entity filters: device classes where sensors normally carry one; a value already set that does
// not match is never hidden (the filter is dropped for that field)
const ED_SENSOR = [{ domain: "sensor" }];
const edDc = (...dc) => [{ domain: "sensor", device_class: dc }];

class TropicalWeatherCardEditor extends HTMLElement {
  setConfig(config) {
    const cfg = Object.assign({}, config || {});
    // our own config-changed coming back: keep the form data (empty rows, text being typed)
    if (this._emitted && JSON.stringify(cfg) === this._emitted) { this._config = cfg; return; }
    this._config = cfg;
    this._data = this._toData(cfg);
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    if (first) this._render();
  }

  connectedCallback() { twcLoadEditorParts().then(() => this._render()); }

  _lang() {
    const h = this._hass;
    return resolveLang((h && h.locale && h.locale.language) || (h && h.language) || "en");
  }
  _label(key) {
    const l = this._lang();
    return (I18N_ED[l] && I18N_ED[l][key]) || I18N_ED.en[key] || key;
  }
  _help(key) {
    const l = this._lang();
    return (I18N_ED_HELP[l] && I18N_ED_HELP[l][key]) || I18N_ED_HELP.en[key] || undefined;
  }

  // form data: defaults shown where the option is not set, alerts split into "auto" + entities
  _toData(cfg) {
    const d = Object.assign({}, cfg);
    for (const k of ED_DEFAULT_KEYS) if (d[k] === undefined || d[k] === null) d[k] = TWC_DEFAULTS[k];
    const al = cfg.alerts == null ? [] : Array.isArray(cfg.alerts) ? cfg.alerts : [cfg.alerts];
    d._alerts_auto = al.includes("auto");
    d.alerts = al.filter((a) => a !== "auto");
    if (typeof d.alert_areas === "string") d.alert_areas = [d.alert_areas];
    if (typeof d.sources === "string") d.sources = [d.sources];
    // indoor rooms as flat fields _in<i>_name / _temperature / _humidity (the first ED_ROOMS rooms)
    const rooms = Array.isArray(cfg.indoor) ? cfg.indoor : [];
    rooms.slice(0, ED_ROOMS).forEach((r, i) => { if (r && typeof r === "object") for (const f of ["name", "temperature", "humidity"]) d[`_in${i}_${f}`] = r[f] ?? undefined; });
    delete d.indoor;
    return d;
  }

  _entity(name, filter) {
    const rm = /^_in(\d)_(\w+)$/.exec(name);
    const cur = rm ? ((this._config && this._config.indoor) || [])[+rm[1]]?.[rm[2]] : this._config && this._config[name];
    const ids = Array.isArray(cur) ? cur : cur ? [cur] : [];
    const st = this._hass ? this._hass.states : {};
    const fits = (id) => {
      const s = st[id];
      if (!s) return true;
      return filter.some((f) => (!f.domain || id.startsWith(f.domain + ".")) && (!f.device_class || f.device_class.includes(s.attributes && s.attributes.device_class)));
    };
    const sel = filter && ids.every(fits) ? { filter } : {};
    return { name, selector: { entity: sel } };
  }

  // room slots: the rooms set plus one empty slot, at most ED_ROOMS
  _roomFields() {
    const n = Math.min(ED_ROOMS, (Array.isArray(this._config.indoor) ? this._config.indoor.length : 0) + 1);
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = this._entity(`_in${i}_temperature`, edDc("temperature")), h = this._entity(`_in${i}_humidity`, edDc("humidity"));
      out.push({ type: "grid", name: "", flatten: true, schema: [{ name: `_in${i}_name`, selector: { text: {} } }, t, h] });
    }
    return out;
  }

  _schema() {
    const num = (name, o = {}) => ({ name, selector: { number: Object.assign({ mode: "box" }, o) } });
    const bool = (name) => ({ name, selector: { boolean: {} } });
    const text = (name, o = {}) => ({ name, selector: { text: o } });
    const select = (name, options) => ({ name, selector: { select: { mode: "dropdown", options } } });
    const sec = (key, icon, schema, expanded) => ({ type: "expandable", name: "", flatten: true, title: this._label(key), icon, expanded: !!expanded, schema });
    const langs = [{ value: "auto", label: this._label("opt_auto") }, ...Object.keys(TWC_LANG_NAMES).map((k) => ({ value: k, label: TWC_LANG_NAMES[k] }))];
    const multi = this._entity("sources", [{ domain: "weather" }]);
    multi.selector.entity.multiple = true;
    const alerts = this._entity("alerts", null);
    alerts.selector.entity.multiple = true;
    return [
      sec("sec_basic", "mdi:weather-partly-cloudy", [
        this._entity("weather", [{ domain: "weather" }]),
        text("name"),
        multi,
        this._entity("sun", [{ domain: "sun" }]),
        select("language", langs),
        select("climate", ["auto", "tropical", "subtropical", "temperate"].map((v) => ({ value: v, label: this._label(v === "auto" ? "opt_auto" : "climate_" + v) }))),
        select("units", ["auto", "metric", "imperial"].map((v) => ({ value: v, label: this._label(v === "auto" ? "opt_auto" : "units_" + v) }))),
      ], true),
      sec("sec_sensors", "mdi:thermometer", [
        this._entity("temperature", edDc("temperature")),
        this._entity("humidity", edDc("humidity")),
        this._entity("pressure", edDc("pressure", "atmospheric_pressure")),
        this._entity("pressure_trend", ED_SENSOR),
        num("elevation", { unit_of_measurement: "m", step: 1 }),
        num("pressure_offset", { unit_of_measurement: "hPa", step: 0.1 }),
        this._entity("solar_radiation", ED_SENSOR),
        this._entity("rain_rate", edDc("precipitation_intensity", "precipitation")),
        this._entity("illuminance", edDc("illuminance")),
        num("illuminance_factor", { min: 1, step: 1 }),
        num("illuminance_max", { min: 1, unit_of_measurement: "lx", step: 1 }),
        this._entity("observed_condition", null),
        this._entity("wind_gust", edDc("wind_speed")),
      ]),
      sec("sec_planner", "mdi:calendar-clock", [
        bool("insights"),
        num("best_max_feels", { unit_of_measurement: "°C", step: 0.5 }),
        num("best_max_uv", { min: 0.5, max: 15, step: 0.5 }),
        this._entity("breeding", ED_SENSOR),
        this._entity("dengue", ED_SENSOR),
        bool("beach"),
        this._entity("waves", ED_SENSOR),
        num("beach_max_wave", { min: 0.1, max: 10, step: 0.1, unit_of_measurement: "m" }),
        num("beach_max_uv", { min: 1, max: 15, step: 1 }),
        this._entity("nowcast", ED_SENSOR),
        bool("flood"),
        num("flood_heavy_mm", { min: 1, step: 1, unit_of_measurement: "mm" }),
        num("flood_very_heavy_mm", { min: 1, step: 1, unit_of_measurement: "mm" }),
        bool("activity"),
        num("activity_max_wbgt", { min: 20, max: 35, step: 0.5, unit_of_measurement: "°C" }),
        this._entity("air_quality", ED_SENSOR),
        this._entity("pm25", ED_SENSOR),
        bool("sun_protection"),
        num("skin_type", { min: 1, max: 6, step: 1, mode: "slider" }),
      ]),
      sec("sec_indoor", "mdi:home-thermometer-outline", [
        ...this._roomFields(),
        num("indoor_mold_rh", { min: 50, max: 95, step: 1, unit_of_measurement: "%" }),
      ]),
      sec("sec_sea", "mdi:waves", [
        this._entity("sea_temperature", ED_SENSOR),
        this._entity("tide", ED_SENSOR),
        this._entity("lightning_distance", ED_SENSOR),
        this._entity("lightning_counter", ED_SENSOR),
        this._entity("lightning_azimuth", ED_SENSOR),
        num("lightning_alert_km", { min: 1, step: 1, unit_of_measurement: "km" }),
        this._entity("cyclone", ED_SENSOR),
        num("cyclone_alert_km", { min: 1, step: 10, unit_of_measurement: "km" }),
      ]),
      sec("sec_alerts", "mdi:alert-outline", [
        bool("_alerts_auto"),
        alerts,
        text("alert_areas", { multiple: true }),
        select("alert_min_severity", ["minor", "moderate", "severe", "extreme"].map((v) => ({ value: v, label: this._label("sev_" + v) }))),
        num("alert_max_age", { min: 1, step: 1, unit_of_measurement: "h" }),
      ]),
      sec("sec_look", "mdi:palette-outline", [
        bool("show_week"),
        num("show_hours", { min: 1, max: 168, step: 1 }),
        num("show_hours_compact", { min: 1, max: 6, step: 1 }),
        text("asset_path"),
        bool("tropical_mode"),
        bool("rain_consensus"),
        bool("glow"),
      ]),
    ];
  }

  _render() {
    if (!this._hass || !this._config || !customElements.get("ha-form")) return;
    if (!this._form) {
      this.innerHTML = "";
      const style = document.createElement("style");
      style.textContent = ".twc-note{margin:12px 4px 4px;color:var(--secondary-text-color);font-size:13px;line-height:1.4}";
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => {
        const rm = /^_in(\d)_(\w+)$/.exec(s.name || "");
        if (rm) return `${this._label("room")} ${+rm[1] + 1} · ${this._label(rm[2])}`;
        return this._label(s.name === "_alerts_auto" ? "alerts_auto" : s.name);
      };
      this._form.computeHelper = (s) => (/^_in0_name$/.test(s.name || "") ? this._help("room") : /^_in\d_/.test(s.name || "") ? undefined : this._help(s.name === "_alerts_auto" ? "alerts_auto" : s.name));
      this._form.addEventListener("value-changed", (ev) => this._changed(ev));
      this._note = document.createElement("p");
      this._note.className = "twc-note";
      this.append(style, this._form, this._note);
    }
    this._form.hass = this._hass;
    const schema = this._schema(), key = JSON.stringify(schema);
    if (key !== this._schemaKey) { this._schemaKey = key; this._form.schema = schema; }
    this._form.data = this._data;
    this._note.textContent = this._label("radar_note") + (this._config.radar_card ? " ✓ radar_card" : "");
  }

  _changed(ev) {
    ev.stopPropagation();
    const v = Object.assign({}, ev.detail.value);
    this._data = v;
    const before = this._config;
    const out = Object.assign({}, before);
    const empty = (x) => x === undefined || x === null || (typeof x === "string" && !x.trim()) || (typeof x === "number" && !Number.isFinite(x)) || (Array.isArray(x) && !x.length);
    for (const k of ED_FIELDS) {
      let x = v[k];
      if (Array.isArray(x)) x = x.filter((e) => !empty(e));
      if (empty(x)) { delete out[k]; continue; }
      // a default only shown in the form is not written into the config
      if (!(k in before) && k in TWC_DEFAULTS && JSON.stringify(x) === JSON.stringify(TWC_DEFAULTS[k])) continue;
      out[k] = x;
    }
    const alerts = (v.alerts || []).filter((e) => !empty(e) && e !== "auto");
    if (v._alerts_auto) alerts.unshift("auto");
    const prev = before.alerts == null ? [] : Array.isArray(before.alerts) ? before.alerts : [before.alerts];
    if (!alerts.length) delete out.alerts;
    else if (JSON.stringify(alerts) !== JSON.stringify(prev)) out.alerts = alerts;
    // rooms from the slots; a slot with neither sensor is dropped, rooms beyond the slots stay as they are
    const oldRooms = Array.isArray(before.indoor) ? before.indoor : [];
    const rooms = [];
    for (let i = 0; i < ED_ROOMS; i++) {
      const g = (f) => { const x = v[`_in${i}_${f}`]; return empty(x) ? null : x; };
      const r = { name: g("name"), temperature: g("temperature"), humidity: g("humidity") };
      if (!r.temperature && !r.humidity) continue;
      const o = {};
      if (r.name) o.name = r.name;
      o.temperature = r.temperature || "";
      o.humidity = r.humidity || "";
      rooms.push(o);
    }
    rooms.push(...oldRooms.slice(ED_ROOMS));
    if (!rooms.length) delete out.indoor;
    else if (JSON.stringify(rooms) !== JSON.stringify(oldRooms)) out.indoor = rooms;
    if (JSON.stringify(out) === JSON.stringify(before)) return;
    this._config = out;
    this._emitted = JSON.stringify(out);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: out }, bubbles: true, composed: true }));
    this._render();
  }
}

const ED_FIELDS = ["weather", "name", "sources", "sun", "language", "climate", "units",
  "temperature", "humidity", "pressure", "pressure_trend", "elevation", "pressure_offset", "solar_radiation", "rain_rate", "illuminance", "illuminance_factor", "illuminance_max", "observed_condition", "wind_gust",
  "insights", "best_max_feels", "best_max_uv", "breeding", "dengue", "beach", "waves", "beach_max_wave", "beach_max_uv", "nowcast", "flood", "flood_heavy_mm", "flood_very_heavy_mm", "activity", "activity_max_wbgt", "air_quality", "pm25", "sun_protection", "skin_type",
  "indoor_mold_rh",
  "sea_temperature", "tide", "lightning_distance", "lightning_counter", "lightning_azimuth", "lightning_alert_km", "cyclone", "cyclone_alert_km",
  "alert_areas", "alert_min_severity", "alert_max_age",
  "show_week", "show_hours", "show_hours_compact", "asset_path", "tropical_mode", "rain_consensus", "glow"];
const ED_ROOMS = 4;
const ED_DEFAULT_KEYS = ED_FIELDS.filter((k) => TWC_DEFAULTS[k] !== null && TWC_DEFAULTS[k] !== undefined);
if (!customElements.get("tropical-weather-card-editor")) customElements.define("tropical-weather-card-editor", TropicalWeatherCardEditor);

customElements.define("tropical-weather-card", TropicalWeatherCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "tropical-weather-card", name: "Tropical Weather Card", description: "A weather card built for the tropics: heat index, rain outlook, thunderstorm tracking, tides and day planning in 19 languages", preview: true });
console.info(`%c TROPICAL-WEATHER-CARD %c v${TWC_VERSION} `, "background:#d4af37;color:#000;font-weight:700", "background:#141416;color:#d4af37");
