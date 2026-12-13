/* receipt.js - Struk, cetak otomatis & cek kertas, riwayat transaksi, laporan kasir */
const getKertas = () => {
    const v = localStorage.getItem("kasir-kertas");
    return v === null ? 50 : Math.max(0, parseInt(v) || 0);
};
const setKertas = n => {
    localStorage.setItem("kasir-kertas", Math.max(0, parseInt(n) || 0));
};

function struk(r) {
    const L = (a, b) => `<div class="l"><span>${a}</span><span>${b}</span></div>`;
    return `<div class="c"><b>MENTARI MART</b><br>Jalan Pamulang Raya<br>Tangerang Selatan</div><hr>${L(r.w, r.k || "Kasir 01")}${L("No. " + String(r.id).padStart(4, "0"), "")}<hr>` +
        r.it.map(i => `<div>${i.n}</div>${i.x ? `<div><b>${i.x}</b></div>` : ""}${L(i.q + " x " + rp(i.h), rp(i.q * i.h))}`).join("") +
        `<hr>${L("Subtotal", rp(r.st ?? r.t))}${r.d ? L("Diskon member " + (r.mp ?? 5) + "%", "-" + rp(r.d)) : ""}${L("Total", rp(r.t))}${L(r.m || "Tunai", rp(r.b))}${L("Kembali", rp(r.b - r.t))}<hr><div class="c">Terima kasih<br>Selamat berbelanja kembali</div>`;
}

function cetakStrukOtomatis() {
    const sisa = getKertas();
    if (sisa <= 0) {
        if (typeof note === "function") note("Stok kertas struk habis! Struk tidak dicetak otomatis.");
        else alert("Stok kertas struk habis! Struk tidak dicetak otomatis.");
        return;
    }
    setKertas(sisa - 1);
    document.body.classList.add("cetak-struk");
    setTimeout(() => {
        window.print();
    }, 250);
}

window.addEventListener("afterprint", () => {
    document.body.classList.remove("cetak-struk");
});

function showHist() {
    const isKasir = document.body.dataset.role !== "admin";
    const infoTrx = hist.length
        ? `Hari ini: ${hist.length} transaksi, total ${rp(hist.reduce((s, r) => s + r.t, 0))}. <button id="lh">Lihat struk terakhir</button>`
        : "Belum ada transaksi.";
    const infoKertas = ` | Sisa kertas struk: <b>${getKertas()}</b> roll/lembar`;
    const btnLapKasir = isKasir
        ? `<div class="lap-kasir-bar"><button type="button" id="btn-lap-kasir">Kirim Laporan ke Admin</button></div>`
        : "";
    $("hist").innerHTML = infoTrx + infoKertas + btnLapKasir;
}

$("go").onclick = () => {
    const it = Object.entries(cart).map(([k, q]) => {
        const p = prod(k);
        return {
            k,
            m: p.v ? p.m : info(k).m,
            x: p.pln ? "Token: " + Array.from({ length: 5 }, () => String(Math.random()).slice(2, 6)).join("-") : "",
            n: p.n + (dsk[k] ? " (diskon " + dsk[k] + "%)" : ""),
            h: harga(p),
            q
        };
    });
    const r = {
        id: trx++,
        w: now(),
        ts: Date.now(),
        it,
        st: subt(),
        d: disc(),
        mp: memP,
        t: total(),
        b: paid(),
        m: metode,
        k: kname()
    };
    Object.entries(cart).forEach(([k, q]) => {
        const p = P.find(x => x.k === k);
        if (p) p.s -= q;
    });
    hist.push(r);
    saveHist();
    saveStok();
    $("struk").innerHTML = struk(r);
    $("ovl").classList.add("show");
    cetakStrukOtomatis();
    showHist();
};

$("done").onclick = () => {
    $("ovl").classList.remove("show");
    cart = {};
    $("paid").value = "";
    renderCart();
    renderGrid();
    $("q").focus();
};

$("hist").onclick = e => {
    if (e.target.id === "lh" && hist.length) {
        $("struk").innerHTML = struk(hist[hist.length - 1]);
        $("ovl").classList.add("show");
    }
    if (e.target.id === "btn-lap-kasir") {
        bukaModalLaporanKasir();
    }
};

function bukaModalLaporanKasir() {
    if (document.body.dataset.role === "admin") return;
    const tglHariIni = new Date().toLocaleDateString("en-CA");
    const trHariIni = hist.filter(r => r.ts && new Date(r.ts).toLocaleDateString("en-CA") === tglHariIni);
    const totalJual = trHariIni.reduce((s, r) => s + r.t, 0);
    const tunai = trHariIni.filter(r => (r.m || "Tunai") === "Tunai").reduce((s, r) => s + r.t, 0);
    const nonTunai = totalJual - tunai;

    let ovl = $("ovl-lap-kasir");
    if (!ovl) {
        ovl = document.createElement("div");
        ovl.id = "ovl-lap-kasir";
        ovl.className = "ovl-lap";
        document.body.appendChild(ovl);
    }
    ovl.innerHTML = `
        <div class="box-lap">
            <h3>Laporan Shift Kasir ke Admin</h3>
            <p class="sub-lap">Tanggal: ${tglHariIni} | Kasir: <b>${(typeof kname === "function" ? kname() : "Kasir 01")}</b></p>
            <div class="ringkas-lap">
                <div><span>Jumlah Transaksi</span><b>${trHariIni.length}</b></div>
                <div><span>Total Penjualan</span><b>${rp(totalJual)}</b></div>
                <div><span>Pembayaran Tunai</span><b>${rp(tunai)}</b></div>
                <div><span>Non-Tunai / QRIS</span><b>${rp(nonTunai)}</b></div>
                <div><span>Sisa Kertas Struk</span><b>${getKertas()}</b></div>
            </div>
            <label for="cat-lap-kasir">Catatan untuk Admin (kendala, selisih kas, permintaan kertas, dll):</label>
            <textarea id="cat-lap-kasir" rows="3" placeholder="Tulis catatan operasional shift..."></textarea>
            <div class="aksi-lap">
                <button type="button" id="batal-lap-kasir" class="btn-batal">Batal</button>
                <button type="button" id="kirim-lap-kasir" class="btn-kirim">Kirim ke Admin</button>
            </div>
        </div>
    `;
    ovl.classList.add("show");

    $("batal-lap-kasir").onclick = () => ovl.classList.remove("show");
    $("kirim-lap-kasir").onclick = () => {
        const daftar = JSON.parse(localStorage.getItem("kasir-laporan-shift") || "[]");
        daftar.unshift({
            id: Date.now(),
            waktu: now(),
            tanggal: tglHariIni,
            kasir: (typeof kname === "function" ? kname() : "Kasir 01"),
            jumlahTrx: trHariIni.length,
            totalPenjualan: totalJual,
            tunai,
            nonTunai,
            sisaKertas: getKertas(),
            catatan: $("cat-lap-kasir").value.trim() || "-",
            dibaca: false
        });
        localStorage.setItem("kasir-laporan-shift", JSON.stringify(daftar));
        ovl.classList.remove("show");
        if (typeof note === "function") note("Laporan kasir berhasil dikirim ke Admin.");
        else alert("Laporan kasir berhasil dikirim ke Admin.");
    };
}
