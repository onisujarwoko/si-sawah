const F={
 warga:[['nama'],['nik'],['no_kk'],['tgl_lahir','date'],['jk',['L','P']],['rt_rw'],['status_kawin',['Belum Kawin','Kawin','Cerai Hidup','Cerai Mati']],['pekerjaan'],['status_domisili',['Tetap','Kontrak','Pindah']],['wafat_tgl','date']],
 kegiatan:[['judul'],['kategori'],['tanggal','date'],['lokasi'],['rt_rw'],['penanggung_jawab'],['ringkasan'],['link_foto','url'],['status',['Rencana','Berjalan','Selesai','Batal']]],
 kas:[['tanggal','date'],['jenis',['Masuk','Keluar']],['kategori'],['nominal','number'],['keterangan'],['bukti_url','url']],
 surat:[['warga_ref',[]],['jenis_surat',['Domisili','SKTM','Usaha','Lainnya']],['keperluan']],
 profil:[['nama_dusun'],['desa'],['kecamatan'],['kabupaten'],['visi_misi'],['lat'],['lng']],
 akun:[['username'],['nama'],['sandi','password'],['role',['Sekretaris','RT','Warga']],['rt_rw'],['no_kk'],['status',['aktif','nonaktif']]],
 pengaturan:[['nilai','number']]};
const boleh=m=>({warga:['Kadus','Sekretaris'],kegiatan:['Kadus','Sekretaris','RT'],kas:['Kadus','Sekretaris','RT'],surat:['Kadus','Sekretaris','RT','Warga'],profil:['Kadus','Sekretaris'],akun:['Kadus'],pengaturan:['Kadus']})[m].includes(user.role);
const M=[null,'warga','kegiatan','kas','surat','profil','laporan','akun'], memo={};
let aktif='',isi=[],pemilik='';
const el=()=>$('#Lain'), label=k=>k==='warga_ref'?'Warga':k==='nilai'?'Saldo awal':k.replace(/_/g,' ');
const tombol=(t,a,r='')=>`<button type="button" data-a="${a}" data-r="${r}">${t}</button> `;

buka=(i,n)=>{if(pemilik!==token){pemilik=token;Object.keys(memo).forEach(k=>delete memo[k]);}
 aktif=i?M[i]:'';document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==(i?'Lain':'Dashboard'));
 [...$('#menu').children].forEach((b,j)=>b.classList.toggle('on',i===j));$('#menu').classList.remove('open');
 if(!i)return;
 if(aktif==='laporan'){el().innerHTML='<div class="card"><h3>Laporan</h3>'+['warga','kegiatan','kas','surat'].map(m=>`<p>${m} ${tombol('Excel','xlsx',m)}${tombol('Cetak/PDF','cetaklap',m)}</p>`).join('')+'</div>';return;}
 muatM(aktif,n);};
async function muatM(m,n){const t=token;
 if(memo[m])tampil(m,memo[m]);else el().innerHTML='<div class="card">Memuat…</div>';
 if((m==='akun')&&user.role!=='Kadus'){el().innerHTML='<div class="card">Khusus Kepala Dusun.</div>';return;}
 try{const d=await api('daftarModul',t,m);if(t!==token)return;const baru=JSON.stringify(d)!==JSON.stringify(memo[m]);memo[m]=d;
  if(m==='surat')memo.w=await api('daftarModul',t,'warga');
  if(m==='akun')memo.p=await api('daftarModul',t,'pengaturan');
  if(aktif===m&&(baru||m!=='profil')&&!el().querySelector('form:focus-within'))tampil(m,d);}catch(e){gagal(e)}}
function input([k,t],v=''){const a=`name="${k}" aria-label="${label(k)}"`;
 if(k==='warga_ref')t=(memo.w||[]).map(w=>[w.ref,w.nama]);
 const o=Array.isArray(t)?`<select ${a}>${t.map(x=>{const [val,txt]=Array.isArray(x)?x:[x,x];return `<option value="${esc(val)}"${String(val)===v?' selected':''}>${esc(txt)}</option>`}).join('')}</select>`:`<input ${a} type="${t||'text'}" value="${esc(v)}">`;
 return `<label>${label(k)}${o}</label>`;}
function form(m,x){return `<form class="card" data-m="${m}" data-r="${x?x.ref:''}"><h3>${x?'Ubah':m==='profil'||m==='pengaturan'?'Simpan':'Tambah'} ${m}</h3><div class="grid">${F[m].filter(f=>m==='akun'?(x?f[0]==='status':f[0]!=='status'):m!=='warga'||(x?!['nik','no_kk','rt_rw'].includes(f[0]):!['status_domisili','wafat_tgl'].includes(f[0]))).map(f=>input(f,x?x[f[0]]||'':'')).join('')}</div><button>Simpan</button></form>`;}
function tampil(m,d){isi=d;
 if(m==='profil'){const p=d[0]||{},peta=+p.lat&&+p.lng?`<iframe title="Peta" style="width:100%;height:300px;border:0" src="https://maps.google.com/maps?q=${+p.lat},${+p.lng}&output=embed"></iframe>`:'<p>Isi lat dan lng untuk menampilkan peta.</p>';
  el().innerHTML=`<div class="card"><h3>${esc(p.nama_dusun||'Profil Dusun')}</h3><p>${esc(p.visi_misi||'')}</p>${peta}</div>`+(boleh(m)?form(m,d[0]):'');return;}
 const kol=d[0]?Object.keys(d[0]).filter(k=>!/^(ref|.*_id|input_by|wafat_tgl|keterangan)$/.test(k)||(m==='kas'&&k==='keterangan')):[];
 const aksi=x=>{if(m==='surat'){const s=x.status,r=user.role;return (s==='Diajukan'&&r==='RT'?tombol('Verifikasi','Diverifikasi RT',x.ref):'')+(s==='Diverifikasi RT'&&r==='Kadus'?tombol('Setujui','Disetujui',x.ref)+tombol('Tolak','Ditolak',x.ref):'')+(s==='Disetujui'&&['Kadus','Sekretaris'].includes(r)?tombol('Selesai','Selesai',x.ref):'')+(x.no_surat?tombol('Cetak','surat',x.ref):'');}
  return ['warga','kegiatan','akun'].includes(m)&&boleh(m)?tombol('Ubah','ubah',x.ref):'';};
 el().innerHTML=(m==='warga'&&boleh(m)?`<div class="card"><h3>Impor Excel / CSV / PDF</h3>${tombol('Unduh templat','templat')}<input type="file" id="berkas" accept=".xlsx,.xls,.csv,.pdf" aria-label="Berkas impor"><div id="pratinjau"></div></div>`:'')+
 `<div class="card"><h3>Daftar ${m}</h3><input id="saring" placeholder="Cari" aria-label="Cari"><div style="overflow-x:auto"><table style="width:100%;text-align:left"><tr>${kol.map(k=>`<th>${label(k)}</th>`).join('')}</tr>${d.map(x=>`<tr class="b">${kol.map(k=>`<td>${esc(x[k]||'')}</td>`).join('')}<td>${aksi(x)}</td></tr>`).join('')}</table></div>${d.length?'':'<p>Belum ada data.</p>'}</div><div id="f">${boleh(m)?form(m):''}</div>`+
 (m==='akun'?form('pengaturan',(memo.p||[]).find(x=>x.kunci==='saldo_awal')):'');}
const segar=async m=>{delete memo[m];await muatM(m);data=await api('muat',token);render();};

el().addEventListener('input',e=>{if(e.target.id!=='saring')return;const q=e.target.value.toLowerCase();el().querySelectorAll('tr.b').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q));});
el().addEventListener('submit',async e=>{e.preventDefault();const f=e.target,m=f.dataset.m,o=Object.fromEntries(new FormData(f)),b=f.querySelector('button');o.ref=f.dataset.r;b.disabled=true;b.textContent='Menyimpan…';
 try{if(m==='warga'&&!o.ref)await api('tambahWarga',token,o);else await api('simpanModul',token,m,o);toast('Tersimpan');f.reset();document.activeElement.blur();await segar(aktif);}catch(x){gagal(x)}b.disabled=false;b.textContent='Simpan';});
el().addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,r}=b.dataset;
 try{
  if(a==='ubah'){$('#f').innerHTML=form(aktif,isi.find(x=>x.ref==r));$('#f').scrollIntoView();}
  else if(a==='templat')unduh([{nik:'',no_kk:'',nama:'',tgl_lahir:'1990-01-31',jk:'L',rt_rw:'RT 01',status_kawin:'',pekerjaan:''}],'templat-warga');
  else if(a==='xlsx')unduh(await api('daftarModul',token,r),'laporan-'+r);
  else if(a==='cetaklap'){const w=open('');const d=await api('daftarModul',token,r),k=Object.keys(d[0]||{}).filter(k=>k!=='ref');cetak(w,`<h2>Laporan ${r}</h2><table border="1" cellspacing="0" cellpadding="4"><tr>${k.map(x=>`<th>${x}</th>`).join('')}</tr>${d.map(x=>`<tr>${k.map(c=>`<td>${esc(x[c]||'')}</td>`).join('')}</tr>`).join('')}</table>`);}
  else if(a==='surat'){const w=open('');const{surat:s,warga:g,profil:p}=await api('cetakSurat',token,r);cetak(w,`<center><h2>PEMERINTAH DUSUN ${esc((p.nama_dusun||'KAMPUNG SAWAH').toUpperCase())}</h2><p>${esc([p.desa,p.kecamatan,p.kabupaten].filter(Boolean).join(', '))}</p><hr><h3>SURAT PENGANTAR ${esc(s.jenis_surat.toUpperCase())}</h3>No. ${esc(s.no_surat)}</center><p>Menerangkan bahwa:</p><p>Nama: ${esc(g.nama)}<br>NIK: ${esc(g.nik)}<br>Tanggal lahir: ${esc(g.tgl_lahir)}<br>Pekerjaan: ${esc(g.pekerjaan)}</p><p>Keperluan: ${esc(s.keperluan)}</p><p style="text-align:right;margin-top:60px">Kepala Dusun<br><br><br>(........................)</p>`);}
  else if(a==='kirim')await kirim(b);
  else{const c=a==='Ditolak'?prompt('Alasan penolakan:'):'';if(a==='Ditolak'&&!c)return;b.disabled=true;await api('prosesSurat',token,r,a,c);await segar('surat');}
 }catch(x){gagal(x)}});
function cetak(w,h){w.document.write('<title>SI-SAWAH</title><body style="font-family:serif">'+h);w.document.close();w.print();}
function unduh(d,n){const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(d.map(({ref,...x})=>x)),'Data');XLSX.writeFile(wb,n+'.xlsx');}

let antre=[],nama='';
const tgl=v=>{if(v instanceof Date){const d=new Date(v.getTime()+432e5);return d.toISOString().slice(0,10);}const s=String(v||'').trim(),m=s.match(/^(\d\d?)[\/-](\d\d?)[\/-](\d{4})$/);return m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:s;};
async function bacaPDF(buf){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
 const doc=await pdfjsLib.getDocument({data:buf,isEvalSupported:false}).promise,out=[];
 for(let p=1;p<=doc.numPages;p++){const t=await(await doc.getPage(p)).getTextContent(),y={};
  t.items.forEach(i=>(y[Math.round(i.transform[5])]=y[Math.round(i.transform[5])]||[]).push(i));
  Object.keys(y).sort((a,b)=>b-a).forEach(k=>{const line=y[k].sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str).join(' ').replace(/\s+/g,' ');
   const m=line.match(/(\d{16}) (\d{16}) (.+?) (\d\d[\/-]\d\d[\/-]\d{4}|\d{4}-\d\d-\d\d) ([LP]) (RT ?\d+)/);
   if(m)out.push({nik:m[1],no_kk:m[2],nama:m[3],tgl_lahir:m[4],jk:m[5],rt_rw:m[6]});});}
 return out;}
el().addEventListener('change',async e=>{if(e.target.id!=='berkas'||!e.target.files[0])return;const f=e.target.files[0];nama=f.name;
 try{const buf=await f.arrayBuffer();let d;
  if(/pdf$/i.test(nama))d=await bacaPDF(buf);else{const wb=XLSX.read(buf,{cellDates:true,raw:/csv$/i.test(nama)});d=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''});}
  antre=d.map((x,i)=>Object.assign(x,{baris:i+2,nik:String(x.nik).trim(),no_kk:String(x.no_kk).trim(),tgl_lahir:tgl(x.tgl_lahir)}));
  $('#pratinjau').innerHTML=antre.length?`<p>${antre.length} baris terbaca. Contoh: ${antre.slice(0,3).map(x=>esc(x.nama)+' ('+esc(x.tgl_lahir)+')').join(', ')}</p>${tombol('Impor sekarang','kirim')}`:'<p>Tidak ada baris yang terbaca.</p>';}catch(x){gagal(x)}});
async function kirim(b){b.disabled=true;let ok=0,err=[];
 try{for(let i=0;i<antre.length;i+=100){b.textContent=`Mengimpor ${i}/${antre.length}`;const r=await api('imporWarga',token,antre.slice(i,i+100),nama);ok+=r.sukses;err=err.concat(r.gagal);}}
 finally{await segar('warga');if($('#pratinjau'))$('#pratinjau').innerHTML=`<p>${ok} berhasil, ${err.length} gagal.</p>`+err.map(esc).join('<br>');}}
