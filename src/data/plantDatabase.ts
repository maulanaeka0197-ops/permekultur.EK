import { SpecimenType } from './lingkarHidupData';

export type PlantCategory =
  | 'Sayuran Daun & Buah'
  | 'Buah & Kanopi'
  | 'Herbal & Refugia'
  | 'Umbi, Legum & Pangan'
  | 'Akuatik, Mulsa & Konservasi';

export type SeasonSuitability =
  | 'Semua Musim'
  | 'Optimal Musim Hujan'
  | 'Tahan Kemarau';

export interface ProcessedOption {
  title: string;
  detail: string;
}

export interface PlantDatabaseEntry {
  id: string;
  name: string;
  scientificName: string;
  localNames: string;
  category: PlantCategory;
  elementIds: string[];
  specimenType: SpecimenType;
  accentHex: string;
  layer: string;
  zona: string;
  soilPh: string;
  temperature: string;
  spacing: string;
  waterNeed: string;
  sunlight: string;
  harvestCycle: string;
  yieldEstimate: string;
  nutrientRole: string;
  propagation: string;
  seasonSuitability: SeasonSuitability;
  companions: string[];
  avoidWith: string[];
  plantableVariants: string[];
  processedOptions: ProcessedOption[];
  agroRole: string;
  vermiNote: string;
}

export const PLANT_CATEGORIES: PlantCategory[] = [
  'Sayuran Daun & Buah',
  'Buah & Kanopi',
  'Herbal & Refugia',
  'Umbi, Legum & Pangan',
  'Akuatik, Mulsa & Konservasi',
];

export const PLANT_DATABASE: PlantDatabaseEntry[] = [
  {
    id: 'db-kale-sawi',
    name: 'Kale Nero & Sawi Hijau',
    scientificName: 'Brassica oleracea · Brassica juncea',
    localNames: 'Kale Tuscan, Sawi Caisim, Pakcoy',
    category: 'Sayuran Daun & Buah',
    elementIds: ['bedeng', 'bibit'],
    specimenType: 'kale-rosette',
    accentHex: '#6AA84F',
    layer: 'Lapisan Herba Bawah',
    zona: 'Zona 1',
    soilPh: '6,0 – 6,8',
    temperature: '20 – 29 °C',
    spacing: '30 × 35 cm',
    waterNeed: 'Rutin pagi & sore (lembap merata)',
    sunlight: 'Penuh – Naungan Parsial (4–6 jam)',
    harvestCycle: '28 – 45 hari (petik daun luar bertahap)',
    yieldEstimate: '1,4 – 2,2 kg / m² per siklus',
    nutrientRole: 'Penyerap nitrogen tinggi & penutup bedeng',
    propagation: 'Semai biji di rumah bibit (14–21 hari)',
    seasonSuitability: 'Optimal Musim Hujan',
    companions: ['Kemangi', 'Daun Bawang', 'Marigold', 'Kacang Tanah'],
    avoidWith: ['Stroberi', 'Tomat terlalu rapat'],
    plantableVariants: [
      'Kale Nero Tuscan',
      'Sawi Caisim Manis',
      'Pakcoy Hijau',
      'Bayam Batik',
    ],
    processedOptions: [
      {
        title: 'Sayur Segar & Salad Harian',
        detail: 'Petik daun muda tiap pagi untuk tumisan, sup, atau salad segar kebun.',
      },
      {
        title: 'Keripik Kale Panggang (Kale Chips)',
        detail: 'Dipanggang suhu rendah dengan minyak kelapa & garam laut sebagai camilan agrowisata.',
      },
      {
        title: 'Jus Hijau Pekarangan',
        detail: 'Dicampur nanas, jeruk nipis, dan mint dari spiral herbal.',
      },
    ],
    agroRole:
      'Ditanam bergilir secara polikultur bersama daun bawang dan kenikir untuk memutus siklus ulat daun.',
    vermiNote:
      'Sangat responsif terhadap kascing rumah kompos dan siraman encer air kolam lele-azolla.',
  },
  {
    id: 'db-tomat-cabai',
    name: 'Tomat Mawar & Cabai Rawit',
    scientificName: 'Solanum lycopersicum · Capsicum frutescens',
    localNames: 'Tomat Ceri, Cabai Rawit Merah, Cabai Keriting',
    category: 'Sayuran Daun & Buah',
    elementIds: ['bedeng', 'sela', 'bibit'],
    specimenType: 'tomato-chili',
    accentHex: '#E0483E',
    layer: 'Semak Produktif (dengan ajir bambu)',
    zona: 'Zona 1 & 3',
    soilPh: '5,8 – 6,6',
    temperature: '22 – 32 °C',
    spacing: '50 × 60 cm',
    waterNeed: 'Sedang (irigasi tetes/kabut di pangkal)',
    sunlight: 'Penuh (6–8 jam)',
    harvestCycle: '60 – 85 hari panen perdana, lanjut 4 bulan',
    yieldEstimate: '2,0 – 3,4 kg / tanaman per musim',
    nutrientRole: 'Penyerap fosfor & kalium buah',
    propagation: 'Semai biji & stek tunas air tomat',
    seasonSuitability: 'Semua Musim',
    companions: ['Kemangi', 'Marigold', 'Bawang Merah', 'Wortel'],
    avoidWith: ['Kentang', 'Terong terlalu berdekatan (keluarga Solanaceae)'],
    plantableVariants: [
      'Tomat Ceri Kuning & Merah',
      'Tomat Sayur Mawar',
      'Cabai Rawit Cakra',
      'Cabai Merah Keriting',
    ],
    processedOptions: [
      {
        title: 'Saus Tomat & Sambal Kebun Botol',
        detail: 'Olahan buah panen raya tanpa pengawet untuk oleh-oleh pengunjung agrowisata.',
      },
      {
        title: 'Pestisida Nabati Ekstrak Cabai',
        detail: 'Buah cabai tua dicampur bawang putih untuk mengusir kutu daun secara alami.',
      },
      {
        title: 'Benih Seleksi Pekarangan',
        detail: 'Biji dari buah tersehat difermentasi dan dikeringkan untuk stok pembibitan.',
      },
    ],
    agroRole:
      'Ditopang ajir bambu dari Zona 4 dan dilindungi bunga marigold serta kemangi sebagai pengusir hama.',
    vermiNote:
      'Pangkasan tunas bawah dan kulit buah masuk ke bak kompos atau pakan larva maggot BSF.',
  },
  {
    id: 'db-terong-ungu',
    name: 'Terong Ungu & Lalap',
    scientificName: 'Solanum melongena',
    localNames: 'Terong Ungu Panjang, Terong Gelatik Hijau',
    category: 'Sayuran Daun & Buah',
    elementIds: ['bedeng', 'sela'],
    specimenType: 'eggplant-bush',
    accentHex: '#7E3AF2',
    layer: 'Semak Bawah–Menengah',
    zona: 'Zona 1',
    soilPh: '5,8 – 6,8',
    temperature: '24 – 33 °C',
    spacing: '60 × 60 cm',
    waterNeed: 'Sedang – Cukup',
    sunlight: 'Penuh (6+ jam)',
    harvestCycle: '55 – 75 hari setelah tanam',
    yieldEstimate: '1,8 – 2,6 kg / tanaman',
    nutrientRole: 'Pemanfaatan ruang tajuk tengah',
    propagation: 'Semai biji di pot cocopeat-kascing',
    seasonSuitability: 'Tahan Kemarau',
    companions: ['Kacang Panjang', 'Kemangi', 'Marigold', 'Bayam'],
    avoidWith: ['Adas', 'Tomat berhimpitan'],
    plantableVariants: [
      'Terong Ungu Panjang',
      'Terong Bulat Lalap Hijau',
      'Terong Putih Telur',
    ],
    processedOptions: [
      {
        title: 'Balado & Terong Bakar Lahan',
        detail: 'Menu utama jamuan makan siang organik untuk peserta tur agrowisata.',
      },
      {
        title: 'Lalapan Terong Gelatik Segar',
        detail: 'Dipetik muda renyah bersama sambal terasi dan kemangi spiral.',
      },
      {
        title: 'Kompos Batang Kaya Serat',
        detail: 'Batang pasca panen dicacah halus menjadi bahan coklat rumah kompos.',
      },
    ],
    agroRole:
      'Daunnya lebar memberi keteduhan mikro bagi bayam dan selada di bawahnya.',
    vermiNote:
      'Butuh mulsa jerami atau daun gamal agar kelembapan akar terjaga di musim kemarau.',
  },
  {
    id: 'db-mangga',
    name: 'Mangga Harumanis & Gedong',
    scientificName: 'Mangifera indica',
    localNames: 'Mangga Harumanis, Mangga Gedong Gincu',
    category: 'Buah & Kanopi',
    elementIds: ['buah', 'kanopi'],
    specimenType: 'mango-tree',
    accentHex: '#F59E0B',
    layer: 'Kanopi Tinggi (6–10 m terkelola)',
    zona: 'Zona 1–4',
    soilPh: '5,5 – 7,0',
    temperature: '24 – 35 °C',
    spacing: '6 × 6 m (tajuk dipangkas berkala)',
    waterNeed: 'Rendah – Sedang (akar tunggang dalam)',
    sunlight: 'Penuh sepanjang hari',
    harvestCycle: 'Berbuah 2–3 tahun (okulasi), panen musiman',
    yieldEstimate: '35 – 70 kg / pohon dewasa per musim',
    nutrientRole: 'Penangkap surya & penurun suhu mikro 4–6 °C',
    propagation: 'Okulasi / sambung pucuk',
    seasonSuitability: 'Tahan Kemarau',
    companions: ['Kacang Tanah', 'Jahe', 'Serai Wangi', 'Ubi Jalar'],
    avoidWith: ['Tanaman sayur butuh sinar penuh tepat di bawah tajuk'],
    plantableVariants: [
      'Mangga Harumanis',
      'Mangga Gedong Gincu',
      'Mangga Chokanan (berbuah rutin)',
    ],
    processedOptions: [
      {
        title: 'Buah Meja & Paket Petik Buah',
        detail: 'Daya tarik utama wisata petik buah saat musim kemarau–peralihan.',
      },
      {
        title: 'Manisan & Sorbet Mangga Kebun',
        detail: 'Buah matang pohon diolah menjadi es lilin atau manisan kering tanpa pemanis buatan.',
      },
      {
        title: 'Serasah Daun Penutup Tanah',
        detail: 'Daun gugur menjaga kelembapan cincin akar dan memasok karbon rumah kompos.',
      },
    ],
    agroRole:
      'Membentuk atap hijau di sisi barat-utara untuk meredam terik siang bagi bedeng sayur.',
    vermiNote:
      'Kulit dan buah busuk menjadi pakan cepat bagi larva maggot BSF sebelum jadi kasgot.',
  },
  {
    id: 'db-pepaya',
    name: 'Pepaya Calina & Hawai',
    scientificName: 'Carica papaya',
    localNames: 'Pepaya California, Pepaya Bangkok',
    category: 'Buah & Kanopi',
    elementIds: ['buah', 'circle'],
    specimenType: 'papaya-tree',
    accentHex: '#FB923C',
    layer: 'Sub-kanopi Cepat Tumbuh',
    zona: 'Zona 3',
    soilPh: '6,0 – 6,8',
    temperature: '23 – 33 °C',
    spacing: '2,5 × 2,5 m',
    waterNeed: 'Sedang (drainase baik, tidak tergenang)',
    sunlight: 'Penuh (6–8 jam)',
    harvestCycle: 'Mulai panen 7–8 bulan, kontinu tiap minggu',
    yieldEstimate: '25 – 45 kg / pohon per tahun',
    nutrientRole: 'Buah cepat hasil sementara pohon keras tumbuh',
    propagation: 'Semai biji dari buah matang',
    seasonSuitability: 'Semua Musim',
    companions: ['Pisang', 'Ubi Jalar', 'Kacang Tanah', 'Marigold'],
    avoidWith: ['Area tergenang air terus-menerus'],
    plantableVariants: [
      'Pepaya Calina IPB-9',
      'Pepaya Merah Delima',
      'Pepaya Sayur (daun & bunga)',
    ],
    processedOptions: [
      {
        title: 'Buah Segar Harian & Rujak Kebun',
        detail: 'Dipanen mengkal atau matang pohon sepanjang tahun tanpa menunggu musim.',
      },
      {
        title: 'Tumis Bunga & Daun Pepaya Muda',
        detail: 'Dimasak dengan daun jambu/tanah liat untuk menghilangkan pahitnya.',
      },
      {
        title: 'Enzim Papain & MOL Buah Busuk',
        detail: 'Buah afkir difermentasi dengan gula merah menjadi Mikroorganisme Lokal (MOL) pengurai kompos.',
      },
    ],
    agroRole:
      'Mengisi jeda waktu antara tanam sayur semusim dan panen pohon buah tahunan (mangga/nangka).',
    vermiNote:
      'Batang tua yang lunak sangat disukai cacing tanah saat dicacah ke dalam lubang pisang.',
  },
  {
    id: 'db-markisa',
    name: 'Markisa Ungu & Kuning Rambat',
    scientificName: 'Passiflora edulis',
    localNames: 'Markisa Ungu Manis, Markisa Kuning Segar',
    category: 'Buah & Kanopi',
    elementIds: ['pagar', 'buah'],
    specimenType: 'passionfruit-vine',
    accentHex: '#7C3AED',
    layer: 'Lapisan Rambat Vertikal',
    zona: 'Zona 2 & 3',
    soilPh: '5,8 – 6,8',
    temperature: '20 – 30 °C',
    spacing: '2 – 3 m sepanjang para-para pagar',
    waterNeed: 'Sedang – Lembap',
    sunlight: 'Penuh – Parsial',
    harvestCycle: '7 – 9 bulan setelah tanam',
    yieldEstimate: '8 – 15 kg / tanaman per tahun',
    nutrientRole: 'Tirai peneduh vertikal & pemecah angin pagar',
    propagation: 'Stek sulur atau semai biji',
    seasonSuitability: 'Semua Musim',
    companions: ['Kelor', 'Gamal', 'Kacang Tanah', 'Kemangi'],
    avoidWith: ['Tanaman yang mudah tercekik sulur di dekatnya'],
    plantableVariants: [
      'Markisa Ungu Manis',
      'Markisa Kuning Asam Segar',
      'Telang Biru (rambat pendamping)',
    ],
    processedOptions: [
      {
        title: 'Sirup & Minuman Dingin Markisa',
        detail: 'Sajian selamat datang (welcome drink) khas untuk tamu agrowisata.',
      },
      {
        title: 'Peneduh Alami Kandang Ayam',
        detail: 'Merambat di atas pagar bambu agar suhu kandang lebih sejuk 3–4 °C.',
      },
      {
        title: 'Pakan Serat & Hijauan Ayam',
        detail: 'Pangkasan sulur muda menjadi selingan pakan segar untuk unggas.',
      },
    ],
    agroRole:
      'Mengubah pagar batas kandang menjadi ruang tanam vertikal berproduktivitas tinggi.',
    vermiNote:
      'Kulit markisa pasca peras kaya pektin dan cepat terurai menjadi kompos lembap.',
  },
  {
    id: 'db-pisang',
    name: 'Pisang Raja & Kepok Circle',
    scientificName: 'Musa acuminata × balbisiana',
    localNames: 'Pisang Raja Bulu, Pisang Kepok, Pisang Cavendish',
    category: 'Buah & Kanopi',
    elementIds: ['circle', 'buah'],
    specimenType: 'banana-circle',
    accentHex: '#EAB308',
    layer: 'Sub-kanopi Biomassa Tinggi',
    zona: 'Zona 3',
    soilPh: '5,5 – 7,0',
    temperature: '24 – 34 °C',
    spacing: 'Lingkaran diameter 2,5 m mengelilingi lubang mulsa',
    waterNeed: 'Tinggi (dipasok dari greywater tersaring)',
    sunlight: 'Penuh',
    harvestCycle: '9 – 11 bulan per tandan + anakan berlanjut',
    yieldEstimate: '18 – 30 kg / tandan per rumpun',
    nutrientRole: 'Spons penyerap air bekas & penghasil mulsa melimpah',
    propagation: 'Anakan rebung (sucker)',
    seasonSuitability: 'Optimal Musim Hujan',
    companions: ['Ubi Jalar', 'Talas', 'Pepaya', 'Serai'],
    avoidWith: ['Bedeng sayur yang butuh kondisi kering'],
    plantableVariants: [
      'Pisang Raja Bulu',
      'Pisang Kepok Kuning',
      'Pisang Ambon Lumut',
    ],
    processedOptions: [
      {
        title: 'Buah Segar, Pisang Goreng & Sale',
        detail: 'Hasil pangan energi tinggi sepanjang tahun dari anakan bergiliran.',
      },
      {
        title: 'Lodeh & Abon Jantung Pisang',
        detail: 'Jantung pisang diolah menjadi lauk nabati sehat bernilai jual.',
      },
      {
        title: 'Pupuk Cair Kalium & Pembungkus Alami',
        detail: 'Batang semu difermentasi menjadi POC kalium pemacu buah; daunnya untuk pembungkus makanan.',
      },
    ],
    agroRole:
      'Menangkap dan menguapkan ulang air limbah mandi yang sudah lolos biofilter tanaman.',
    vermiNote:
      'Pelepah pisang lembap di tengah lingkaran menjadi hotel cacing tanah terbaik di kebun.',
  },
  {
    id: 'db-kemangi-rosemary',
    name: 'Kemangi, Rosemary & Mint Spiral',
    scientificName: 'Ocimum basilicum · Salvia rosmarinus · Mentha',
    localNames: 'Kemangi Jawa, Rosemary, Daun Mint',
    category: 'Herbal & Refugia',
    elementIds: ['spiral', 'sela'],
    specimenType: 'basil-rosemary',
    accentHex: '#2F7D4A',
    layer: 'Herba Aromatik Bertingkat',
    zona: 'Zona 1',
    soilPh: '6,0 – 7,2',
    temperature: '20 – 31 °C',
    spacing: '25 × 30 cm di kantong batu spiral',
    waterNeed: 'Berjenjang (puncak kering rosemary, dasar lembap mint)',
    sunlight: 'Penuh – Parsial',
    harvestCycle: 'Petik pucuk pertama 25 hari, berlanjut tiap 2 minggu',
    yieldEstimate: '0,6 – 1,1 kg daun aromatik / m²',
    nutrientRole: 'Pengusir hama aromatik & pengundang lebah penyerbuk',
    propagation: 'Stek batang di air atau semai biji kemangi',
    seasonSuitability: 'Semua Musim',
    companions: ['Tomat', 'Cabai', 'Terong', 'Kubis/Kale'],
    avoidWith: ['Sage & Rosemary tidak boleh di tempat tergenang'],
    plantableVariants: [
      'Kemangi Kampung Harum',
      'Rosemary Tahan Panas',
      'Spearmint & Peppermint',
      'Oregano Kuba (bangun-bangun)',
    ],
    processedOptions: [
      {
        title: 'Teh Herbal Seduh & Infused Water',
        detail: 'Campuran mint, serai, dan rosemary untuk minuman relaksasi pengunjung.',
      },
      {
        title: 'Bumbu Masak & Pesto Segar',
        detail: 'Kemangi dan basil diolah menjadi minyak bumbu herbal kemasan botol.',
      },
      {
        title: 'Lilin & Semprotan Pengusir Nyamuk',
        detail: 'Minyak atsiri rosemary dan kemangi untuk area duduk taman.',
      },
    ],
    agroRole:
      'Bentuk spiral batu menciptakan beragam kelembapan dan arah sinar dalam ruang sempit 3 × 3 m.',
    vermiNote:
      'Aroma minyak atsirinya tidak mengganggu cacing saat sisa pangkas dicampur bahan coklat.',
  },
  {
    id: 'db-serai-jahe',
    name: 'Serai Wangi & Jahe Merah',
    scientificName: 'Cymbopogon citratus · Zingiber officinale var. rubrum',
    localNames: 'Sereh Dapur, Serai Wangi, Jahe Emprit & Merah',
    category: 'Herbal & Refugia',
    elementIds: ['spiral', 'sela', 'buah'],
    specimenType: 'lemongrass-clump',
    accentHex: '#84CC16',
    layer: 'Rumpun Tepi & Bawah Kanopi',
    zona: 'Zona 1 & 3',
    soilPh: '5,5 – 6,8',
    temperature: '23 – 34 °C',
    spacing: '45 × 45 cm',
    waterNeed: 'Sedang (tahan kemarau setelah mapan)',
    sunlight: 'Penuh – Teduh Ringan (jahe suka parsial)',
    harvestCycle: 'Serai 4 bulan · Rimpang jahe 8–10 bulan',
    yieldEstimate: '2,5 – 4,0 kg rimpang & batang / rumpun',
    nutrientRole: 'Penahan larian air tepi bedeng & penolak serangga',
    propagation: 'Pemecahan anakan rumpun & rimpang bertunas',
    seasonSuitability: 'Tahan Kemarau',
    companions: ['Mangga', 'Cabai', 'Singkong', 'Kacang Tanah'],
    avoidWith: ['Lahan rawa becek tanpa drainase'],
    plantableVariants: [
      'Serai Dapur',
      'Serai Wangi Sitronela',
      'Jahe Merah Hangat',
      'Kunyit Kuning & Kencur',
    ],
    processedOptions: [
      {
        title: 'Wedang Jahe Serai Instan',
        detail: 'Minuman tradisional bubuk gula aren + jahe merah + serai sebagai suvenir khas.',
      },
      {
        title: 'Minyak Oles & Pengusir Hama Kebun',
        detail: 'Ekstrak serai wangi menekan populasi lalat buah dan nyamuk kebun.',
      },
      {
        title: 'Mulsa Aromatik Bedengan',
        detail: 'Daun serai tua dipangkas untuk penutup tanah agar kelembapan terjaga.',
      },
    ],
    agroRole:
      'Ditanam sebagai sabuk tepi bedengan dan bawah pohon buah agar ruang teduh parsial tetap produktif.',
    vermiNote:
      'Daun serai yang dipotong kecil-kecil memperkaya serat kompos tanpa mengundang hama.',
  },
  {
    id: 'db-marigold-kenikir',
    name: 'Kenikir & Marigold Refugia',
    scientificName: 'Tagetes erecta · Cosmos caudatus',
    localNames: 'Bunga Tahi Kotok, Kenikir Ulam Raja',
    category: 'Herbal & Refugia',
    elementIds: ['alami', 'sela', 'bedeng'],
    specimenType: 'marigold-refugia',
    accentHex: '#F97316',
    layer: 'Tanaman Sela & Sabuk Refugia',
    zona: 'Zona 1, 3 & 5',
    soilPh: '5,8 – 7,2',
    temperature: '20 – 33 °C',
    spacing: '30 × 30 cm di ujung bedeng',
    waterNeed: 'Rendah – Sedang',
    sunlight: 'Penuh',
    harvestCycle: '35 – 50 hari berbunga & pucuk siap petik',
    yieldEstimate: 'Kontinu 4–6 bulan bunga & lalap',
    nutrientRole: 'Pengendali nematoda akar & rumah serangga predator',
    propagation: 'Tebar biji kering langsung',
    seasonSuitability: 'Tahan Kemarau',
    companions: ['Tomat', 'Cabai', 'Sawi', 'Terong', 'Pepaya'],
    avoidWith: ['Tidak ada (bersahabat dengan hampir semua tanaman)'],
    plantableVariants: [
      'Marigold Afrika Oranye',
      'Kenikir Sayur Lalap',
      'Zinnia & Bunga Matahari Mini',
    ],
    processedOptions: [
      {
        title: 'Lalapan & Urap Pucuk Kenikir',
        detail: 'Pucuk kenikir muda segar menjadi sajian pecel/urap khas kebun.',
      },
      {
        title: 'Pewarna Alami & Teh Kelopak Bunga',
        detail: 'Kelopak marigold kering kaya lutein untuk pewarna pangan alami atau pakan kuning telur ayam.',
      },
      {
        title: 'Perisai Hayati Nematoda Tanah',
        detail: 'Akar marigold mengeluarkan senyawa alfa-terthienyl yang menekan cacing parasit akar tomat.',
      },
    ],
    agroRole:
      'Mengundang lebah, kupu-kupu, kepik, dan tawon parasitoid agar kebun tidak bergantung pada insektisida.',
    vermiNote:
      'Kelopak marigold kering bisa dicampur pakan ayam agar warna kuning telur makin pekat alami.',
  },
  {
    id: 'db-sirih-bangun',
    name: 'Taman Teras Sirih Gading & Bangun-bangun',
    scientificName: 'Plectranthus amboinicus · Epipremnum aureum',
    localNames: 'Daun Jinten, Torbangun, Sirih Gading',
    category: 'Herbal & Refugia',
    elementIds: ['rumah'],
    specimenType: 'solar-house-garden',
    accentHex: '#4ADE80',
    layer: 'Tanaman Pot Teras & Vertical Planter',
    zona: 'Zona 0',
    soilPh: '6,0 – 7,0',
    temperature: '21 – 32 °C',
    spacing: 'Pot gantung / bak teras 25 cm',
    waterNeed: 'Sedang (dari percikan atap & siraman ringan)',
    sunlight: 'Parsial Teduh (teras rumah)',
    harvestCycle: 'Panen daun sepanjang tahun',
    yieldEstimate: '0,4 – 0,8 kg daun herbal / tahun per pot',
    nutrientRole: 'Penyejuk mikroklimat rumah & penyaring debu',
    propagation: 'Stek batang sangat mudah tumbuh',
    seasonSuitability: 'Semua Musim',
    companions: ['Mint', 'Lidah Buaya', 'Daun Bawang Pot'],
    avoidWith: ['Kaktus pada pot yang terlalu basah'],
    plantableVariants: [
      'Bangun-bangun / Daun Jinten',
      'Sirih Gading Emas',
      'Lidah Buaya Pekarangan',
    ],
    processedOptions: [
      {
        title: 'Sup Tradisional & Obat Batuk Herbal',
        detail: 'Daun bangun-bangun berkhasiat sebagai bumbu daging serta pelancar ASI & pernapasan.',
      },
      {
        title: 'Dekorasi Penyerap Polutan Teras',
        detail: 'Sirih gading meredam panas dinding rumah dan menjaga udara beranda segar.',
      },
      {
        title: 'Stek Souvenir Pengunjung',
        detail: 'Pot kecil stek bangun-bangun mudah dibawa pulang tanpa layu.',
      },
    ],
    agroRole:
      'Zona 0 paling sering dilihat setiap hari—menyatukan fungsi rumah tinggal, herbal cepat petik, dan peneduh.',
    vermiNote:
      'Memanfaatkan media tanam kompos matang rumah kompos sehingga bebas bau di dekat rumah.',
  },
  {
    id: 'db-ubi-jalar',
    name: 'Ubi Jalar Ungu & Madu Penutup Tanah',
    scientificName: 'Ipomoea batatas',
    localNames: 'Ubi Cilembu, Ubi Ungu, Telo Rambat',
    category: 'Umbi, Legum & Pangan',
    elementIds: ['sela', 'singkong', 'buah'],
    specimenType: 'sweet-potato-cover',
    accentHex: '#9D174D',
    layer: 'Mulsa Hidup Penutup Tanah',
    zona: 'Zona 1 & 3',
    soilPh: '5,5 – 6,5',
    temperature: '22 – 32 °C',
    spacing: '30 × 70 cm di guludan atau sela pohon',
    waterNeed: 'Sedang (tahan kemarau)',
    sunlight: 'Penuh – Parsial',
    harvestCycle: 'Pucuk daun 40 hari · Umbi 3,5–4 bulan',
    yieldEstimate: '2,0 – 3,5 kg umbi / m²',
    nutrientRole: 'Menekan gulma & menjaga suhu tanah tetap sejuk',
    propagation: 'Stek pucuk batang 25 cm',
    seasonSuitability: 'Semua Musim',
    companions: ['Singkong', 'Jagung', 'Pohon Buah Muda'],
    avoidWith: ['Labu besar di bedeng kecil (berebut ruang sulur)'],
    plantableVariants: [
      'Ubi Ungu Antosianin',
      'Ubi Madu Cilembu',
      'Ubi Jalar Putih Renyah',
    ],
    processedOptions: [
      {
        title: 'Ubi Panggang Madu & Kue Kukus',
        detail: 'Sajian camilan hangat sore hari untuk tamu wisata edukasi.',
      },
      {
        title: 'Tumis Pucuk Daun Ubi Muda',
        detail: 'Daun muda sangat kaya vitamin dan bisa dipanen jauh sebelum umbinya digali.',
      },
      {
        title: 'Tepung Ubi Ungu & Pakan Ternak',
        detail: 'Sulur tua menjadi pakan segar ayam atau bahan kompos cepat urai.',
      },
    ],
    agroRole:
      'Bertindak sebagai karpet hijau hidup yang mencegah erosi percikan hujan di lereng kebun.',
    vermiNote:
      'Penutupan kanopinya menjaga cacing tanah tetap aktif di lapisan atas permukaan guludan.',
  },
  {
    id: 'db-singkong',
    name: 'Singkong Mentega & Daun Sayur',
    scientificName: 'Manihot esculenta',
    localNames: 'Ketela Pohon, Ubi Kayu Mentega, Singkong Gajah',
    category: 'Umbi, Legum & Pangan',
    elementIds: ['singkong'],
    specimenType: 'cassava-plant',
    accentHex: '#A87C52',
    layer: 'Perdu Pangan Karbohidrat',
    zona: 'Zona 3',
    soilPh: '5,0 – 6,8',
    temperature: '23 – 35 °C',
    spacing: '80 × 100 cm (diselang kacang tanah)',
    waterNeed: 'Rendah (sangat tangguh saat kemarau)',
    sunlight: 'Penuh',
    harvestCycle: '7 – 9 bulan panen umbi · Daun mulai bulan ke-2',
    yieldEstimate: '3,5 – 6,0 kg umbi / batang',
    nutrientRole: 'Cadangan karbohidrat tahan iklim ekstrem',
    propagation: 'Stek batang berkayu 20–25 cm',
    seasonSuitability: 'Tahan Kemarau',
    companions: ['Kacang Tanah', 'Jagung', 'Ubi Jalar', 'Serai'],
    avoidWith: ['Lahan tergenang air (umbi cepat busuk)'],
    plantableVariants: [
      'Singkong Mentega Empuk',
      'Singkong Manggu Manis',
      'Singkong Sayur (khusus daun lebat)',
    ],
    processedOptions: [
      {
        title: 'Getuk, Tapai & Tepung Mocaf',
        detail: 'Fermentasi singkong menjadi tepung mocaf bebas gluten bernilai ekonomi tinggi.',
      },
      {
        title: 'Sayur Daun Singkong Tumbuk',
        detail: 'Panen pucuk daun sepanjang pertumbuhan sebelum panen umbi utama.',
      },
      {
        title: 'Mulsa Batang & Kulit Singkong Kompos',
        detail: 'Sisa kupasan kulit dicacah sebagai sumber karbon di rumah kompos.',
      },
    ],
    agroRole:
      'Memanfaatkan bagian selatan lahan yang terbuka serta bersinergi dengan mulsa daun gamal.',
    vermiNote:
      'Memerlukan pencacahan kulit singkong dan pencampuran kotoran ayam agar cepat matang di kompos.',
  },
  {
    id: 'db-kacang',
    name: 'Kacang Tanah & Kacang Tunggak',
    scientificName: 'Arachis hypogaea · Vigna unguiculata',
    localNames: 'Kacang Tanah Kelinci, Kacang Tunggak, Edamame',
    category: 'Umbi, Legum & Pangan',
    elementIds: ['kacang', 'singkong'],
    specimenType: 'peanut-legume',
    accentHex: '#CA8A04',
    layer: 'Legum Penutup Tanah Rendah',
    zona: 'Zona 3',
    soilPh: '5,8 – 6,8',
    temperature: '24 – 33 °C',
    spacing: '25 × 30 cm di sela singkong',
    waterNeed: 'Sedang (cukup saat pembungaan & pengisian polong)',
    sunlight: 'Penuh',
    harvestCycle: '90 – 105 hari',
    yieldEstimate: '0,25 – 0,45 kg polong kering / m²',
    nutrientRole: 'Fiksasi Nitrogen udara oleh bakteri Rhizobium akar',
    propagation: 'Tanam langsung biji polong terpilih',
    seasonSuitability: 'Tahan Kemarau',
    companions: ['Singkong', 'Jagung', 'Sawi', 'Cabai'],
    avoidWith: ['Bawang merah & bawang putih (menghambat bintil akar)'],
    plantableVariants: [
      'Kacang Tanah Lokal',
      'Kacang Tunggak Tahan Kering',
      'Edamame / Kedelai Sayur',
    ],
    processedOptions: [
      {
        title: 'Kacang Rebus, Sangrai & Bumbu Pecel',
        detail: 'Protein nabati keluarga sekaligus bahan saus bumbu untuk hasil sayur kebun.',
      },
      {
        title: 'Pupuk Hijau Brangkasan Kaya Nitrogen',
        detail: 'Batang dan akar berbintil setelah panen disebar langsung ke bedeng atau bak kompos.',
      },
      {
        title: 'Pakan Serat & Protein Tambahan Ternak',
        detail: 'Daun kacang sisa panen dicacah untuk melengkapi ransum ayam kampung.',
      },
    ],
    agroRole:
      'Berfungsi sebagai pabrik pupuk urea alami di antara baris tanaman singkong yang rakus hara.',
    vermiNote:
      'Brangkasan kacang menyeimbangkan rasio C/N ketika dicampur daun bambu kering di kompos.',
  },
  {
    id: 'db-teratai-azolla',
    name: 'Teratai, Azolla & Kangkung Air',
    scientificName: 'Nelumbo nucifera · Azolla microphylla',
    localNames: 'Lotus Kolam, Mata Lele / Azolla, Kangkung Air',
    category: 'Akuatik, Mulsa & Konservasi',
    elementIds: ['kolam'],
    specimenType: 'lotus-aquatic',
    accentHex: '#2FA6CC',
    layer: 'Tanaman Akuatik & Permukaan Kolam',
    zona: 'Zona 2',
    soilPh: '6,2 – 7,5 (air kolam)',
    temperature: '22 – 32 °C',
    spacing: 'Menutupi 30–50% permukaan kolam',
    waterNeed: 'Terendam penuh (air kolam lele)',
    sunlight: 'Penuh (5–7 jam)',
    harvestCycle: 'Azolla dipanen mingguan · Rimpang teratai 6 bulan',
    yieldEstimate: '1 – 2 kg biomassa azolla segar / minggu',
    nutrientRole: 'Penambat nitrogen air & penyerap amonia ikan',
    propagation: 'Starter koloni azolla & rimpang teratai',
    seasonSuitability: 'Semua Musim',
    companions: ['Ikan Lele', 'Nila', 'Eceng Gondok terkontrol'],
    avoidWith: ['Penutupan 100% kolam (oksigen air bisa turun)'],
    plantableVariants: [
      'Azolla Microphylla (pakan tinggi protein)',
      'Teratai Mini Merah Muda',
      'Selada Air / Pegagan Air',
    ],
    processedOptions: [
      {
        title: 'Pakan Segar Ayam & Ikan Lele',
        detail: 'Azolla mengandung ±25% protein nabati sehingga memangkas belanja pelet pabrikan.',
      },
      {
        title: 'Pupuk Cair & Bio-Aktivator Kolam',
        detail: 'Air kolam kaya nutrisi dialirkan rutin ke bedeng sayur sebagai pupuk organik cair.',
      },
      {
        title: 'Teh Daun Teratai & Edukasi Akuaponik',
        detail: 'Spot foto utama kolam teratai dalam program tur edukasi pelajar.',
      },
    ],
    agroRole:
      'Menjaga air kolam tidak terlalu panas di siang hari sambil menjernihkan limbah kotoran ikan.',
    vermiNote:
      'Azolla yang melimpah juga menjadi bahan hijau basah super cepat di rumah kompos.',
  },
  {
    id: 'db-komfrey',
    name: 'Komfrey Rusia & Aktivator Kompos',
    scientificName: 'Symphytum × uplandicum',
    localNames: 'Comfrey Bocking 14, Daun Kompos',
    category: 'Akuatik, Mulsa & Konservasi',
    elementIds: ['kompos', 'maggot'],
    specimenType: 'comfrey-compost',
    accentHex: '#9333EA',
    layer: 'Akumulator Dinamis Tepi Kompos',
    zona: 'Zona 2',
    soilPh: '6,0 – 7,5',
    temperature: '18 – 30 °C',
    spacing: '60 × 60 cm mengelilingi rumah kompos',
    waterNeed: 'Sedang – Lembap',
    sunlight: 'Parsial – Penuh',
    harvestCycle: 'Pangkas daun 4–5× per tahun',
    yieldEstimate: '3 – 5 kg daun biomassa / rumpun per tahun',
    nutrientRole: 'Akumulator kalium, kalsium & mineral dalam',
    propagation: 'Stek akar (root cutting)',
    seasonSuitability: 'Optimal Musim Hujan',
    companions: ['Rumah Kompos', 'Pohon Buah Muda', 'Lubang Pisang'],
    avoidWith: ['Bedeng sayur kecil (akarnya sangat dalam dan permanen)'],
    plantableVariants: [
      'Comfrey Bocking 14 (tidak menyebar lewat biji)',
      'Tithonia / Kipahit (bunga matahari Meksiko)',
      'Pakis & Tanaman Peneduh Bak Kompos',
    ],
    processedOptions: [
      {
        title: 'Aktivator Kompos & Teh Cair Komfrey',
        detail: 'Daun direndam air 14 hari menjadi pupuk cair tinggi kalium untuk fase pembuahan tomat & buah.',
      },
      {
        title: 'Pakan Cacing Vermikultur',
        detail: 'Daun layu cepat hancur dimakan cacing Lumbricus menjadi kascing berkualitas.',
      },
      {
        title: 'Tapal Mulsa Akar Pohon Buah',
        detail: 'Diletakkan langsung di piringan pohon buah saat tanam baru.',
      },
    ],
    agroRole:
      'Menarik mineral dari lapisan tanah dalam lewat akar panjang lalu mengembalikannya lewat daun.',
    vermiNote:
      'Dijuluki "sahabat rumah kompos" karena rasio C/N daunnya mempercepat pemanasan tumpukan kompos.',
  },
  {
    id: 'db-bibit-kakao',
    name: 'Bibit Kakao, Kopi & Semai Sayur',
    scientificName: 'Theobroma cacao · Solanum lycopersicum',
    localNames: 'Bibit Kakao Unggul, Semai Tomat, Semai Sayur',
    category: 'Akuatik, Mulsa & Konservasi',
    elementIds: ['bibit'],
    specimenType: 'cacao-seedling',
    accentHex: '#65A30D',
    layer: 'Zona Pembibitan & Suplai Musiman',
    zona: 'Zona 1',
    soilPh: '6,0 – 6,6 (media semai)',
    temperature: '22 – 29 °C (paranet 50%)',
    spacing: 'Tray semai & polibag 15 × 20 cm',
    waterNeed: 'Kabut halus harian',
    sunlight: 'Tersaring paranet / rumah kaca',
    harvestCycle: 'Siap pindah tanam 21–35 hari (sayur) · 4 bulan (pohon)',
    yieldEstimate: '150 – 300 bibit siap tanam / bulan',
    nutrientRole: 'Menjamin keberlanjutan stok benih & regenerasi kebun',
    propagation: 'Biji, sambung pucuk & stek',
    seasonSuitability: 'Semua Musim',
    companions: ['Rumah Kompos (suplai kascing ayak)', 'Tandon Air'],
    avoidWith: ['Sinar matahari terik langsung tanpa peneduh'],
    plantableVariants: [
      'Paket Semai Sayur Daun',
      'Bibit Kakao & Kopi Robusta Teduh',
      'Bibit Cabai & Terong Unggul',
    ],
    processedOptions: [
      {
        title: 'Suvenir Bibit Pengunjung Agrowisata',
        detail: 'Setiap peserta tur pulang membawa 1 bibit siap tanam dalam pot kascing.',
      },
      {
        title: 'Program Berbagi Adil Tetangga',
        detail: 'Kelebihan bibit di awal musim hujan dibagikan ke warga sekitar.',
      },
      {
        title: 'Stok Rotasi Bedeng Tanpa Putus',
        detail: 'Begitu satu petak sayur dipanen, bibit berumur 3 minggu langsung mengisi lahan.',
      },
    ],
    agroRole:
      'Mengurangi waktu tunggu di bedeng utama dan melindungi kecambah dari hujan deras atau ayam.',
    vermiNote:
      'Media campuran 1 kascing halus : 2 cocopeat bebas jamur patogen rebah semai.',
  },
  {
    id: 'db-vetiver-kana',
    name: 'Akar Wangi (Vetiver) & Bunga Kana Biofilter',
    scientificName: 'Chrysopogon zizanioides · Canna indica',
    localNames: 'Rumput Akar Wangi, Bunga Tasbih / Kana Air',
    category: 'Akuatik, Mulsa & Konservasi',
    elementIds: ['saring', 'tandon'],
    specimenType: 'vetiver-grass',
    accentHex: '#4D7C0F',
    layer: 'Sabuk Konservasi Tanah & Biofilter',
    zona: 'Zona 0 & 1',
    soilPh: '5,0 – 8,0 (sangat adaptif)',
    temperature: '20 – 36 °C',
    spacing: '15 × 15 cm rapat membentuk pagar akar',
    waterNeed: 'Basah (biofilter) hingga tahan kering (tandon)',
    sunlight: 'Penuh – Parsial',
    harvestCycle: 'Pangkas tajuk tiap 45–60 hari',
    yieldEstimate: '2,0 – 3,0 kg biomassa mulsa / meter baris per tahun',
    nutrientRole: 'Paku hijau pengunci lereng & penyaring fosfat greywater',
    propagation: 'Pemecahan anakan rumpun',
    seasonSuitability: 'Semua Musim',
    companions: ['Tandon Air', 'Parit Resapan', 'Lubang Pisang'],
    avoidWith: ['Naungan gelap pekat'],
    plantableVariants: [
      'Rumput Vetiver Pengunci Lereng',
      'Bunga Kana Merah/Kuning Biofilter',
      'Papirus Mini Kolam Saringan',
    ],
    processedOptions: [
      {
        title: 'Penjernih Alami Air Bekas Mandi',
        detail: 'Akar dalam bak kerikil-arang mengikat sisa sabun ramah lingkungan sebelum ke banana circle.',
      },
      {
        title: 'Mulsa Tahan Lapuk & Anyaman Aroma',
        detail: 'Daun pangkasan awet menutup bedeng tanpa cepat habis; akar wanginya harum alami.',
      },
      {
        title: 'Penahan Pondasi Tandon di Lahan Miring',
        detail: 'Akar vertikal 2–3 meter menembus ke bawah tanpa merambat liar ke samping.',
      },
    ],
    agroRole:
      'Melindungi kontur miring dari longsor kecil saat hujan deras sekaligus menyaring air limbah rumah.',
    vermiNote:
      'Potongan daun vetiver cocok menjadi lapisan dasar berpori pada bak kompos agar udara tetap mengalir.',
  },
  {
    id: 'db-bambu',
    name: 'Bambu Apus (Berumpun Rapat)',
    scientificName: 'Gigantochloa apus',
    localNames: 'Bambu Tali, Bambu Apus',
    category: 'Akuatik, Mulsa & Konservasi',
    elementIds: ['bambu'],
    specimenType: 'bamboo-clump',
    accentHex: '#65A30D',
    layer: 'Sabuk Pemecah Angin & Material Kebun',
    zona: 'Zona 4',
    soilPh: '5,5 – 7,0',
    temperature: '20 – 34 °C',
    spacing: 'Rumpun tunggal berjarak 4 m dari bedengan',
    waterNeed: 'Rendah (mandiri air hujan)',
    sunlight: 'Penuh',
    harvestCycle: 'Tebang pilih batang tua umur 3 tahun tiap tahun',
    yieldEstimate: '10 – 18 batang konstruksi / rumpun per tahun',
    nutrientRole: 'Penahan angin barat, pengikat tebing selatan & penghasil silika',
    propagation: 'Stek rimpang berumpun (simpodial, tidak menjalar liar)',
    seasonSuitability: 'Semua Musim',
    companions: ['Pohon Mulsa Gamal', 'Parit Resapan Selatan'],
    avoidWith: ['Tanaman sayur tepat di dekat perakaran bambu'],
    plantableVariants: [
      'Bambu Apus (tali & ajir)',
      'Bambu Kuning Hias Rumpun Kecil',
      'Bambu Petung (konstruksi berat)',
    ],
    processedOptions: [
      {
        title: 'Ajir Tomat, Para-para Markisa & Pagar Ayam',
        detail: 'Menggantikan beli kayu atau besi dari luar untuk seluruh struktur kebun.',
      },
      {
        title: 'Arang Bambu (Biochar) Pembenah Tanah',
        detail: 'Sisa potongan bambu dibakar minim oksigen menjadi biochar rumah mikroba tanah.',
      },
      {
        title: 'Mulsa Daun Kaya Silika',
        detail: 'Guguran daun bambu di bawah rumpun menggemburkan tanah liat keras.',
      },
    ],
    agroRole:
      'Memilih jenis bambu berumpun (simpodial) menjaga agar rimpang tidak menginvasi area kebun.',
    vermiNote:
      'Daun bambu mengandung jamur mikoriza alami yang sangat baik dijadikan inokulan kompos.',
  },
  {
    id: 'db-kelor-gamal',
    name: 'Kelor & Gamal (Pohon Mulsa Nitrogen)',
    scientificName: 'Moringa oleifera · Gliricidia sepium',
    localNames: 'Kelor Gizi, Daun Gamal, Lamtoro Mini',
    category: 'Akuatik, Mulsa & Konservasi',
    elementIds: ['pohon', 'pagar', 'ayam'],
    specimenType: 'mulch-tree',
    accentHex: '#2F7D4A',
    layer: 'Pohon Biomassa & Pagar Hidup',
    zona: 'Zona 2 & 4',
    soilPh: '5,8 – 7,5',
    temperature: '23 – 36 °C',
    spacing: '1,5 m (pagar hidup) · 3 m (pohon mulsa)',
    waterNeed: 'Rendah (sangat tahan kemarau)',
    sunlight: 'Penuh',
    harvestCycle: 'Pangkas tajuk 3–4× per tahun · Daun kelor tiap 3 minggu',
    yieldEstimate: '6 – 12 kg daun hijau segar / pohon per tahun',
    nutrientRole: 'Pabrik nitrogen "chop-and-drop" & suplemen pakan',
    propagation: 'Stek batang langsung (tancap di awal hujan)',
    seasonSuitability: 'Tahan Kemarau',
    companions: ['Markisa', 'Singkong', 'Kandang Ayam', 'Rumah Kompos'],
    avoidWith: ['Tempat tergenang air lama'],
    plantableVariants: [
      'Kelor Unggul Pekarangan',
      'Gamal Pemasok Mulsa Cepat',
      'Lamtoro Tarramba Tahan Kutu Loncat',
    ],
    processedOptions: [
      {
        title: 'Teh & Serbuk Daun Kelor Kering',
        detail: 'Daun kelor dikeringanginkan tanpa sinar langsung menjadi serbuk tinggi kalsium & protein.',
      },
      {
        title: 'Sayur Bening & Pakan Ayam Bervitamin',
        detail: 'Daun muda untuk sayur keluarga, pangkasan rutin dicacah langsung untuk ayam.',
      },
      {
        title: 'Pupuk Hijau "Chop-and-Drop"',
        detail: 'Dahan dipangkas lalu langsung ditebar di sela singkong sebagai mulsa kaya nitrogen.',
      },
    ],
    agroRole:
      'Mengunci nitrogen udara menjadi daun hijau cepat tumbuh yang menghidupi kompos, ternak, dan bedeng.',
    vermiNote:
      'Gamal menjadi komponen bahan hijau tercepat menaikkan suhu aktif pada bak kompos pertama.',
  },
];

export function getPlantsForElement(elementId: string): PlantDatabaseEntry[] {
  const matches = PLANT_DATABASE.filter((p) => p.elementIds.includes(elementId));
  return matches.length > 0 ? matches : PLANT_DATABASE.slice(0, 3);
}
