// Interaksi tampilan saja: tanpa fetch, storage, atau pengiriman data.
// Dimuat di <head> tanpa defer agar tujuan scroll dibaca sebelum halaman tampil.

// Klik menu dari halaman lain: mulai dari atas, lalu scroll halus ke bagiannya.
(() => {
  const nav = performance.getEntriesByType("navigation")[0];
  const kurangiAnimasi = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hash = location.hash;
  if (!hash || kurangiAnimasi || (nav && nav.type !== "navigate")) return;
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch {
    return; // browser melompat langsung ke bagiannya
  }
  addEventListener("load", () => {
    history.replaceState(null, "", hash);
    const tujuan = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!tujuan) return;
    tujuan.focus({ preventScroll: true });
    tujuan.scrollIntoView();
  });
})();

// Bagian dengan kelas "muncul" menampilkan animasinya sekali saat masuk layar.
document.documentElement.classList.add("js");
document.addEventListener("DOMContentLoaded", () => {
  const pengamat = new IntersectionObserver(
    (daftar) => {
      for (const d of daftar) {
        if (!d.isIntersecting) continue;
        d.target.classList.add("terlihat");
        pengamat.unobserve(d.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  document.querySelectorAll(".muncul").forEach((el) => pengamat.observe(el));
});

document.addEventListener("alpine:init", () => {
  Alpine.data("navbar", (diAtasFoto) => ({
    digulir: false,
    init() {
      this.periksa();
    },
    periksa() {
      this.digulir = scrollY > 24;
    },
    kelas() {
      if (!diAtasFoto) return { "!bg-latar/95": this.digulir };
      return {
        "!border-garis !bg-latar/95 !text-teks backdrop-blur-sm": this.digulir,
        "di-atas-foto": !this.digulir,
      };
    },
  }));

  Alpine.data("dropdown", () => ({
    buka: false,
    // Hover hanya untuk mouse. Di layar sentuh, dropdown dibuka lewat tombol panah.
    hover(e, nilai) {
      if (matchMedia("(hover: hover)").matches) this.buka = nilai;
    },
    tutup() {
      if (!this.buka) return;
      this.buka = false;
      this.$refs.tombol.focus();
    },
  }));

  Alpine.data("slideshow", (jumlah) => ({
    aktif: 0,
    lama: null,
    // Tidak berputar otomatis jika pengguna meminta animasi dikurangi.
    jalan: !matchMedia("(prefers-reduced-motion: reduce)").matches,
    timer: null,
    init() {
      this.jadwalkan();
    },
    destroy() {
      clearTimeout(this.timer);
    },
    jadwalkan() {
      clearTimeout(this.timer);
      if (this.jalan) this.timer = setTimeout(() => this.ke(this.aktif + 1), 6000);
    },
    ke(i) {
      const berikut = (i + jumlah) % jumlah;
      if (berikut !== this.aktif) {
        this.lama = this.aktif;
        this.aktif = berikut;
      }
      this.jadwalkan();
    },
    jeda() {
      this.jalan = !this.jalan;
      this.jadwalkan();
    },
  }));

  // Contoh saringan dan hapus/pulihkan. Hanya di layar, hilang saat dimuat ulang.
  Alpine.data("daftarBerita", (data) => ({
    data,
    tab: "semua",
    cari: "",
    dipilih: null,
    tampil(no) {
      const b = this.data.find((x) => x.no === no);
      const diTab = this.tab === "terhapus" ? b.terhapus : !b.terhapus && ["semua", b.status].includes(this.tab);
      return diTab && b.judul.toLowerCase().includes(this.cari.trim().toLowerCase());
    },
    get kosong() {
      return !this.data.some((b) => this.tampil(b.no));
    },
    tanyaHapus(no) {
      this.dipilih = this.data.find((x) => x.no === no);
      this.$refs.konfirmasi.showModal();
    },
    hapus() {
      this.dipilih.terhapus = true;
      this.$refs.konfirmasi.close();
    },
    pulihkan(no) {
      this.data.find((x) => x.no === no).terhapus = false;
    },
  }));

  Alpine.data("formBerita", () => ({
    judul: "",
    ringkasan: "",
    foto: null,
    get slug() {
      return this.judul.toLowerCase().normalize("NFD").replace(/[^a-z0-9\s-]/g, "").trim().replace(/[\s-]+/g, "-");
    },
    pilihFoto(e) {
      if (this.foto) URL.revokeObjectURL(this.foto);
      const berkas = e.target.files[0];
      this.foto = berkas ? URL.createObjectURL(berkas) : null;
    },
  }));
});
