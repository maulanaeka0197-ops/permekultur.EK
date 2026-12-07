export type FlowKind = 'air' | 'org' | 'food';

export type SeasonMode = 'pagi' | 'hujan' | 'kemarau';

export type MenuMode =
  | 'jelajah'
  | 'konsep'
  | 'kait'
  | 'solusi'
  | 'lanjut'
  | 'agrowisata';

export type SpecimenType =
  | 'mango-tree'
  | 'papaya-tree'
  | 'tomato-chili'
  | 'eggplant-bush'
  | 'lemongrass-clump'
  | 'lotus-aquatic'
  | 'passionfruit-vine'
  | 'kale-rosette'
  | 'basil-rosemary'
  | 'comfrey-compost'
  | 'cacao-seedling'
  | 'vetiver-grass'
  | 'marigold-refugia'
  | 'sweet-potato-cover'
  | 'banana-circle'
  | 'cassava-plant'
  | 'peanut-legume'
  | 'bamboo-clump'
  | 'mulch-tree'
  | 'solar-house-garden';

export const PRINCIPLES: string[] = [
  'Amati dan berinteraksi',
  'Tangkap dan simpan energi',
  'Peroleh hasil',
  'Atur diri dan terima umpan balik',
  'Hargai sumber daya terbarukan',
  'Jangan hasilkan limbah',
  'Rancang dari pola ke detail',
  'Padukan, jangan pisahkan',
  'Gunakan solusi kecil dan perlahan',
  'Hargai keragaman',
  'Manfaatkan tepian',
  'Tanggapi perubahan secara kreatif',
];

export interface LingkarElement {
  id: string;
  name: string;
  label: string;
  zona: string | number;
  x: number;
  y: number;
  description: string;
  principles: number[];
  spots?: [number, number][];
  anchorHeight: number;
  anchorZOffset?: number;
  specimen: {
    type: SpecimenType;
    plantTitle: string;
    scientificName: string;
    layer: string;
    agroRole: string;
    vermiNote: string;
    waterNeed: string;
    sunlight: string;
    harvestCycle: string;
  };
}

export const SPOTS: Record<string, [number, number][]> = {
  buah: [
    [170, 76],
    [132, 48],
    [184, 128],
    [122, 176],
    [12, 184],
  ],
  kanopi: [
    [20, 40],
    [184, 30],
    [190, 138],
    [188, 190],
    [124, 226],
  ],
  sela: [
    [82, 58],
    [76, 118],
    [128, 124],
    [118, 60],
    [84, 206],
    [134, 142],
  ],
};

// Note: Fixed overlapping (42, 156) tag anchor for 'pagar' vs 'ayam' by offsetting pagar's 3D tag anchor cleanly
export const ELEMENTS: LingkarElement[] = [
  {
    id: 'rumah',
    name: 'Rumah dan atap',
    label: 'Rumah',
    zona: 0,
    x: 100,
    y: 100,
    description:
      'Pusat kegiatan. Atap berfungsi menangkap air hujan. Air kakus dipisah ke septik tank.',
    principles: [7, 1, 8],
    anchorHeight: 6.6,
    specimen: {
      type: 'solar-house-garden',
      plantTitle: 'Taman Teras & Penangkap Hujan',
      scientificName: 'Plectranthus amboinicus · Epipremnum aureum',
      layer: 'Zona 0 · Pusat Hunian & Pemanen Hujan',
      agroRole:
        'Tanaman pot teras menyejukkan serambi dan menyerap cipratan air atap sebelum masuk talang.',
      vermiNote:
        'Sisa dapur dari rumah menjadi bahan bakar utama rumah maggot dan rumah kompos.',
      waterNeed: 'Sedang',
      sunlight: 'Parsial Teduh',
      harvestCycle: 'Panen daun herbal sepanjang tahun',
    },
  },
  {
    id: 'tandon',
    name: 'Tandon air hujan',
    label: 'Tandon',
    zona: 0,
    x: 135,
    y: 76,
    description:
      'Menyimpan air talang untuk musim kemarau. Diletakkan di bagian tinggi agar air mengalir dengan gravitasi.',
    principles: [2, 5, 9],
    anchorHeight: 4.5,
    specimen: {
      type: 'vetiver-grass',
      plantTitle: 'Akar Wangi Penahan Erosi Tandon',
      scientificName: 'Chrysopogon zizanioides',
      layer: 'Zona 0 · Konservasi Air Gravitasi',
      agroRole:
        'Mengikat tanah di sekitar pondasi tandon pada kontur lahan miring agar tidak tergerus luapan air.',
      vermiNote:
        'Daun pangkasan akar wangi menjadi bahan mulsa lembap untuk bedengan sayur dan kompos.',
      waterNeed: 'Tahan Kering – Lembap',
      sunlight: 'Penuh',
      harvestCycle: 'Pangkas daun tiap 60 hari',
    },
  },
  {
    id: 'spiral',
    name: 'Spiral herbal',
    label: 'Herbal',
    zona: 1,
    x: 68,
    y: 80,
    description:
      'Bumbu dan tanaman obat. Bentuk spiral memberi tempat kering di atas dan lembap di bawah.',
    principles: [7, 10, 11, 3],
    anchorHeight: 3.2,
    specimen: {
      type: 'basil-rosemary',
      plantTitle: 'Rosemary, Kemangi & Mint Spiral',
      scientificName: 'Salvia rosmarinus · Ocimum basilicum',
      layer: 'Zona 1 · Mikroklimat Vertikal',
      agroRole:
        'Puncak spiral yang kering cocok untuk rosemary dan thyme; bagian dasar lembap menyuburkan mint dan kucai.',
      vermiNote:
        'Media kascing di kantong batu spiral menjaga nutrisi lepas lambat bagi tanaman bumbu.',
      waterNeed: 'Berjenjang (kering atas, lembap bawah)',
      sunlight: 'Penuh (6+ jam)',
      harvestCycle: 'Petik pucuk tiap 14 hari',
    },
  },
  {
    id: 'bedeng',
    name: 'Kebun sayur polikultur',
    label: 'Kebun',
    zona: 1,
    x: 100,
    y: 142,
    description:
      'Kangkung, bayam, sawi, tomat, terong, dan daun bawang ditanam campur, tidak sejenis dalam satu petak.',
    principles: [1, 3, 10, 4],
    anchorHeight: 3.2,
    specimen: {
      type: 'kale-rosette',
      plantTitle: 'Sawi, Kale & Sayur Polikultur',
      scientificName: 'Brassica juncea · Brassica oleracea',
      layer: 'Zona 1 · Produksi Sayur Harian',
      agroRole:
        'Polikultur mencampur sayuran berakar dangkal dan dalam untuk memecah serangan hama monokultur.',
      vermiNote:
        'Mendapat asupan langsung pupuk kascing dari rumah kompos dan air kolam lele.',
      waterNeed: 'Rutin (Pagi & Sore)',
      sunlight: 'Penuh – Parsial',
      harvestCycle: '28–45 hari per rotasi',
    },
  },
  {
    id: 'bibit',
    name: 'Pembibitan',
    label: 'Bibit',
    zona: 1,
    x: 148,
    y: 112,
    description:
      'Menyiapkan tanaman pengganti dan benih untuk musim berikutnya.',
    principles: [9, 12, 5],
    anchorHeight: 3.2,
    specimen: {
      type: 'cacao-seedling',
      plantTitle: 'Bibit Unggul Pekarangan',
      scientificName: 'Solanum lycopersicum · Theobroma cacao',
      layer: 'Zona 1 · Rumah Semai Kaca',
      agroRole:
        'Menjamin kemandirian benih lokal dan pasokan bibit siap tanam untuk pergantian musim.',
      vermiNote:
        'Campuran 1:2 kascing ayak halus dengan cocopeat menghasilkan perakaran bibit yang kuat.',
      waterNeed: 'Kabut Halus Harian',
      sunlight: 'Tersaring (Paranet / Kaca)',
      harvestCycle: 'Pindah tanam 21–30 hari',
    },
  },
  {
    id: 'saring',
    name: 'Saringan tanaman',
    label: 'Saringan',
    zona: 1,
    x: 72,
    y: 120,
    description: 'Menyaring air bekas mandi sebelum dipakai di kebun.',
    principles: [6, 8, 9],
    anchorHeight: 3.2,
    specimen: {
      type: 'vetiver-grass',
      plantTitle: 'Bunga Kana & Akar Wangi Biofilter',
      scientificName: 'Canna indica · Chrysopogon zizanioides',
      layer: 'Zona 1 · Fitoremediasi Greywater',
      agroRole:
        'Akar tanaman rawa berpadu dengan kerikil dan arang mengikat fosfat dan sisa sabun ringan.',
      vermiNote:
        'Air hasil saringan yang bersih dialirkan menuju lubang pisang agar lahan selalu lembap.',
      waterNeed: 'Selalu Basah',
      sunlight: 'Penuh – Parsial',
      harvestCycle: 'Pangkas biomassa tiap 45 hari',
    },
  },
  {
    id: 'ayam',
    name: 'Kandang ayam',
    label: 'Ayam',
    zona: 2,
    x: 42,
    y: 156,
    description: 'Telur, daging, dan kotoran untuk kompos.',
    principles: [3, 8, 6],
    anchorHeight: 4.0,
    specimen: {
      type: 'mulch-tree',
      plantTitle: 'Daun Kelor & Azolla Pakan Ternak',
      scientificName: 'Moringa oleifera · Azolla pinnata',
      layer: 'Zona 2 · Integrasi Ternak Sehat',
      agroRole:
        'Ayam menggaruk serasah kering, memakan larva BSF dan azolla, serta menghasilkan pupuk kandang.',
      vermiNote:
        'Kotoran ayam difermentasi dulu di rumah kompos sebelum aman bagi bedengan cacing.',
      waterNeed: 'Air Minum Bersih Harian',
      sunlight: 'Teduh Parsial',
      harvestCycle: 'Telur harian · Kompos tiap 2 minggu',
    },
  },
  {
    id: 'maggot',
    name: 'Rumah maggot',
    label: 'Maggot',
    zona: 2,
    x: 50,
    y: 40,
    description:
      'Larva lalat tentara hitam mengurai sisa dapur menjadi pakan berprotein.',
    principles: [6, 5, 9],
    anchorHeight: 3.2,
    specimen: {
      type: 'comfrey-compost',
      plantTitle: 'Komfrey & Bioreaktor Organik BSF',
      scientificName: 'Hermetia illucens · Symphytum × uplandicum',
      layer: 'Zona 2 · Pengurai Cepat Sisa Dapur',
      agroRole:
        'Mengubah sisa buah, nasi, dan sayuran dapur dalam 10–14 hari menjadi larva protein tinggi.',
      vermiNote:
        'Kasgot (bekas maggot) berpadu dengan kompos daun untuk mempercepat pematangan kascing.',
      waterNeed: 'Lembap Terkendali',
      sunlight: 'Teduh Beratap',
      harvestCycle: 'Panen larva tiap 12–14 hari',
    },
  },
  {
    id: 'kompos',
    name: 'Rumah kompos',
    label: 'Rumah kompos',
    zona: 2,
    x: 52,
    y: 196,
    description:
      'Bangunan beratap dengan tiga bak: bahan baru, sedang terurai, dan matang. Atap melindungi dari hujan, sisi terbuka menjaga udara mengalir.',
    principles: [6, 4, 5],
    anchorHeight: 4.6,
    specimen: {
      type: 'comfrey-compost',
      plantTitle: 'Komfrey & Vermikultur 3 Bak',
      scientificName: 'Symphytum × uplandicum · Lumbricus rubellus',
      layer: 'Zona 2 · Dapur Kesuburan Tanah',
      agroRole:
        'Tiga bak berurutan memisahkan bahan segar, dekomposisi aktif, dan kascing matang siap ayak.',
      vermiNote:
        'Daun komfrey di tepi rumah kompos dipangkas sebagai aktivator nitrogen dan pakan cacing.',
      waterNeed: 'Lembap 70%',
      sunlight: 'Teduh Beratap',
      harvestCycle: 'Panen kascing tiap 30–45 hari',
    },
  },
  {
    id: 'kolam',
    name: 'Kolam lele dan azolla',
    label: 'Kolam',
    zona: 2,
    x: 148,
    y: 157,
    description:
      'Menyimpan air, menghasilkan ikan, dan menumbuhkan azolla.',
    principles: [2, 8, 11, 3],
    anchorHeight: 3.2,
    specimen: {
      type: 'lotus-aquatic',
      plantTitle: 'Teratai & Azolla Bio-Nutrisi',
      scientificName: 'Nelumbo nucifera · Azolla microphylla',
      layer: 'Zona 2 · Akuakultur & Termal Mikro',
      agroRole:
        'Azolla memfiksasi nitrogen sebagai pakan ikan & ayam; teratai menjaga air tetap teduh dan jernih.',
      vermiNote:
        'Air kolam kaya nutrisi dialirkan ke bedengan sayur sebagai pupuk cair alami.',
      waterNeed: 'Terendam Penuh',
      sunlight: 'Penuh (5–7 jam)',
      harvestCycle: 'Panen azolla mingguan · Ikan 3 bulan',
    },
  },
  {
    id: 'circle',
    name: 'Lubang pisang (banana circle)',
    label: 'Banana',
    zona: 3,
    x: 31,
    y: 86,
    description:
      'Lubang berisi bahan organik, dikelilingi pisang. Menampung air bekas yang sudah disaring.',
    principles: [6, 2, 11],
    anchorHeight: 3.6,
    specimen: {
      type: 'banana-circle',
      plantTitle: 'Rumpun Pisang & Spons Organik',
      scientificName: 'Musa acuminata × balbisiana',
      layer: 'Zona 3 · Pemanen Greywater & Biomassa',
      agroRole:
        'Lubang tengah berisi ranting dan mulsa bertindak seperti spons yang menyerap air bekas tersaring.',
      vermiNote:
        'Kelembapan lubang mulsa menciptakan habitat alami cacing tanah di bawah akar pisang.',
      waterNeed: 'Tinggi (dari Saringan)',
      sunlight: 'Penuh',
      harvestCycle: 'Buah 9–11 bulan · Daun/pelepah rutin',
    },
  },
  {
    id: 'buah',
    name: 'Hortikultura buah',
    label: 'Buah',
    zona: 3,
    x: 170,
    y: 76,
    description:
      'Tanaman buah disebar di beberapa titik. Pilih paket buah di bawah.',
    principles: [3, 10, 2],
    spots: SPOTS.buah,
    anchorHeight: 3.4,
    specimen: {
      type: 'mango-tree',
      plantTitle: 'Pohon Buah Tropis Pekarangan',
      scientificName: 'Mangifera indica · Carica papaya',
      layer: 'Zona 3 · Lapisan Buah Produktif',
      agroRole:
        'Tersebar di 5 titik lahan agar cahaya tetap masuk ke bedengan sayur tanpa saling berebut akar.',
      vermiNote:
        'Buah gugur dan kulit buah kembali ke rumah kompos atau lubang pisang.',
      waterNeed: 'Sedang',
      sunlight: 'Penuh (6–8 jam)',
      harvestCycle: 'Panen musiman & sepanjang tahun (pepaya)',
    },
  },
  {
    id: 'singkong',
    name: 'Singkong tumpang sari',
    label: 'Singkong',
    zona: 3,
    x: 108,
    y: 196,
    description:
      'Cadangan karbohidrat, ditanam berselang dengan kacang tanah sebagai penutup tanah.',
    principles: [12, 3, 9],
    anchorHeight: 3.2,
    specimen: {
      type: 'cassava-plant',
      plantTitle: 'Singkong & Ubi Tumpang Sari',
      scientificName: 'Manihot esculenta',
      layer: 'Zona 3 · Ketahanan Pangan Karbohidrat',
      agroRole:
        'Batangnya tahan kering di kontur selatan, daun mudanya bisa dimasak, umbinya jadi cadangan energi.',
      vermiNote:
        'Kulit singkong dan daun tua dicacah sebagai sumber karbon dan pakan ternak.',
      waterNeed: 'Rendah – Sedang',
      sunlight: 'Penuh',
      harvestCycle: '7–9 bulan panen umbi',
    },
  },
  {
    id: 'kacang',
    name: 'Kacang-kacangan',
    label: 'Kacang',
    zona: 3,
    x: 158,
    y: 197,
    description:
      'Protein nabati. Bintil akarnya membantu menambat nitrogen.',
    principles: [5, 8, 10],
    anchorHeight: 3.2,
    specimen: {
      type: 'peanut-legume',
      plantTitle: 'Kacang Tanah & Penambat Nitrogen',
      scientificName: 'Arachis hypogaea · Vigna unguiculata',
      layer: 'Zona 3 · Pemupuk Nitrogen Alami',
      agroRole:
        'Bakteri Rhizobium di bintil akar mengikat nitrogen udara ke dalam tanah untuk tanaman tetangga.',
      vermiNote:
        'Brangkasan daun kacang pasca panen sangat kaya nitrogen untuk bahan hijau rumah kompos.',
      waterNeed: 'Sedang',
      sunlight: 'Penuh',
      harvestCycle: '90–100 hari',
    },
  },
  {
    id: 'bambu',
    name: 'Bambu',
    label: 'Bambu',
    zona: 4,
    x: 28,
    y: 223,
    description:
      'Pemecah angin, bahan ajir dan kandang, penahan tanah di bagian bawah.',
    principles: [5, 9, 7],
    anchorHeight: 7.0,
    specimen: {
      type: 'bamboo-clump',
      plantTitle: 'Rumpun Bambu Apus Penahan Tebing',
      scientificName: 'Gigantochloa apus',
      layer: 'Zona 4 · Sabuk Penahan Erosi & Material',
      agroRole:
        'Akar serabut rapat mengunci lereng selatan dan meredam angin barat sebelum masuk area kebun.',
      vermiNote:
        'Serasah daun bambu kaya silika yang sangat baik untuk mulsa penutup bedengan.',
      waterNeed: 'Rendah (mandiri air hujan)',
      sunlight: 'Penuh',
      harvestCycle: 'Tebang pilih batang tua tiap tahun',
    },
  },
  {
    id: 'pohon',
    name: 'Pohon mulsa',
    label: 'Mulsa',
    zona: 4,
    x: 88,
    y: 223,
    description: 'Pohon penaung yang rutin dipangkas daunnya.',
    principles: [2, 4, 5],
    anchorHeight: 6.5,
    specimen: {
      type: 'mulch-tree',
      plantTitle: 'Gamal & Lamtoro Penghasil Mulsa',
      scientificName: 'Gliricidia sepium · Leucaena leucocephala',
      layer: 'Zona 4 · Pabrik Biomassa Kebun',
      agroRole:
        'Tahan pangkas berat (chop-and-drop); setiap pemangkasan menghasilkan berton-ton biomassa nitrogen.',
      vermiNote:
        'Daun hasil pangkas disebar sebagai mulsa singkong atau dimasukkan ke bak rumah kompos.',
      waterNeed: 'Rendah',
      sunlight: 'Penuh',
      harvestCycle: 'Pangkas rutin 3–4× per tahun',
    },
  },
  {
    id: 'alami',
    name: 'Area alami',
    label: 'Alami',
    zona: 5,
    x: 168,
    y: 223,
    description:
      'Dibiarkan tumbuh untuk penyerbuk, burung, dan predator hama. Tempat mengamati perubahan.',
    principles: [1, 4, 10, 12, 11],
    anchorHeight: 6.0,
    specimen: {
      type: 'marigold-refugia',
      plantTitle: 'Flora Liar & Suaka Penyerbuk',
      scientificName: 'Cosmos caudatus · Tagetes · Wedelia',
      layer: 'Zona 5 · Suaka Ekologi Tanpa Intervensi',
      agroRole:
        'Ruang observasi suksesi alam sekaligus rumah bagi lebah liar, capung, dan burung pemakan ulat.',
      vermiNote:
        'Menjadi tolok ukur alami kesehatan tanah pekarangan tanpa campur tangan manusia.',
      waterNeed: 'Alami (air hujan)',
      sunlight: 'Bervariasi (kanopi alami)',
      harvestCycle: 'Tidak dipanen · Zona observasi',
    },
  },
  {
    id: 'pagar',
    name: 'Pagar hidup kandang',
    label: 'Pagar hidup',
    zona: '2',
    x: 42,
    y: 156,
    description:
      'Gamal, kelor, dan lamtoro ditanam rapat mengelilingi kandang sebagai pembatas, peneduh, dan sumber daun. Tetap pasang kawat atau bambu di sela tanaman agar ayam tidak lolos.',
    principles: [8, 5, 11, 6],
    anchorHeight: 2.3,
    anchorZOffset: 4.5,
    specimen: {
      type: 'passionfruit-vine',
      plantTitle: 'Kelor, Gamal & Rambat Pagar Hidup',
      scientificName: 'Moringa oleifera · Passiflora edulis',
      layer: 'Zona 2 · Pagar Multifungsi Kandang',
      agroRole:
        'Membatasi ruang gerak ayam, memberi keteduhan alami, dan menyediakan daun segar bernutrisi.',
      vermiNote:
        'Pangkasan cabang berlebih masuk ke rumah kompos untuk menjaga rasio karbon-nitrogen.',
      waterNeed: 'Rendah – Sedang',
      sunlight: 'Penuh',
      harvestCycle: 'Pangkas pucuk tiap 3 minggu',
    },
  },
  {
    id: 'kanopi',
    name: 'Pohon kanopi tersebar',
    label: 'Kanopi',
    zona: '1–4',
    x: 20,
    y: 40,
    description:
      'Nangka, mangga, dan kelor disebar sebagai lapisan atas. Dipangkas rutin agar bedeng tetap mendapat cahaya.',
    principles: [2, 10, 7, 9],
    spots: SPOTS.kanopi,
    anchorHeight: 5.8,
    specimen: {
      type: 'mango-tree',
      plantTitle: 'Nangka & Mangga Kanopi Atas',
      scientificName: 'Artocarpus heterophyllus · Mangifera indica',
      layer: 'Zona 1–4 · Lapisan Tajuk Tertinggi',
      agroRole:
        'Menangkap energi surya maksimal dan menurunkan suhu permukaan tanah hingga 4–6 °C di siang terik.',
      vermiNote:
        'Daun gugur secara alami memberi asupan karbon coklat konstan untuk kompos.',
      waterNeed: 'Sedang (akar dalam)',
      sunlight: 'Penuh',
      harvestCycle: 'Panen tahunan · Pangkas tajuk tiap 6 bulan',
    },
  },
  {
    id: 'sela',
    name: 'Tanaman sela tersebar',
    label: 'Tanaman sela',
    zona: '1–3',
    x: 82,
    y: 58,
    description:
      'Cabai, kemangi, serai, kenikir, dan bunga tahi kotok diselipkan di antara tanaman lain untuk panen tambahan dan keragaman.',
    principles: [10, 8, 11, 3],
    spots: SPOTS.sela,
    anchorHeight: 3.2,
    specimen: {
      type: 'sweet-potato-cover',
      plantTitle: 'Kenikir, Serai, Cabai & Penutup Tanah',
      scientificName: 'Tagetes · Cymbopogon · Capsicum',
      layer: 'Zona 1–3 · Pengisi Celah & Pengendali Hama',
      agroRole:
        'Mengisi ruang kosong di antara bedengan dan pohon buah untuk menekan gulma sekaligus mengundang musuh alami hama.',
      vermiNote:
        'Akar serabut dan perakaran dangkalnya menjaga agregat tanah kaya humus tetap remah.',
      waterNeed: 'Sedang',
      sunlight: 'Penuh – Parsial',
      harvestCycle: 'Panen kontinu 30–60 hari',
    },
  },
];

export interface EcosystemFlow {
  from: string;
  to: string;
  label: string;
  kind: FlowKind;
}

export function classifyFlowKind(text: string): FlowKind {
  if (/air (hujan|siraman|bekas|tersaring|kolam)/.test(text)) return 'air';
  if (
    /^(sayur|bumbu|telur|ikan|buah|umbi|polong|bibit sayur)/.test(text)
  ) {
    return 'food';
  }
  return 'org';
}

const RAW_FLOWS: [string, string, string][] = [
  ['rumah', 'tandon', 'air hujan'],
  ['tandon', 'kolam', 'air hujan'],
  ['tandon', 'bedeng', 'air siraman'],
  ['tandon', 'bibit', 'air siraman'],
  ['rumah', 'saring', 'air bekas mandi'],
  ['saring', 'circle', 'air tersaring'],
  ['rumah', 'maggot', 'sisa dapur'],
  ['maggot', 'ayam', 'pakan'],
  ['maggot', 'kolam', 'pakan'],
  ['ayam', 'kompos', 'kotoran'],
  ['pohon', 'kompos', 'daun'],
  ['kompos', 'bedeng', 'pupuk'],
  ['kompos', 'bibit', 'media semai'],
  ['kolam', 'bedeng', 'air kolam sebagai pupuk cair'],
  ['kolam', 'ayam', 'azolla'],
  ['bibit', 'bedeng', 'bibit sayur'],
  ['bedeng', 'rumah', 'sayur'],
  ['spiral', 'rumah', 'bumbu dan obat'],
  ['ayam', 'rumah', 'telur dan daging'],
  ['kolam', 'rumah', 'ikan'],
  ['circle', 'buah', 'bahan organik dan pisang'],
  ['buah', 'rumah', 'buah'],
  ['singkong', 'rumah', 'umbi'],
  ['kacang', 'rumah', 'polong'],
  ['kacang', 'kompos', 'sisa tanaman'],
  ['pohon', 'singkong', 'mulsa'],
  ['bambu', 'bedeng', 'ajir'],
  ['bambu', 'ayam', 'bahan kandang'],
  ['alami', 'bedeng', 'penyerbuk dan predator hama'],
  ['alami', 'buah', 'penyerbuk'],
  ['pagar', 'kompos', 'daun pangkasan'],
  ['kanopi', 'kompos', 'daun gugur'],
  ['sela', 'rumah', 'bumbu dan lalapan'],
  ['tandon', 'spiral', 'air siraman'],
  ['kompos', 'spiral', 'pupuk'],
  ['spiral', 'bedeng', 'bunga pengundang penyerbuk'],
  ['kompos', 'sela', 'pupuk'],
  ['sela', 'bedeng', 'pengalih dan pengundang musuh alami hama'],
  ['kompos', 'buah', 'pupuk'],
  ['kompos', 'kanopi', 'pupuk'],
  ['kanopi', 'bedeng', 'naungan sebagian'],
];

export const FLOWS: EcosystemFlow[] = RAW_FLOWS.map(([from, to, label]) => ({
  from,
  to,
  label,
  kind: classifyFlowKind(label),
}));

export interface FruitPackage {
  id: string;
  name: string;
  fruits: string;
  fruitColor: number;
  note: string;
}

export const FRUIT_PACKAGES: FruitPackage[] = [
  {
    id: 'tropis-manis',
    name: 'Paket Tropis Manis',
    fruits: 'Mangga, Pepaya, Nanas',
    fruitColor: 0xff9f1c,
    note: 'Kombinasi buah cepat berbuah (pepaya & nanas) sambil menunggu pohon mangga berproduksi optimal.',
  },
  {
    id: 'pekarangan-segar',
    name: 'Paket Pekarangan Segar',
    fruits: 'Pisang, Jambu Air, Jeruk Nipis',
    fruitColor: 0xe63946,
    note: 'Cocok untuk kebutuhan jus, lalapan buah, dan bumbu dapur harian dengan tajuk ringkas.',
  },
  {
    id: 'kanopi-abadi',
    name: 'Paket Buah Kanopi',
    fruits: 'Nangka, Alpukat, Rambutan',
    fruitColor: 0x84cc16,
    note: 'Pohon buah jangka panjang bernilai ekonomi tinggi sekaligus penyumbang serasah kompos melimpah.',
  },
];

export const GOALS: [string, string, string][] = [
  [
    '🥬',
    'Pangan rumah',
    'Memenuhi sebagian kebutuhan sayur, buah, dan protein dari pekarangan.',
  ],
  [
    '💧',
    'Hemat air',
    'Menampung hujan dan memakai ulang air bekas mandi.',
  ],
  [
    '♻️',
    'Olah sisa',
    'Sisa dapur, daun, dan kotoran diolah di tempat.',
  ],
  [
    '🐝',
    'Tanah & hayati',
    'Menjaga kesuburan tanah dan keragaman makhluk hidup.',
  ],
];

export const ETHICS: [string, string][] = [
  [
    'Peduli bumi',
    'Air dan bahan organik dikembalikan ke tanah, dan ada ruang alami.',
  ],
  ['Peduli sesama', 'Pangan, protein, dan bumbu untuk penghuni rumah.'],
  [
    'Berbagi adil',
    'Kelebihan panen, bibit, dan kompos direncanakan untuk dibagikan ke tetangga.',
  ],
];

export const ZONES: [string, string][] = [
  ['Zona 0: Pusat', 'Rumah dan tandon air hujan.'],
  ['Zona 1: Sering dikunjungi', 'Kebun sayur, spiral herbal, pembibitan.'],
  ['Zona 2: Dirawat harian', 'Ayam, kolam, rumah kompos, maggot.'],
  ['Zona 3: Produksi', 'Buah, singkong, kacang, banana circle.'],
  ['Zona 4: Semi-liar', 'Bambu dan pohon mulsa.'],
  ['Zona 5: Alami', 'Dibiarkan tumbuh untuk diamati.'],
];

export const CYCLES: [string, string[], string][] = [
  [
    'Siklus air',
    ['rumah', 'tandon', 'kolam', 'bedeng', 'rumah'],
    'Air hujan dari atap disimpan di tandon, mengisi kolam, lalu air kolam menyuburkan kebun. Hasil kebun kembali ke rumah.',
  ],
  [
    'Siklus sisa dapur',
    ['rumah', 'maggot', 'ayam', 'kompos', 'bedeng', 'rumah'],
    'Sisa dapur dimakan maggot, maggot menjadi pakan ayam, kotoran ayam menjadi kompos, dan kompos menyuburkan sayur.',
  ],
  [
    'Siklus air bekas',
    ['rumah', 'saring', 'circle', 'buah', 'rumah'],
    'Air bekas mandi disaring, dipakai di banana circle, dan menjadi buah yang kembali ke rumah.',
  ],
];

export const WEAKNESSES: [string, string, string, string][] = [
  [
    '💧',
    'Belum ada hitungan air',
    'Kapasitas tandon belum dibandingkan dengan hujan dan kebutuhan.',
    'Hitung air tertampung. Contoh: atap 60 m² × hujan 100 mm × 0,8 = ±4.800 liter. Ganti dengan data lokasi.',
  ],
  [
    '📍',
    'Data lahan masih rekaan',
    'Curah hujan, jenis tanah, dan kemiringan belum diukur.',
    'Pakai lokasi nyata: amati lahan, uji tanah, dan cari data curah hujan setempat.',
  ],
  [
    '🌳',
    'Terlalu padat',
    'Pekarangan 500 m² bisa terlalu rimbun oleh pohon besar.',
    'Batasi 2–3 pohon kanopi, pilih bibit yang mudah dikendalikan, pangkas rutin.',
  ],
  [
    '🎋',
    'Bambu bisa menyebar',
    'Rimpang bambu tertentu merambat dan mendesak tanaman lain.',
    'Pilih bambu berumpun, atau ganti dengan vetiver dan gamal.',
  ],
  [
    '🐔',
    'Risiko dari ternak',
    'Ayam bisa menimbulkan bau dan penyakit.',
    'Batasi jumlah, jaga alas kering, beri jarak dari rumah dan kebun.',
  ],
  [
    '🦟',
    'Kolam bisa bermasalah',
    'Berpotensi jadi sarang nyamuk atau meluap saat hujan.',
    'Pelihara ikan pemakan jentik dan buat pelimpah ke parit resapan.',
  ],
  [
    '🧼',
    'Air bekas bersabun',
    'Sabun dan deterjen bisa mengganggu tanah dan tanaman.',
    'Pakai sabun yang ramah tanah, dan jangan siramkan ke sayur daun.',
  ],
  [
    '🧰',
    'Tenaga dan biaya',
    'Perawatan dan anggaran belum direncanakan.',
    'Buat jadwal perawatan dan anggaran, lalu bangun bertahap.',
  ],
  [
    '🤝',
    'Aspek sosial lemah',
    'Berbagi hasil baru sebatas rencana tertulis.',
    'Jadwalkan berbagi bibit, kompos, dan panen dengan tetangga.',
  ],
];

export const YEARS: [string, string, string, [string, string, string]][] = [
  [
    'Tahun 0',
    'Membangun dasar',
    'Amati lahan, buat parit resapan, tandon, dan rumah kompos. Tanam penutup tanah dan bibit pohon.',
    [
      'Tanah mulai ditutup mulsa dan air mulai ditampung.',
      'Keluar biaya awal. Panen belum ada.',
      'Rencana dibahas bersama penghuni rumah.',
    ],
  ],
  [
    'Tahun 1',
    'Mulai berproduksi',
    'Sayur, herbal, dan tanaman sela dipanen berulang. Ayam dan kolam mulai dikelola.',
    [
      'Sisa dapur dan kotoran mulai diolah di tempat.',
      'Sebagian belanja sayur dan bumbu berkurang.',
      'Bibit dan hasil berlebih mulai dibagi.',
    ],
  ],
  [
    'Tahun 3',
    'Saling menopang',
    'Pohon memberi naungan, sebagian buah mulai dipanen, dan mulsa dihasilkan sendiri.',
    [
      'Tanah diharapkan lebih gembur dan makhluk hidup lebih beragam.',
      'Kebutuhan pupuk dan pakan dari luar diharapkan turun.',
      'Pekarangan bisa jadi tempat belajar tetangga.',
    ],
  ],
  [
    'Tahun 5',
    'Sistem matang',
    'Lapisan tanaman terbentuk. Fokus pada pemangkasan, peremajaan, dan evaluasi.',
    [
      'Siklus air dan nutrisi berjalan dengan perawatan rutin.',
      'Panen lebih beragam dan kelebihannya bisa dijual.',
      'Berbagi bibit, kompos, dan pengetahuan secara berkala.',
    ],
  ],
];

export const INDICATORS: string[] = [
  'Liter air hujan yang tertampung dan terpakai',
  'Berat sisa organik yang diolah',
  'Berat panen sayur, buah, telur, dan ikan',
  'Belanja pupuk dan pakan dari luar',
  'Jumlah jenis tanaman dan satwa yang teramati',
  'Berapa kali berbagi hasil atau bibit',
];

export const EDGE_POSTS: Record<
  'konsep' | 'kait' | 'solusi' | 'lanjut',
  { x: number; z: number; a: number; c: string; n: string }
> = {
  konsep: { x: -23.5, z: 0, a: -1.5708, c: '#b4582f', n: 'Pos Konsep' },
  kait: { x: 0, z: 28.5, a: 0, c: '#2f6b4a', n: 'Pos Keterkaitan' },
  solusi: { x: 23.5, z: 0, a: 1.5708, c: '#d9694a', n: 'Pos Analisis' },
  lanjut: { x: 0, z: -28.5, a: 3.14159, c: '#3d86a8', n: 'Pos Keberlanjutan' },
};

export const AGRO_PACKAGES = [
  {
    id: 'tur-pelajar',
    title: 'Tur Edukasi Pelajar & Komunitas',
    duration: '90 Menit · Min. 5 Peserta',
    price: 'Rp 45.000 / orang',
    highlights: [
      'Jelajah 6 zona permakultur & 20 elemen pekarangan',
      'Praktik panen sayur polikultur & memberi pakan lele-azolla',
      '1 bibit sayur dalam pot kascing siap bawa pulang',
    ],
  },
  {
    id: 'workshop-kompos',
    title: 'Workshop Vermikultur & Maggot BSF',
    duration: '3 Jam · Termasuk Modul',
    price: 'Rp 150.000 / orang',
    highlights: [
      'Pengelolaan rumah kompos 3 bak & biopori pisang',
      'Cara memelihara larva BSF untuk pakan ayam & ikan',
      'Starter kit kascing murni 2 kg & panduan rasio C/N',
    ],
  },
  {
    id: 'konsultasi-lahan',
    title: 'Desain Pekarangan & Portofolio Lahan',
    duration: 'Sesi Privat · Survei & Denah',
    price: 'Rp 450.000 / paket',
    highlights: [
      'Pemetaan sektor matahari, angin muson, & aliran air',
      'Perhitungan kapasitas tandon air hujan sesuai luas atap',
      'Rekomendasi paket buah & rencana bertahap Tahun 0–5',
    ],
  },
];
