
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let token='',user,data,charts=[];
const api=async(f,...a)=>{const r=await fetch(API_URL,{method:'POST',body:JSON.stringify({f,a})});const q=await r.json();if(!q.ok)throw new Error(q.error);return q.data;};
const simpan=(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const baca=k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch(e){return null}};
const toast=m=>{$('#toast').textContent=m;setTimeout(()=>$('#toast').textContent='',4000)};
const gagal=e=>{toast(e.message);if(e.message.includes('SESI:')&&(sessionStorage.clear(),1))setTimeout(()=>{$('#app').hidden=true;$('#login').hidden=false},1500)};

$('#login').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;b.textContent='Memeriksa…';
 try{const r=await api('login',f.u.value,f.p.value);token=r.token;user=r.user;
  if(user.ganti){const p=prompt('Buat sandi baru (min. 8 karakter):');await api('gantiSandi',token,p||'');}
  user.ganti=false;simpan('sesi',{token,user});f.reset();mulai();}catch(x){gagal(x)}b.disabled=false;b.textContent='Masuk';};

async function mulai(){
 $('#login').hidden=true;$('#app').hidden=false;$('#who').textContent=user.nama+' · '+user.role;
 const m=['Dashboard','Data Warga & KK','Kegiatan Warga','Arus Kas','Surat Pengantar','Profil Dusun','Laporan','Pengaturan'];
 $('#menu').innerHTML=m.map(x=>`<button>${esc(x)}</button>`).join('');
 [...$('#menu').children].forEach((b,i)=>b.onclick=()=>buka(i,m[i]));
 $('#tambah').hidden=!['Kadus','Sekretaris'].includes(user.role);
 data=null;$('#stats').innerHTML='<p>Memuat data…</p>';$('#list').innerHTML='';buka(0);
 data=baca('data_'+user.id);if(data)render();
 try{data=await api('muat',token);simpan('data_'+user.id,data);render()}catch(x){if(!data)$('#stats').innerHTML='<p>Gagal memuat.</p>';gagal(x)}
}
function buka(i,n){const id=['Dashboard','Warga'][i]||'Lain';
 document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id);$('#judul').textContent=n||'';
 [...$('#menu').children].forEach((b,j)=>b.classList.toggle('on',i===j));$('#menu').classList.remove('open');}
$('#burger').onclick=()=>$('#menu').classList.toggle('open');

function render(){const s=data.stat,warna=['#1E6BFF','#12B886','#9B4DFF','#F59E0B','#EC4899'];
 $('#stats').innerHTML=[['Total Warga',s.warga],['Total KK',s.kk],['Mata Pilih',s.pilih],['Saldo Kas',s.saldo===null?null:'Rp '+s.saldo.toLocaleString('id-ID')]]
  .map((x,i)=>x[1]===null?'':`<div class="card" style="--c:${warna[i]}">${x[0]}<b>${x[1]}</b></div>`).join('');
 daftar();
 if(!window.Chart)return;Chart.defaults.color='#A9B8DA';charts.forEach(c=>c.destroy());
 const rt=Object.keys(data.perRt).sort();
 charts=[new Chart($('#cUsia'),{type:'doughnut',data:{labels:['Balita','Anak/Remaja','Dewasa','Lansia'].map((l,i)=>l+' ('+data.usia[i]+')'),datasets:[{data:data.usia,backgroundColor:warna,borderWidth:0}]}}),
  new Chart($('#cRt'),{type:'bar',data:{labels:rt,datasets:[{label:'Warga',data:rt.map(k=>data.perRt[k]),backgroundColor:warna}]}})];}
function daftar(){if(!data)return;const q=$('#cari').value.toLowerCase();
 $('#list').innerHTML=data.warga.filter(w=>(w.nama+' '+w.rt).toLowerCase().includes(q)).slice(0,100)
  .map(w=>`<div class="row"><span><b>${esc(w.nama)}</b><br><small>${esc(w.nik)}</small></span><span>${esc(w.rt)} · ${esc(w.jk)} · ${w.usia} th</span></div>`).join('')||'<p>Belum ada data.</p>';}
$('#cari').oninput=daftar;

$('#tambah').onsubmit=async e=>{e.preventDefault();if(!data)return;const f=e.target,d=Object.fromEntries(new FormData(f));
 const baris={nama:d.nama,nik:d.nik.slice(0,6)+'******'+d.nik.slice(-4),rt:d.rt_rw,jk:d.jk,usia:'…'};
 data.warga.unshift(baris);daftar();f.reset();toast('Menyimpan…');
 try{await api('tambahWarga',token,d);toast('Tersimpan');data=await api('muat',token);simpan('data_'+user.id,data);render();}
 catch(x){data.warga=data.warga.filter(w=>w!==baris);daftar();Object.entries(d).forEach(([k,v])=>f[k].value=v);gagal(x);}};


const lama=baca('sesi');if(lama){token=lama.token;user=lama.user;mulai();}else fetch(API_URL).catch(()=>{});
