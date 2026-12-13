/* header-ui.js - Header: ringkasan transaksi hari ini, jam dan tanggal, sapaan sesuai waktu */
(function() {
    const sh = showHist;
    function upd() {
        const d = new Date().toLocaleDateString("id-ID", {
            dateStyle: "medium"
        }), t = hist.filter(r => String(r.w).startsWith(d));
        $("st1").textContent = t.length;
        $("st2").textContent = rp(t.reduce((s, r) => s+r.t, 0))
    }
    showHist = function() {
        sh();
        upd()
    };
    function tick() {
        const d = new Date(), h = d.getHours();
        $("tmt").textContent = d.toLocaleTimeString("id-ID", {
            hour: "2-digit", minute: "2-digit"
        });
        $("tmd").textContent = d.toLocaleDateString("id-ID", {
            weekday: "long", day: "numeric", month: "short"
        });
        $("ksm").textContent = (h<11?"Selamat pagi": h<15?"Selamat siang": h<18?"Selamat sore": "Selamat malam")+" \u00b7 sedang bertugas"
    }
    tick();
    setInterval(tick, 1000);
    upd();
})();
