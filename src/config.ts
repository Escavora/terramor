// Semua yang berhubungan dengan style ada di file ini.

export const config = {
  colors: {
    background: '#07030c',
    land: '#ff5fae',
    ocean: '#4a4566',
    core: '#0e0716', // isi bola, di belakang teks
    atmosphere: '#e0407f',
    accent: '#ff4f9a',
  },

  text: {
    // Tulisan per negara/bahasa ada di words.ts
    font: 'Georgia, "Times New Roman", "Noto Serif", serif',
    style: 'italic',
    weight: 600,
    landOpacity: 0.95,
    oceanOpacity: 0.55,
  },

  // Perkiraan jumlah kalimat di seluruh globe
  count: {
    desktop: 23000,
    mobile: 12000,
  },

  camera: {
    fov: 38,
    startLat: 2,
    startLon: 112,
    minAltitude: 0.07, // makin kecil, makin dekat zoom maksimalnya
    maxTilt: 0.85, // kemiringan kamera saat zoom dekat (radian)
    autoRotate: 4, // derajat per detik, 0 untuk mematikan
    idleBeforeRotate: 2.5, // detik tanpa interaksi sebelum muter lagi
  },

  intro: {
    duration: 7, // detik sampai semua kalimat muncul
  },

  bloom: {
    desktop: true,
    mobile: false,
    strength: 0.3,
    radius: 0.2,
    threshold: 0.3,
  },

  music: {
    enabled: true,
    volume: 0.55, // 0 sampai 1
    bpm: 80, // tempo lagu bawaan
    // Isi dengan '/nama-file.mp3' (taruh filenya di folder public/) untuk pakai lagu sendiri
    src: null as string | null,
  },

  copy: {
    musicOn: 'nyalain musik',
    musicOff: 'matiin musik',
    counter: 'times written',
    quote: ['Every country says it differently.', 'Opi tetep comel.'],
    place: '{phrase} di {place}',
    searchPlaceholder: 'cari negara…',
    searchEmpty: 'negara ga ketemu',
    hintDesktop: 'drag to rotate · scroll to zoom',
    hintMobile: 'swipe to rotate · pinch to zoom',
    loading: 'writing “opi comel”…',
    error: 'This browser could not start the 3D globe.',
  },
};
