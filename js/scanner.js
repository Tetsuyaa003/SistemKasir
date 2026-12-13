/* scanner.js - Scan barcode lewat kamera atau foto, dan jendela barcode uji */
let stream = null, tm = null, det = null, last = "", lt = 0;
const ss = m => {
    $("sst").textContent = m
};
function beep() {
    try {
        const a = new(window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator();
        o.frequency.value = 1000;
        o.connect(a.destination);
        o.start();
        setTimeout(() => {
            o.stop();
            a.close()
        }, 90)
    } catch (e) {}
}
function hit(v) {
    const t = Date.now();
    if (v === last && t-lt<1500)return;
    last = v;
    lt = t;
    const p = P.find(x => x.k === v || ean(x) === v);
    if (!p) {
        ss("Kode "+v+" belum terdaftar");
        return
    }
    if (p.s <= 0) {
        ss(p.n+" stok habis");
        return
    }
    beep();
    add(p.k);
    ss("Masuk keranjang: "+p.n)
}
function detector() {
    if (!("BarcodeDetector"in window))return null;
    return det || (det = new BarcodeDetector())
}
function stopScan() {
    clearInterval(tm);
    if (stream)stream.getTracks().forEach(t => t.stop());
    stream = null;
    $("vid").srcObject = null;
    $("sov").classList.remove("show");
    $("q").focus()
}
async function startScan() {
    $("sov").classList.add("show");
    const d = detector();
    ss(d?"Arahkan barcode ke kamera": "Browser ini belum mendukung scan langsung. Pakai Chrome, atau scan dari foto.");
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment"
            }
        });
        $("vid").srcObject = stream;
        await $("vid").play();
        if (d)tm = setInterval(async() => {
            try {
                const r = await d.detect($("vid"));
                if (r.length)hit(r[0].rawValue)
            } catch (e) {}
        }, 300)
    } catch (e) {
        ss("Kamera tidak bisa dibuka. Izinkan akses kamera, atau scan dari foto.")
    }
}
$("sf").onchange = async e => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f)return;
    const d = detector();
    if (!d) {
        ss("Browser ini belum mendukung scan barcode. Ketik kodenya di kolom cari.");
        return
    }
    try {
        const b = await createImageBitmap(f), r = await d.detect(b);
        r.length?hit(r[0].rawValue): ss("Barcode tidak terbaca. Coba foto lebih dekat dan jelas.")
    } catch (x) {
        ss("Foto tidak bisa dibaca")
    }
};
$("scan").onclick = startScan;
$("sx").onclick = stopScan;
$("bc").onclick = () => {
    $("bl").innerHTML = P.map(p => `<div>${bars(ean(p))}${p.n}<br>Kode ${p.k}</div>`).join("");
    $("bov").classList.add("show")
};
$("bx").onclick = () => $("bov").classList.remove("show");
