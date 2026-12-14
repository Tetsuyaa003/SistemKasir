/* receipt.js - Struk, cetak otomatis, riwayat transaksi */

function struk(r) {
    const L = (a, b) => `<div class="l"><span>${a}</span><span>${b}</span></div>`;
    return `<div class="c"><b>MENTARI MART</b><br>Jalan Pamulang Raya<br>Tangerang Selatan</div><hr>${L(r.w, r.k || "Kasir 01")}${L("No. " + String(r.id).padStart(4, "0"), "")}<hr>` +
        r.it.map(i => `<div>${i.n}</div>${i.x ? `<div><b>${i.x}</b></div>` : ""}${L(i.q + " x " + rp(i.h), rp(i.q * i.h))}`).join("") +
        `<hr>${L("Subtotal", rp(r.st ?? r.t))}${r.d ? L("Diskon member " + (r.mp ?? 5) + "%", "-" + rp(r.d)) : ""}${L("Total", rp(r.t))}${L(r.m || "Tunai", rp(r.b))}${L("Kembali", rp(r.b - r.t))}<hr><div class="c">Terima kasih<br>Selamat berbelanja kembali</div>`;
}

function cetakStrukOtomatis() {
    document.body.classList.add("cetak-struk");
    setTimeout(() => {
        window.print();
    }, 250);
}

window.addEventListener("afterprint", () => {
    document.body.classList.remove("cetak-struk");
});

function showHist() {
    const infoTrx = hist.length
        ? `Hari ini: ${hist.length} transaksi, total ${rp(hist.reduce((s, r) => s + r.t, 0))}. <button id="lh">Lihat struk terakhir</button>`
        : "Belum ada transaksi.";
    $("hist").innerHTML = infoTrx;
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
};
