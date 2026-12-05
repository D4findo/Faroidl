/* =====================================================================
 *  BERITA ACARA RESMI — format "Tim Faroidl Daerah" (model blok -> HTML)
 *  Pembangun model ada di klien; perender (baDocHtml_) identik dengan server.
 * ===================================================================== */
'use strict';
/* <BA-RENDER> */
/* Perender Berita Acara: model blok teks -> HTML sederhana (tabel & gaya inline, aman untuk konversi PDF Apps Script).
 * Fungsi ini identik di klien (pratinjau/cetak) dan server (PDF Drive). */
function baEsc_(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function baDocHtml_(doc) {
  var F = 'font-family:Calibri,Carlito,Arial,Helvetica,sans-serif;';
  var AR = 'font-family:Amiri,\'Traditional Arabic\',\'Times New Roman\',serif;';
  var bl = (doc && doc.blocks) || [], out = [], i = 0;
  var tx = function (s) { return baEsc_(s).replace(/\n/g, '<br>'); };
  while (i < bl.length) {
    var b = bl[i];
    if (b.t === 'kv') {
      var rows = '';
      while (i < bl.length && bl[i].t === 'kv') {
        rows += '<tr><td style="width:130px;padding:1px 0;vertical-align:top">' + tx(bl[i].k) + '</td><td style="width:12px;padding:1px 0;vertical-align:top">:</td><td style="padding:1px 0;' + (bl[i].b ? 'font-weight:bold;' : '') + '">' + tx(bl[i].v) + '</td></tr>';
        i++;
      }
      out.push('<table style="border-collapse:collapse;margin:0 0 10px 0">' + rows + '</table>');
      continue;
    }
    if (b.t === 'c') out.push('<div style="text-align:center;font-weight:bold;font-size:' + (b.sz || 11) + 'pt;margin:' + (b.mt || 0) + 'px 0 ' + (b.mb || 2) + 'px 0">' + tx(b.x) + '</div>');
    else if (b.t === 'p') out.push('<p style="margin:' + (b.mt || 0) + 'px 0 ' + (b.mb === undefined ? 8 : b.mb) + 'px 0;text-align:' + (b.j ? 'justify' : 'left') + ';' + (b.b ? 'font-weight:bold;' : '') + (b.f ? 'font-family:\'Times New Roman\',Times,serif;font-size:11.5pt;' : '') + '">' + tx(b.x) + '</p>');
    else if (b.t === 'h') out.push('<table style="border-collapse:collapse;margin:' + (b.mt === undefined ? 12 : b.mt) + 'px 0 3px 0"><tr><td style="width:38px;font-weight:bold;vertical-align:top;padding-left:22px">' + tx(b.n) + '</td><td style="font-weight:bold">' + tx(b.x) + '</td></tr></table>');
    else if (b.t === 'li') {
      var ml = 60 + (b.lv || 0) * 24;
      out.push('<table style="border-collapse:collapse;margin:0 0 0 ' + ml + 'px"><tr>' + (b.m === '' && !b.al ? '' : '<td style="width:20px;vertical-align:top;padding:0">' + baEsc_(b.m === undefined ? '-' : b.m) + '</td>') + '<td style="padding:0 0 1px 0;' + (b.b ? 'font-weight:bold;' : '') + '">' + tx(b.x) + '</td></tr></table>');
    }
    else if (b.t === 'ar') out.push('<div dir="rtl" style="' + AR + 'text-align:right;font-size:15pt;margin:4px 0 2px 0">' + tx(b.x) + '</div>');
    else if (b.t === 'pb') out.push('<div style="page-break-before:always;height:1px"></div>');
    else if (b.t === 'gap') out.push('<div style="height:' + (b.h || 8) + 'px"></div>');
    else if (b.t === 'tbl') {
      var t = '<table style="border-collapse:collapse;margin:2px 0 8px 36px;width:92%">';
      (b.rows || []).forEach(function (r) {
        t += '<tr>';
        r.forEach(function (c) {
          t += '<td' + (c.cs > 1 ? ' colspan="' + c.cs + '"' : '') + (c.rs > 1 ? ' rowspan="' + c.rs + '"' : '') +
            ' style="border:1px solid #000;padding:10px 6px;text-align:' + (c.a === 'r' ? 'right' : (c.a === 'l' ? 'left' : 'center')) + ';vertical-align:middle;' + (c.b ? 'font-weight:bold;' : '') + (c.ar ? AR + 'font-size:15pt;' : '') + '">' +
            tx(c.x) + (c.x2 ? '<div style="font-size:10pt;' + F + (c.ar ? 'font-weight:normal;' : '') + '">' + tx(c.x2) + '</div>' : '') + '</td>';
        });
        t += '</tr>';
      });
      out.push(t + '</table>');
    }
    else if (b.t === 'sign') {
      var nm = b.names || [], half = Math.floor(nm.length / 2), L = nm.slice(0, half), Rr = nm.slice(half);
      var dots = '………………………………';
      var ahliHtml = '';
      if (b.ahli && b.ahli.length) {
        var al = b.ahli, h2 = Math.ceil(al.length / 2), AL = al.slice(0, h2), AR = al.slice(h2), rA = '';
        for (var q = 0; q < AL.length; q++) rA += '<tr><td style="padding:6px 0;width:50%">' + tx(AL[q]) + ' ' + dots + '</td><td style="padding:6px 0">' + (AR[q] !== undefined ? tx(AR[q]) + ' ' + dots : '') + '</td></tr>';
        ahliHtml = '<div style="page-break-inside:avoid"><p style="margin:18px 0 0 0">' + tx(b.ahliJudul || 'Disetujui Ahli Waris') + ' :</p><table style="border-collapse:collapse;width:100%;margin-top:4px;table-layout:fixed">' + rA + '</table></div>';
      }
      var rowsN = '';
      for (var j = 0; j < Math.max(L.length, Rr.length); j++) {
        rowsN += '<tr><td style="padding:6px 0">' + (L[j] !== undefined ? tx(L[j]) + ' ' + dots : '') + '</td><td style="padding:6px 0">' + (Rr[j] !== undefined ? tx(Rr[j]) + ' ' + dots : '') + '</td></tr>';
      }
      out.push('<div style="page-break-inside:avoid"><table style="border-collapse:collapse;width:100%;margin-top:14px"><tr><td style="width:50%;vertical-align:bottom;padding-top:24px">' + tx(b.pihak) + '</td><td style="vertical-align:top">' + tx(b.tempat) + '<br>' + tx(b.jab) + '</td></tr></table>' +
        '<table style="border-collapse:collapse;width:100%;margin-top:14px;table-layout:fixed">' + rowsN + '</table></div>' + ahliHtml);
    }
    i++;
  }
  return '<html><head><meta charset="utf-8"><style>@page{size:A4;margin:18mm 16mm}body{' + F + 'font-size:11pt;color:#000;margin:24px 40px;line-height:1.25}td{font-size:11pt}</style></head><body>' + out.join('') + '</body></html>';
}
/* </BA-RENDER> */

const BA_AR = { suami: 'زوج', istri: 'زوجة', anak_lk: 'ابن', anak_pr: 'بنت', cucu_lk: 'ابن الابن', cucu_pr: 'بنت الابن', ayah: 'أب', ibu: 'أم', kakek: 'جد', nenek_ibu: 'جدة', nenek_ayah: 'جدة',
  sdr_lk_kandung: 'أخ شقيق', sdr_pr_kandung: 'أخت شقيقة', sdr_lk_seayah: 'أخ لأب', sdr_pr_seayah: 'أخت لأب', sdr_lk_seibu: 'أخ لأم', sdr_pr_seibu: 'أخت لأم',
  keponakan_kandung: 'ابن الأخ الشقيق', keponakan_seayah: 'ابن الأخ لأب', paman_kandung: 'عم شقيق', paman_seayah: 'عم لأب', sepupu_kandung: 'ابن العم الشقيق', sepupu_seayah: 'ابن العم لأب' };
const BULAN_PJG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const arDig = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const rpBA = n => 'Rp. ' + nf.format(Math.round((Number(n) || 0) * 100) / 100);
function tglPjg(iso, pad) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? (pad ? m[3] : String(Number(m[3]))) + ' ' + BULAN_PJG[Number(m[2]) - 1] + ' ' + m[1] : String(iso || ''); }
const baInisial = s => String(s || '').split(/\s+/).filter(Boolean).map(w => w[0]).join('').toUpperCase();
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const baTim = p => String((p && p.ba_tim) || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);

function baDefaults(k) {
  const p = S.D.pengaturan || {}, hari = new Date().toISOString().slice(0, 10);
  const kel = kelNama(k.ID_Kelompok);
  return { tanggal: hari, nomor: 'BA/' + (baInisial(kel) || 'KTP') + '/' + hari.slice(8, 10) + '/' + hari.slice(5, 7) + '/' + hari.slice(0, 4), tempat: p.ba_ttd_tempat || 'Ketapang', catatan: '', tim: String(p.ba_tim || ''), ahliTtd: true };
}

function buildBADoc(k, o) {
  const p = S.D.pengaturan || {}, id = k.ID_Kasus, R = rekapOf(id), res = calcOf(id), harta = hartaOf(id), ah = ahliOf(id);
  const kelObj = (S.D.kelompok || []).find(g => g.ID_Kelompok === k.ID_Kelompok) || {};
  const lembaga = (!p.nama_lembaga || p.nama_lembaga === 'Majelis Hikmah & Musyawarah Faraidh') ? 'TIM FAROIDL DAERAH KETAPANG' : p.nama_lembaga;
  const bin = k.Nama_Ayah ? ' ' + (k.Jenis_Kelamin_Pewaris === 'Perempuan' ? 'BINTI' : 'BIN') + ' ' + String(k.Nama_Ayah).toUpperCase() : '';
  const usia = usiaTahun(k.Tgl_Lahir, k.Tgl_Wafat);
  const sumber = (kelObj.Keterangan || '').replace(/^\s*desa\s+/i, '');
  const lbl = a => (HUB[a.Hubungan] ? HUB[a.Hubungan][0].replace(/\s*\((Zauj|Zaujah)\)/, '') : a.Hubungan) + (a.Status_Hidup === 'Wafat' ? ' - wafat lebih dahulu' : '');
  const B = [];
  B.push({ t: 'c', x: lembaga.toUpperCase(), sz: 12, mb: 3 }, { t: 'c', x: 'BERITA ACARA PEMBAGIAN HARTA WARIS', sz: 14, mb: 4 }, { t: 'c', x: 'Nomor : ' + o.nomor, sz: 10.5, mb: 22 });
  B.push({ t: 'p', x: 'Berikut Ini kami sampaikan Berita Acara pembagian harta waris :', mb: 3 });
  B.push({ t: 'kv', k: 'Nama', v: k.Nama_Pewaris + bin, b: 1 }, { t: 'kv', k: 'Wafat', v: tglPjg(k.Tgl_Wafat, true) });
    if (usia !== '') B.push({ t: 'kv', k: 'Usia', v: usia + ' Tahun' });
  B.push({ t: 'kv', k: 'Kelompok', v: k.Desa || kelNama(k.ID_Kelompok) }, { t: 'kv', k: 'Desa', v: k.Daerah || sumber || '-' });
  let no = 0; const H = x => ({ t: 'h', n: ROMAWI[no++] + '.', x: x });
  /* I. Ahli waris */
  B.push(H('AHLI WARIS'));
  if (ah.length) ah.forEach(a => B.push({ t: 'li', x: a.Nama + ' ( ' + lbl(a) + ' )' })); else B.push({ t: 'li', x: 'Belum ada ahli waris tercatat' });
  /* II. Catatan harta */
  const gono = harta.filter(h => h.Kategori === 'Gono-gini'), bawa = harta.filter(h => h.Kategori !== 'Gono-gini');
  B.push(H('CATATAN HARTA'));
  const itemH = h => { B.push({ t: 'li', x: h.Nama_Harta + (Number(h.Nilai) > 0 ? ' : ' + rpBA(h.Nilai) : '') }); if (h.Keterangan) B.push({ t: 'li', m: '', al: 1, x: h.Keterangan }); };
  B.push({ t: 'li', m: '•', x: 'Harta Gono-gini :', b: 1, lv: -1 });
  if (gono.length) gono.forEach(itemH); else B.push({ t: 'li', x: 'Tidak ada' });
  B.push({ t: 'li', m: '', x: 'Total Harta Gono-gini ( Harta Bersama ) =  ' + rpBA(R.gonogini), b: 1 });
  B.push({ t: 'li', m: '•', x: 'Harta Bawaan / Pribadi', b: 1, lv: -1 });
  if (bawa.length) bawa.forEach(itemH); else B.push({ t: 'li', x: 'Tidak ada' });
  /* III. Pembagian gono-gini */
  const sp = ah.filter(a => (a.Hubungan === 'suami' || a.Hubungan === 'istri') && a.Status_Hidup !== 'Wafat');
  const porsi = k.Status_Pasangan === 'Ada' ? Number(k.Porsi_Gonogini_Pasangan) || 0 : 0;
  const fr = x => x === 50 ? '½' : (Math.round(x * 100) / 100) + '%';
  const spLabel = k.Jenis_Kelamin_Pewaris === 'Perempuan' ? 'Suami' : 'Istri', pwLabel = almLabel(k) + ' ' + k.Nama_Pewaris;
  if (R.gonogini > 0) {
    B.push(H('PEMBAGIAN HARTA GONO-GINI'));
    B.push({ t: 'li', m: '', x: 'Total Harta Gono-gini : ' + rpBA(R.gonogini), b: 1, lv: -1 });
    if (porsi > 0) {
      B.push({ t: 'li', x: 'Bagian Gono-gini ' + spLabel + (sp.length ? ' ( ' + sp.map(a => a.Nama).join(', ') + ' )' : '') });
      B.push({ t: 'li', m: '', al: 1, x: fr(porsi) + ' x ' + rpBA(R.gonogini) + ' = ' + rpBA(R.bagianPasangan) });
      B.push({ t: 'li', x: 'Bagian Gono-gini ' + (spLabel === 'Istri' ? 'Suami' : 'Istri') + ' ( ' + pwLabel + ' )' });
      B.push({ t: 'li', m: '', al: 1, x: fr(100 - porsi) + ' x ' + rpBA(R.gonogini) + ' = ' + rpBA(R.gonogini - R.bagianPasangan) });
    } else B.push({ t: 'li', x: 'Tidak ada pasangan yang hidup; seluruh harta gono-gini menjadi harta peninggalan ( ' + pwLabel + ' )' });
  }
  B.push({ t: 'p', f: 1, b: 1, mt: 12, x: 'Harta yang diwaris : ' + rpBA(R.gonogini - R.bagianPasangan) + ' + ' + rpBA(R.bawaan) + ' = ' + rpBA(R.peninggalan) });
  /* IV. Hutang / hibah / tanggungan */
  B.push(H('HUTANG/HIBAH/ TANGGUNGAN MAYIT'));
  const cat = t => { if (t) B.push({ t: 'li', m: '', al: 1, x: t }); };
  if (Number(k.Biaya_Jenazah) > 0) { B.push({ t: 'li', x: 'Biaya Pengurusan Jenazah : ' + rpBA(k.Biaya_Jenazah) }); cat(k.Catatan_Biaya); }
  else if (k.Catatan_Biaya) { B.push({ t: 'li', x: 'Biaya Pengurusan Jenazah' }); cat(k.Catatan_Biaya); }
  if (Number(k.Utang) > 0) { B.push({ t: 'li', x: 'Hutang : ' + rpBA(k.Utang) }); cat(k.Catatan_Utang); }
  else { B.push({ t: 'li', x: 'Hutang Tidak Ada' }); cat(k.Catatan_Utang); }
  if (Number(k.Wasiat) > 0) { B.push({ t: 'li', x: 'Wasiat : ' + rpBA(k.Wasiat) + (R.wasiatEfektif < Number(k.Wasiat) ? ' (berlaku maksimal ⅓ = ' + rpBA(R.wasiatEfektif) + ')' : '') }); cat(k.Catatan_Wasiat); }
  else if (k.Catatan_Wasiat) { B.push({ t: 'li', x: 'Wasiat' }); cat(k.Catatan_Wasiat); }
  if (Number(k.Hibah) > 0) { B.push({ t: 'li', x: 'Hibah : ' + rpBA(k.Hibah) }); cat(k.Catatan_Hibah); }
  else if (k.Catatan_Hibah) B.push({ t: 'li', x: 'Hibah ' + k.Catatan_Hibah });
  /* V. Pembagian harta waris */
  B.push({ t: 'pb' });
  B.push(H('PEMBAGIAN HARTA WARIS'));
  B.push({ t: 'li', x: 'Harta Yang di waris : ' + rpBA(R.bersih), b: 1 });
  const arCell = (r, big) => ({ x: BA_AR[r.hubungan] || '', x2: '( ' + r.nama + ' )', ar: 1 });
  if (res.ok && !res.kosong) {
    let rows = [], extra = [];
    if (res.akd) {
      res.rows.filter(r => r.persen > 0).forEach(r => rows.push([{ x: rpBA(r.nominal) }, { x: arDig(r.siham) }, { x: arDig(r.bagianLabel) }, arCell(r)]));
      B.push({ t: 'ar', x: 'أصل المسألة : ' + arDig(res.tashih) });
    } else {
      const J = jadwalData(res), g = J.groups.filter(x => !x.mahjub);
      let ashRun = 0;
      g.forEach((x, gi) => {
        x.rows.forEach((r, ri) => {
          const tr = [{ x: rpBA(r.nominal) }, { x: arDig(r.siham) }];
          if (x.ashOnly) {
            if (!ashRun) {
              let span = 0, j = gi; while (j < g.length && g[j].ashOnly) { span += g[j].rows.length; j++; }
              ashRun = j - gi;
              tr.push({ x: arDig(J.sisa), rs: span, b: 1 }, { x: 'ع', rs: span, ar: 1 });
            }
            if (ri === x.rows.length - 1) ashRun--;
          } else if (ri === 0) {
            tr.push({ x: x.fard !== null ? arDig(res.radd ? x.raddSaham : x.fard) : '', rs: x.rows.length, b: 1 }, { x: arDig(String(x.bagian).replace(/\s*\(.*\)$/, '')), rs: x.rows.length, b: 1 });
          }
          tr.push(arCell(r));
          rows.push(tr);
        });
      });
      if (res.baitulMal.n) rows.push([{ x: rpBA(Math.round(F.val(res.baitulMal) * R.bersih * 100) / 100) }, { x: '—' }, { x: '—' }, { x: arDig(F.str(res.baitulMal)) }, { x: 'بيت المال', x2: '( Baitul Mal )', ar: 1 }]);
      let ttl = 'أصل المسألة : ' + arDig(J.AM);
      if (res.aul) ttl += '  ( عالت إلى ' + arDig(res.asalAkhir) + ' )'; else if (res.radd) ttl += '  ( الرد : ' + arDig(J.amR) + ' )';
      B.push({ t: 'ar', x: ttl });
      if (res.tashih !== J.base) extra.push('Tashih : asal masalah ' + J.base + ' disesuaikan menjadi ' + res.tashih + ' agar pembagian tidak berpecahan.');
      if (res.aul) extra.push("Terjadi 'aul : asal masalah " + J.AM + ' dinaikkan menjadi ' + res.asalAkhir + '.');
      if (res.radd) extra.push('Terjadi radd : sisa dikembalikan secara proporsional.');
      if (res.baitulMal.n && !res.radd) extra.push('Sisa ' + F.str(res.baitulMal) + ' diserahkan ke Baitul Mal.');
      const mh = res.rows.filter(r => r.status === 'mahjub');
      if (mh.length) extra.push('Terhalang (mahjub) : ' + mh.map(r => r.nama + ' ( ' + r.hubunganLabel.replace(/\s*\((Zauj|Zaujah)\)/, '') + ' )').join('; ') + '.');
      var ashRows = J.groups.filter(x => x.ashOnly && !x.mahjub).reduce((a, x) => a.concat(x.rows), []);
    }
    B.push({ t: 'tbl', rows: rows });
    /* ringkasan per pasangan & ashabah */
    sp.forEach(a => {
      const row = res.rows.find(r => r.ahliId === a.ID);
      if (!row || !row.nominal) return;
      const gn = porsi > 0 ? R.bagianPasangan / sp.length : 0;
      B.push({ t: 'li', m: '•', lv: -1, x: a.Nama + ' Mendapat Bagian Waris ' + rpBA(row.nominal) + (gn > 0 ? ' dan Bagian ' + fr(porsi) + ' Gono-gini : ' + rpBA(gn) + '\n= ' + rpBA(row.nominal + gn) : '') });
    });
    if (typeof ashRows !== 'undefined' && ashRows.length > 1) {
      const lk = ashRows.filter(r => HUB[r.hubungan] && HUB[r.hubungan][1] === 'Laki-laki').length, pr = ashRows.length - lk, anak = ashRows.every(r => r.hubungan === 'anak_lk' || r.hubungan === 'anak_pr');
      B.push({ t: 'li', m: '•', lv: -1, x: 'Ashobah dibagi ' + ashRows.length + (anak ? ' Anak' : ' Ahli Waris') + (lk && pr ? ' ( ' + pr + ' Perempuan, ' + lk + ' Laki-laki ) dengan Ketentuan 2:1' : ' dengan bagian sama rata') });
    }
    extra.forEach(t => B.push({ t: 'li', m: '•', lv: -1, x: t }));
  } else B.push({ t: 'li', x: 'Belum ada hasil perhitungan.' });
  String(o.catatan || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).forEach(t => B.push({ t: 'li', m: '•', lv: -1, x: t }));
  /* penutup */
  const anakAda = ah.some(a => a.Hubungan === 'anak_lk' || a.Hubungan === 'anak_pr');
  const penutup = String(p.ba_penutup || '').trim() ? String(p.ba_penutup).split(/\r?\n/).map(s => s.trim()).filter(Boolean)
    : ['Untuk bagian ' + (anakAda ? 'anak anak' : 'ahli waris') + ' dimusyawarahkan secara kekeluargaan dengan tetap menjaga kerukunan sesama saudara, untung menguntungkan, tidak ada yang diberatkan.',
       'Demikian pembagian Faroidl yang bisa dilaksanakan, apabila ada perubahan supaya dimusyawarahkan dan dipersaksikan Ulil amri', 'Semoga Alloh paring aman selamat lancar dan barokah.'];
  B.push({ t: 'gap', h: 10 });
  penutup.forEach((t, i) => B.push({ t: 'p', j: 1, mb: i === 0 ? 14 : 2, x: t }));
  const tim = o.tim !== undefined ? String(o.tim).split(/\r?\n/).map(x => x.trim()).filter(Boolean) : baTim(p), jab = (!p.ba_ttd_jabatan || p.ba_ttd_jabatan === 'Tim Faroidl') ? 'Tim Faroidl Daerah' : p.ba_ttd_jabatan;
  B.push({ t: 'sign', pihak: 'Mengetahui', tempat: o.tempat + ', ' + tglPjg(o.tanggal), jab: jab, names: tim.length ? tim : ['', '', '', '', '', ''], ahli: o.ahliTtd === false ? [] : ah.filter(a => a.Status_Hidup !== 'Wafat').map(a => a.Nama) });
  return { blocks: B };
}

/* ---------- Dialog, cetak, terbit ---------- */
function baDialog() {
  const k = curKasus(); if (!k) return;
  const res = calcOf(k.ID_Kasus);
  if (!res.ok || res.kosong) { toast('Lengkapi harta dan ahli waris terlebih dahulu agar hasil dapat dihitung.', 'warn'); return; }
  const d = Object.assign(baDefaults(k), (S.ui.baOpt || {})[k.ID_Kasus] || {});
  openModal('Cetak Akta Berita Acara Resmi',
    '<form id="baForm" novalidate><div class="two"><label class="lbl">Nomor Berita Acara<input class="inp" name="nomor" maxlength="60" value="' + esc(d.nomor) + '"></label>' +
    '<label class="lbl">Tanggal<input class="inp" type="date" name="tanggal" value="' + esc(d.tanggal) + '"></label></div>' +
    '<label class="lbl">Tempat penandatanganan<input class="inp" name="tempat" maxlength="60" value="' + esc(d.tempat) + '"></label>' +
    '<label class="lbl">Catatan pelaksanaan pembagian (opsional, satu baris = satu poin)<textarea class="inp" name="catatan" rows="3" maxlength="500" style="padding:.6rem .75rem;min-height:84px" placeholder="mis. ½ Kapling Sawit dan Rumah Tempat Tinggal, Uang tunai Rp. 17.375.000">' + esc(d.catatan) + '</textarea></label>' +
    '<label class="lbl">Tim Faroidl yang mengetahui (satu nama per baris, bebas ditambah/dikurangi untuk berkas ini)<textarea class="inp" name="tim" rows="5" maxlength="400" style="padding:.6rem .75rem;min-height:110px" placeholder="Bp. H. Marmin&#10;Bp. Yahya">' + esc(d.tim) + '</textarea></label>' +
    '<label class="chk"><input type="checkbox" name="ahliTtd"' + (d.ahliTtd === false ? '' : ' checked') + '> Cantumkan "Disetujui Ahli Waris" (nama ahli waris yang hidup, otomatis dari data)</label>' +
    '<p class="muted sm mb-0">Daftar bawaan tim dan teks penutup diatur di Referensi &amp; Aturan → Pengaturan.</p></form>',
    { size: 'lg', buttons: [
      { label: 'Batal', cls: 'btn-ghost-f', close: true },
      { label: 'Pratinjau & Cetak', cls: 'btn-ghost-f', icon: 'printer', onClick: () => baCetak() },
      { label: 'Terbitkan PDF ke Drive', cls: 'btn-gold-f', icon: 'file-earmark-pdf', onClick: bt => baTerbit(bt) }] });
}
function baForm(k) {
  const f = $('#baForm'), fd = new FormData(f), o = { nomor: String(fd.get('nomor') || '').trim(), tanggal: String(fd.get('tanggal') || '') || new Date().toISOString().slice(0, 10), tempat: String(fd.get('tempat') || '').trim(), catatan: String(fd.get('catatan') || ''), tim: String(fd.get('tim') || ''), ahliTtd: fd.get('ahliTtd') !== null };
  S.ui.baOpt = S.ui.baOpt || {}; S.ui.baOpt[k.ID_Kasus] = o; return o;
}
function baCetak() {
  const k = curKasus(); if (!k) return;
  const html = baDocHtml_(buildBADoc(k, baForm(k)));
  const old = document.getElementById('baPrintFrame'); if (old) old.remove();
  const fr = document.createElement('iframe'); fr.id = 'baPrintFrame'; fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(fr);
  const d = fr.contentWindow.document; d.open(); d.write(html); d.close();
  setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { toast('Tidak dapat membuka dialog cetak: ' + e.message, 'err'); } }, 400);
}
async function baTerbit(btn) {
  const k = curKasus(); if (!k) return;
  const doc = buildBADoc(k, baForm(k));
  busy(btn, true, 'Membuat PDF…');
  try {
    await flushAll();
    const r = await api('buatBeritaAcara', S.token, k.ID_Kasus, doc);
    k.Status = 'Selesai & PDF'; S.ver++; S.rendered = {}; saveCache();
    const blob = b64ToBlob(r.base64, 'application/pdf'), url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = r.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    openModal('Berita Acara Diterbitkan', '<p>Berkas <b>' + esc(r.name) + '</b> tersimpan di Google Drive dan diunduh ke perangkat Anda.</p><p class="mono sm muted">Kode verifikasi: ' + esc(r.hash.slice(0, 24)) + '</p><iframe class="pdf-frame" title="Pratinjau PDF" src="https://drive.google.com/file/d/' + esc(r.fileId) + '/preview"></iframe>',
      { size: 'xl', buttons: [{ label: 'Tutup', cls: 'btn-ghost-f', close: true }], noFocus: true });
    renderHitung();
  } catch (e) { if (e.sesi) sessionExpired(); else { busy(btn, false); toast('Gagal membuat PDF: ' + e.message, 'err'); } }
}
