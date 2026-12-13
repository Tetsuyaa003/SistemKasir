/* admin.js - Laporan harian, untung rugi, stok (+ kertas struk), supplier, laporan masuk dari kasir */
const muat = (k, d) => {
    try {
        return JSON.parse(localStorage.getItem(k)) || d;
    } catch (e) {
        return d;
    }
};
const simpan = (k, v) => {
    try {
        localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
        note("Data tidak tersimpan");
    }
};
let INF = muat("kasir-info", {}), SUP = muat("kasir-sup", []), RUGI = muat("kasir-rugi", []), tab = "lap";
const hari = (t = Date.now()) => new Date(t).toLocaleDateString("en-CA");
let tgl = hari();

function info(k) {
    const p = P.find(x => x.k === k);
    return {
        m: Math.round(p.h * .8),
        min: 5,
        sup: "",
        exp: "",
        ...INF[k]
    };
}
const esc = s => String(s).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";");
const basi = k => {
    const e = info(k).exp;
    return e && e <= hari();
};
const tambah = add;
add = (k, n = 1) => {
    if (n > 0 && !SV[k] && basi(k)) {
        note("Barang kedaluwarsa, tidak boleh dijual");
        return;
    }
    tambah(k, n);
};

function peringatan() {
    const a = P.flatMap(p => {
        const i = info(p.k), arr = [];
        if (p.s <= i.min) arr.push(`${esc(p.n)}: stok ${p.s} (minimum ${i.min})`);
        if (i.exp && p.s > 0) {
            const d = Math.ceil((new Date(i.exp) - new Date(hari())) / 864e5);
            if (d <= 30) arr.push(`${esc(p.n)}: ${d <= 0 ? "sudah kedaluwarsa" : "kedaluwarsa " + d + " hari lagi"}`);
        }
        return arr;
    });
    const krt = typeof getKertas === "function" ? getKertas() : parseInt(localStorage.getItem("kasir-kertas") ?? "50");
    if (krt <= 5) a.unshift(`Kertas Struk: sisa ${krt} (segera isi ulang)`);
    return a;
}

const baris = (a, tag = "td") => "<tr>" + a.map(x => `<${tag}>${x}</${tag}>`).join("") + "</tr>";

function laporan() {
    const tr = hist.filter(r => r.ts && hari(r.ts) === tgl), g = {};
    let jual = 0, modal = 0, dis = 0;
    tr.forEach(r => {
        jual += r.t;
        dis += r.d;
        const fisik = i => String(i.k)[0] !== "L", dasar = r.it.filter(fisik).reduce((s, i) => s + i.h * i.q, 0);
        r.it.forEach(i => {
            modal += i.m * i.q;
            const pot = fisik(i) && dasar ? r.d * i.h * i.q / dasar : 0;
            const x = g[i.n] || (g[i.n] = { q: 0, j: 0, u: 0 });
            x.q += i.q;
            x.j += i.h * i.q;
            x.u += (i.h - i.m) * i.q - pot;
        });
    });
    const buang = RUGI.filter(r => r.d === tgl).reduce((s, r) => s + r.v, 0), net = jual - modal - buang;
    const lapKasir = muat("kasir-laporan-shift", []);
    const blmBaca = lapKasir.filter(x => !x.dibaca).length;

    return `<button class="btn" data-print="1">Cetak laporan</button> 
    <button class="btn alt2" data-t="lapkasir">Laporan dari Kasir ${blmBaca ? `(${blmBaca} baru)` : ""}</button>
    <label>Tanggal <input type="date" id="atgl" value="${tgl}"></label>
    <table>${[
        ["Jumlah transaksi", tr.length],
        ["Penjualan", rp(jual)],
        ["Diskon member", rp(dis)],
        ["Modal barang terjual", rp(modal)],
        ["Kerugian barang kedaluwarsa", rp(buang)],
        [net < 0 ? "Rugi bersih" : "Untung bersih", `<b class="${net < 0 ? "low" : "ok"}">${rp(Math.abs(net))}</b>`]
    ].map(a => baris(a)).join("")}</table>
    <table>${baris(["Barang", "Terjual", "Penjualan", "Untung/rugi (setelah diskon)"], "th")}${Object.entries(g).map(([n, x]) => baris([esc(n), x.q, rp(x.j), rp(x.u)])).join("") || baris(["Belum ada penjualan"])}</table>`;
}

function laporanDariKasir() {
    const daftar = muat("kasir-laporan-shift", []);
    if (daftar.some(x => !x.dibaca)) {
        daftar.forEach(x => x.dibaca = true);
        simpan("kasir-laporan-shift", daftar);
    }
    return `<button class="btn alt2" data-t="lap">Kembali ke Laporan Penjualan</button> 
    ${daftar.length ? `<button class="btn" data-hapus-lapkasir="1">Hapus Semua Laporan Kasir</button>` : ""}
    <h3>Laporan Shift Masuk dari Kasir</h3>
    <table>
        ${baris(["Waktu Kirim", "Kasir", "Trx", "Total Penjualan", "Tunai / Non-Tunai", "Sisa Kertas", "Catatan"], "th")}
        ${daftar.map(x => baris([
            esc(x.waktu),
            esc(x.kasir),
            x.jumlahTrx,
            rp(x.totalPenjualan),
            `${rp(x.tunai)} / ${rp(x.nonTunai)}`,
            x.sisaKertas,
            esc(x.catatan)
        ])).join("") || '<tr><td colspan="7">Belum ada laporan masuk dari kasir.</td></tr>'}
    </table>`;
}

function stok() {
    const w = peringatan(), f = (k, n, v, t = "number") => `<input data-k="${k}" data-f="${n}" type="${t}" min="0" value="${esc(v)}" aria-label="${n}">`;
    const krt = typeof getKertas === "function" ? getKertas() : parseInt(localStorage.getItem("kasir-kertas") ?? "50");
    return `${w.length ? `<div class="alert"><b>Perlu perhatian</b><br>${w.join("<br>")}</div>` : ""}
    <div style="margin:10px 0;padding:10px;border:1px solid #ddd;border-radius:6px;">
        <b>Stok Kertas Struk Kasir:</b> 
        <input id="inp-kertas" type="number" min="0" value="${krt}" style="width:90px;"> 
        <small>(Otomatis berkurang 1 setiap cetak struk transaksi)</small>
    </div>
    <table>${baris(["Barang", "Stok", "Minimum", "Harga modal", "Supplier", "Kedaluwarsa", ""], "th")}${P.map(p => {
        const i = info(p.k);
        return baris([
            esc(p.n),
            f(p.k, "s", p.s),
            f(p.k, "min", i.min),
            f(p.k, "m", i.m),
            `<select data-k="${p.k}" data-f="sup"><option value="">-</option>${SUP.map(s => `<option ${s.n === i.sup ? "selected" : ""}>${esc(s.n)}</option>`).join("")}</select>`,
            f(p.k, "exp", i.exp, "date"),
            basi(p.k) && p.s > 0 ? `<button data-buang="${p.k}">Buang</button>` : ""
        ]);
    }).join("")}</table>`;
}

function supplier() {
    return `<input id="sn" placeholder="Nama supplier" maxlength="40"><input id="stl" placeholder="Telepon" maxlength="16"><button class="btn" data-add="1">Tambah supplier</button><table>${baris(["Supplier", "Telepon"], "th")}${SUP.map(s => baris([esc(s.n), esc(s.t)])).join("")}</table>`;
}

function tanda() {
    const blmBaca = muat("kasir-laporan-shift", []).filter(x => !x.dibaca).length;
    const totalWarn = peringatan().length + blmBaca;
    $("warn").textContent = totalWarn || "";
}

function gambar() {
    const mapTab = { lap: laporan, lapkasir: laporanDariKasir, stk: stok, sup: supplier, dat: data };
    $("abody").innerHTML = (mapTab[tab] || laporan)();
    tanda();
}

$("adm").onclick = () => {
    if (document.body.dataset.role !== "admin") return;
    gambar();
    $("aov").classList.add("show");
};

$("ax").onclick = () => {
    $("aov").classList.remove("show");
    renderGrid();
};

$("atab").onclick = e => {
    if (e.target.dataset.t) {
        tab = e.target.dataset.t;
        gambar();
    }
};

$("abody").onchange = e => {
    const t = e.target, { k, f } = t.dataset;
    if (t.id === "atgl") {
        tgl = t.value;
        gambar();
        return;
    }
    if (t.id === "inp-kertas") {
        const val = Math.max(0, parseInt(t.value) || 0);
        if (typeof setKertas === "function") setKertas(val);
        else localStorage.setItem("kasir-kertas", val);
        if (typeof showHist === "function") showHist();
        gambar();
        return;
    }
    if (!k) return;
    if (f === "s") {
        P.find(x => x.k === k).s = Math.max(0, parseInt(t.value) || 0);
        saveStok();
    } else {
        INF[k] = {
            ...INF[k],
            [f]: f === "sup" || f === "exp" ? t.value : Math.max(0, +t.value || 0)
        };
        simpan("kasir-info", INF);
    }
    gambar();
};

$("abody").onclick = e => {
    const d = e.target.dataset;
    if (d.t) {
        tab = d.t;
        gambar();
        return;
    }
    if (d.hapusLapkasir) {
        if (confirm("Hapus semua riwayat laporan dari kasir?")) {
            localStorage.removeItem("kasir-laporan-shift");
            gambar();
        }
        return;
    }
    if (d.print) {
        cetak();
        return;
    }
    if (d.add) {
        const n = $("sn").value.trim();
        if (!n) return;
        SUP.push({ n, t: $("stl").value.trim() });
        simpan("kasir-sup", SUP);
        gambar();
    }
    if (d.buang) {
        const p = P.find(x => x.k === d.buang);
        RUGI.push({ d: hari(), v: p.s * info(p.k).m });
        p.s = 0;
        saveStok();
        simpan("kasir-rugi", RUGI);
        gambar();
    }
};

$("go").addEventListener("click", tanda);
tanda();
renderGrid();

function cetak() {
    const tr = hist.filter(r => r.ts && hari(r.ts) === tgl), g = {};
    let modal = 0, dis = 0, jual = 0;
    tr.forEach(r => {
        dis += r.d;
        jual += r.t;
        r.it.forEach(i => {
            modal += i.m * i.q;
            const x = g[i.n + i.h] || (g[i.n + i.h] = {
                k: i.v || String(i.k)[0] === "L" ? "TOPUP" : i.k,
                n: i.n,
                q: 0,
                h: i.h
            });
            x.q += i.q;
        });
    });
    const rows = Object.values(g), buang = RUGI.filter(r => r.d === tgl).reduce((s, r) => s + r.v, 0), net = jual - modal - buang;
    const admin = (ks.n || "").trim() || "Admin", tglP = new Date(tgl + "T00:00").toLocaleDateString("id-ID", {
        dateStyle: "long"
    });
    $("cetak").innerHTML = `<h1>MENTARI MART</h1><p>Jalan Pamulang Raya, Tangerang Selatan</p><h2>LAPORAN PENJUALAN HARIAN</h2><p>Tanggal: ${tglP} | Jumlah transaksi: ${tr.length}</p>
    <h3>Rincian penjualan</h3><table class="rinci"><thead>${baris(["No", "Kode", "Nama barang", "Jumlah", "Harga", "Total"], "th")}</thead><tbody>${rows.map((x, i) => baris([i + 1, x.k, esc(x.n), x.q, rp(x.h), rp(x.q * x.h)])).join("") || '<tr><td colspan="6">Belum ada penjualan</td></tr>'}</tbody></table>
    <div class="blok"><h3>Ringkasan</h3><table class="rek">${[
        ["Penjualan kotor", rp(jual + dis)],
        ["Diskon member", rp(dis)],
        ["Penjualan bersih", rp(jual)],
        ["Modal barang terjual", rp(modal)],
        ["Kerugian kedaluwarsa", rp(buang)],
        [net < 0 ? "Rugi bersih" : "Untung bersih", rp(Math.abs(net))]
    ].map(a => baris(a)).join("")}</table></div>
    <div class="blok"><div class="ttd"><div>Dibuat oleh,<span>${esc(admin)}</span>Admin</div><div>Tangerang Selatan, ${tglP}<br>Mengetahui,<span>Ilham Aditya</span>Kepala Toko</div></div>
    <p><small>Dokumen simulasi, bukan laporan keuangan resmi. Dicetak ${now()}.</small></p></div>`;
    document.body.classList.add("cetak");
    window.print();
}
window.addEventListener("afterprint", () => document.body.classList.remove("cetak"));

function data() {
    const n = P.filter(p => INF[p.k]?.m === undefined).length;
    return `<h3>Harga modal</h3><p>${n} dari ${P.length} barang masih memakai harga contoh (80% harga jual). Unduh daftarnya, isi kolom harga_modal di Excel, simpan sebagai CSV, lalu unggah.</p><button class="btn alt2" data-x="csv">Unduh daftar modal</button> <label class="btn alt2">Unggah CSV modal<input type="file" id="fcsv" accept=".csv" hidden></label><h3>Cadangan data</h3><p>Berisi transaksi, stok, supplier, barang, diskon, dan profil.</p><button class="btn alt2" data-x="ekspor">Ekspor cadangan</button> <label class="btn alt2">Impor cadangan<input type="file" id="fjson" accept=".json" hidden></label><div id="dst" role="status"></div>`;
}

function unduh(nama, isi) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([isi]));
    a.download = nama;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

$("abody").addEventListener("click", e => {
    const x = e.target.dataset.x;
    if (x === "csv") unduh("harga-modal.csv", "kode;nama;harga_jual;harga_modal\n" + P.map(p => [p.k, p.n.replace(/;/g, " "), p.h, INF[p.k]?.m ?? ""].join(";")).join("\n"));
    if (x === "ekspor") unduh("cadangan-mentari-mart-" + hari() + ".json", JSON.stringify({
        app: "mentari-mart",
        data: Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith("kasir-")).map(k => [k, localStorage.getItem(k)]))
    }));
});

$("abody").addEventListener("change", async e => {
    const t = e.target, f = t.files && t.files[0];
    if (!f) return;
    const teks = await f.text();
    if (t.id === "fcsv") {
        const baris = teks.trim().split(/\r?\n/), d = baris[0].includes(";") ? ";" : ",";
        let n = 0;
        baris.slice(1).forEach(b => {
            const c = b.split(d).map(s => s.replace(/"/g, "").trim()), m = c[c.length - 1].replace(/^Rp|[.\s]/g, "");
            if (P.some(p => p.k === c[0]) && /^\d+$/.test(m)) {
                INF[c[0]] = { ...INF[c[0]], m: +m };
                n++;
            }
        });
        simpan("kasir-info", INF);
        gambar();
        $("dst").textContent = n + " harga modal diperbarui.";
    }
    if (t.id === "fjson") {
        try {
            const j = JSON.parse(teks), isi = Object.entries(j.data).filter(([k, v]) => k.startsWith("kasir-") && typeof v === "string");
            if (j.app !== "mentari-mart" || !isi.length) throw 0;
            if (!confirm("Data di browser ini akan diganti dengan isi cadangan. Lanjutkan?")) return;
            Object.keys(localStorage).filter(k => k.startsWith("kasir-")).forEach(k => localStorage.removeItem(k));
            isi.forEach(([k, v]) => localStorage.setItem(k, v));
            location.reload();
        } catch (x) {
            $("dst").textContent = "File cadangan tidak valid.";
        }
    }
});

const kunciKs = () => document.body.dataset.role === "admin" ? "kasir-ks-admin" : "kasir-ks";
saveKs = () => simpan(kunciKs(), ks);
function muatKs() {
    ks = {
        n: "",
        f: "",
        ...muat(kunciKs(), {})
    };
    $("kn").value = ks.n;
    $("kn").placeholder = document.body.dataset.role === "admin" ? "Ketik nama admin" : "Ketik nama kasir";
    renderKs();
}
const sesiLama = sesi;
sesi = v => {
    sesiLama(v);
    muatKs();
};
muatKs();
