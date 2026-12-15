// ===== 1. Menu hamburger (semua halaman) =====
const hamburger = document.getElementById("hamburger");
const menu = document.getElementById("menu");

hamburger.addEventListener("click", function () {
    const terbuka = menu.classList.toggle("tampil");
    hamburger.setAttribute("aria-expanded", terbuka);
});

// ===== 2. Fungsi format Rupiah =====
function formatRupiah(angka) {
    return "Rp" + angka.toLocaleString("id-ID");
}

// Mencegah isian pengguna dibaca sebagai kode HTML
function aman(teks) {
    return teks
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// ===== 3. Hitung total (hanya di halaman pesan.html) =====
const form = document.getElementById("formPesan");

if (form) {
    const kue = document.getElementById("perhiasan");
    const jumlah = document.getElementById("jumlah");
    const tanggal = document.getElementById("tanggal");
    const total = document.getElementById("total");
    const rincian = document.getElementById("rincian");

    // Latihan 4.2: ongkir Rp10.000 jika subtotal di bawah batas.
    // Modul memakai Rp100.000; harga perhiasan di sini mulai Rp185.000,
    // jadi batasnya dinaikkan agar ongkir terlihat saat dicoba.
    const BATAS_GRATIS_ONGKIR = 500000;
    const ONGKIR = 10000;

    // Nomor WhatsApp toko: kode negara 62, tanpa 0 di depan dan tanpa tanda +
    const NOMOR_TOKO = "6281645446242";

    function hitungTotal() {
        const harga = parseInt(kue.value);
        const qty = parseInt(jumlah.value) || 0;
        const subtotal = harga * qty;
        const ongkir = subtotal < BATAS_GRATIS_ONGKIR ? ONGKIR : 0;
        const hasil = subtotal + ongkir;

        total.textContent = formatRupiah(hasil);
        rincian.textContent =
            "Subtotal " + formatRupiah(subtotal) +
            " + Ongkir " + (ongkir === 0 ? "gratis" : formatRupiah(ongkir));
        return { subtotal: subtotal, ongkir: ongkir, total: hasil };
    }

    kue.addEventListener("change", hitungTotal);
    jumlah.addEventListener("input", hitungTotal);
    hitungTotal();

    // Latihan 4.3: tanggal antar minimal besok
    function tanggalBesok() {
        const besok = new Date();
        besok.setHours(0, 0, 0, 0);
        besok.setDate(besok.getDate() + 1);
        return besok;
    }

    const besok = tanggalBesok();
    tanggal.min =
        besok.getFullYear() + "-" +
        String(besok.getMonth() + 1).padStart(2, "0") + "-" +
        String(besok.getDate()).padStart(2, "0");

    // ===== 4. Validasi & ringkasan pesanan =====
    form.addEventListener("submit", function (event) {
        event.preventDefault(); // cegah halaman reload

        const nama = document.getElementById("nama").value.trim();
        const wa = document.getElementById("wa").value.trim();
        const error = document.getElementById("pesanError");
        const ringkasan = document.getElementById("ringkasan");

        if (nama.length < 3) {
            error.textContent = "Nama minimal 3 huruf.";
            return;
        }
        if (!/^08[0-9]{8,11}$/.test(wa)) {
            error.textContent = "Nomor WhatsApp harus diawali 08 dan berisi 10-13 angka.";
            return;
        }
        if (!(parseInt(jumlah.value) >= 1)) {
            error.textContent = "Jumlah minimal 1.";
            return;
        }
        const pilihTanggal = new Date(tanggal.value + "T00:00:00");
        if (pilihTanggal < tanggalBesok()) {
            error.textContent = "Tanggal antar minimal besok.";
            return;
        }
        error.textContent = "";

        const namaKue = kue.options[kue.selectedIndex].text.split(" - ")[0];
        const hitung = hitungTotal();
        const alamat = document.getElementById("alamat").value.trim();
        const tglAntar = tanggal.value.split("-").reverse().join("-"); // 2026-12-16 -> 16-12-2026
        const bayar = document.querySelector('input[name="bayar"]:checked').value === "cod"
            ? "Bayar di tempat (COD)"
            : "Transfer bank";
        const kotakHadiah = document.getElementById("kotak").checked ? "Ya" : "Tidak";

        ringkasan.innerHTML =
            "<h3>Terima kasih, " + aman(nama) + "!</h3>" +
            "<p>Pesanan: " + jumlah.value + " x " + namaKue + "</p>" +
            "<p>Subtotal: " + formatRupiah(hitung.subtotal) + "</p>" +
            "<p>Ongkir: " + (hitung.ongkir === 0 ? "gratis" : formatRupiah(hitung.ongkir)) + "</p>" +
            "<p>Total bayar: <strong>" + formatRupiah(hitung.total) + "</strong></p>" +
            "<p>Tanggal antar: " + tglAntar + "</p>" +
            "<p>Klik tombol di bawah untuk mengirim pesanan ke WhatsApp toko.</p>";

        // Isi pesan WhatsApp (baris baru ditulis \n, lalu di-encode ke URL)
        const pesanWa = [
            "Halo Permata Intan Martapura, saya mau pesan:",
            "",
            "Nama: " + nama,
            "No. WhatsApp: " + wa,
            "Alamat: " + alamat,
            "Produk: " + namaKue + " x " + jumlah.value,
            "Subtotal: " + formatRupiah(hitung.subtotal),
            "Ongkir: " + (hitung.ongkir === 0 ? "gratis" : formatRupiah(hitung.ongkir)),
            "Total: " + formatRupiah(hitung.total),
            "Tanggal antar: " + tglAntar,
            "Pembayaran: " + bayar,
            "Kotak hadiah: " + kotakHadiah
        ].join("\n");

        const tautan = document.createElement("a");
        tautan.href = "https://wa.me/" + NOMOR_TOKO + "?text=" + encodeURIComponent(pesanWa);
        tautan.target = "_blank";
        tautan.rel = "noopener";
        tautan.className = "tombol tombol-wa";
        tautan.textContent = "Kirim ke WhatsApp";
        ringkasan.appendChild(tautan);
        ringkasan.style.display = "block";
    });
}

// ===== 5. Latihan 4.4: tombol "Ke Atas" =====
const keAtas = document.getElementById("keAtas");

window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        keAtas.classList.add("tampil");
    } else {
        keAtas.classList.remove("tampil");
    }
});

keAtas.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});
F