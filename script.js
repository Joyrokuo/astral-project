const K='arena-cup-v1',$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

// Data tersimpan di browser (localStorage). Jika kosong, pakai 8 tim contoh.
let saved=null;
try{saved=JSON.parse(localStorage.getItem(K))}catch(e){}
let S=saved||{teams:['Garuda Esports','Naga Merah','Elang Hitam','Macan Kumbang','Rajawali','Banteng Liar','Harimau Jawa','Komodo Squad'].map((name,i)=>({id:i+1,name})),rounds:[]};

const d0=new Date(Date.now()+2592e5);d0.setMinutes(0,0,0);
S.info=S.info||{name:'Arena Cup 2026',game:'Mobile Legends',start:new Date(d0-d0.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
let admin=false;
const fmt=d=>d.toLocaleString('id-ID',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
// Logo default (dipakai jika tim belum punya foto): lambang bergaya esports, bentuk dan warna dipilih dari id tim.
const EMB=[
  ['#e5484d','#ffd23f','M50 4 91 18V50C91 74 73 90 50 98 27 90 9 74 9 50V18Z'],
  ['#2563ff','#ffffff','M50 3 91 26V74L50 97 9 74V26Z'],
  ['#0f9d78','#ffd23f','M50 3 97 50 50 97 3 50Z'],
  ['#7c3aed','#ffffff','M30 5H70L95 30V70L70 95H30L5 70V30Z'],
  ['#ff8a00','#14263a','M50 5 95 35 80 95H20L5 35Z'],
  ['#14263a','#ffd23f','M5 5H95V55L50 97 5 55Z'],
  ['#ff3d81','#ffffff','M22 5H95V78L78 95H5V22Z'],
  ['#00a3c4','#14263a','M50 3A47 47 0 1 1 49.9 3Z']
];
const logo=t=>{
  const [c,a,p]=EMB[t.id%EMB.length],w=t.name.trim().split(/\s+/);
  const ini=esc((w.length>1?w[0][0]+w[1][0]:t.name.slice(0,2)).toUpperCase());
  return `<svg class="av em" viewBox="0 0 100 100"><path d="${p}" fill="${c}" stroke="#14263a" stroke-width="5" stroke-linejoin="round"/><path d="${p}" transform="translate(50 50) scale(.8) translate(-50 -50)" fill="none" stroke="${a}" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="34" font-weight="800" font-family="Chakra Petch,system-ui,sans-serif" fill="${a}">${ini}</text></svg>`;
};
const av=t=>t.photo?`<img class="av" src="${t.photo}" alt="">`:logo(t);
const tName=id=>{const t=S.teams.find(t=>t.id===id);return t?av(t)+esc(t.name):'-'};

// Foto dipotong persegi dan diperkecil ke 128x128 agar muat di localStorage.
function readPhoto(f){
  return new Promise(ok=>{
    if(!f||!f.type.startsWith('image/'))return ok('');
    const fr=new FileReader(),im=new Image();
    fr.onload=()=>{im.src=fr.result};
    im.onload=()=>{
      const c=document.createElement('canvas'),x=c.getContext('2d'),s=Math.min(im.width,im.height);
      c.width=c.height=128;
      x.fillStyle='#fff';x.fillRect(0,0,128,128);
      x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,128,128);
      ok(c.toDataURL('image/jpeg',.8));
    };
    im.onerror=fr.onerror=()=>ok('');
    fr.readAsDataURL(f);
  });
}
// f = file baru, null = hapus foto (kembali ke foto default).
async function setPhoto(id,f){
  if(f===undefined)return;
  S.teams.find(t=>t.id===id).photo=await readPhoto(f);
  commit();
}
const matches=()=>S.rounds.flat();
const played=()=>matches().filter(m=>m.w&&!m.bye);
const roundName=(i,n)=>n-i===1?'Final':n-i===2?'Semifinal':n-i===3?'Perempat final':'Babak '+(i+1);
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',2500)};
const guard=()=>!played().length||confirm('Hasil pertandingan yang sudah ada akan hilang. Lanjutkan?');

// Membuat bracket gugur. Jumlah tim ganjil mendapat BYE (otomatis lolos).
function makeBracket(){
  const ids=S.teams.map(t=>t.id).sort(()=>Math.random()-.5);
  let size=2;while(size<ids.length)size*=2;
  const half=size/2,first=[];
  for(let i=0;i<half;i++){
    const a=ids[i],b=ids[half+i]??null;
    first.push({a,b,sa:null,sb:null,w:b===null?a:null,bye:b===null});
  }
  S.rounds=[first];
  for(let n=half/2;n>=1;n/=2)S.rounds.push(Array.from({length:n},()=>({a:null,b:null,sa:null,sb:null,w:null})));
  advance();
}

// Pemenang tiap pertandingan dipindah ke slot babak berikutnya.
function advance(){
  S.rounds.forEach((r,i)=>r.forEach((m,j)=>{
    const next=S.rounds[i+1]?.[j>>1];
    if(next&&m.w)next[j%2?'b':'a']=m.w;
  }));
}

function setScore(i,j){
  const m=S.rounds[i][j];
  const [a,b]=[...document.querySelectorAll(`[data-m="${i}-${j}"]`)].map(x=>x.value);
  if(a===''||b===''||+a<0||+b<0||+a===+b)return toast('Isi kedua skor dengan angka 0 atau lebih. Skor tidak boleh seri.');
  m.sa=+a;m.sb=+b;m.w=+a>+b?m.a:m.b;
  advance();commit();
}

// Leaderboard: 3 poin per kemenangan, urut berdasarkan menang lalu selisih skor.
function board(){
  const r={};
  S.teams.forEach(t=>r[t.id]={id:t.id,p:0,w:0,l:0,d:0});
  played().forEach(m=>{
    const A=r[m.a],B=r[m.b];
    if(!A||!B)return;
    A.p++;B.p++;A.d+=m.sa-m.sb;B.d+=m.sb-m.sa;
    m.w===m.a?(A.w++,B.l++):(B.w++,A.l++);
  });
  return Object.values(r).sort((x,y)=>y.w-x.w||y.d-x.d);
}

async function addTeam(){
  const n=$('#tn').value.trim();
  if(!n)return toast('Nama tim tidak boleh kosong.');
  if(S.teams.some(t=>t.name.toLowerCase()===n.toLowerCase()))return toast('Nama tim sudah dipakai.');
  if(!guard())return;
  const photo=await readPhoto($('#tf').files[0]);
  S.teams.push({id:Date.now(),name:n,photo,players:$('#tp').value.split(',').map(s=>s.trim()).filter(Boolean).slice(0,6)});S.rounds=[];
  $('#tn').value=$('#tp').value=$('#tf').value='';$('#tfl').firstChild.nodeValue='Pilih foto tim';commit();
}
function delTeam(id){
  if(!guard())return;
  S.teams=S.teams.filter(t=>t.id!==id);S.rounds=[];commit();
}
function gen(){
  if(S.teams.length<2)return toast('Minimal 2 tim untuk membuat bracket.');
  if(!guard())return;
  makeBracket();commit();
}

function renderDash(){
  const b=board(),done=played().length,total=matches().filter(m=>!m.bye).length,fin=S.rounds.at(-1)?.[0];
  $('#stats').innerHTML=[['Tim',S.teams.length],['Pertandingan',total],['Selesai',done],['Juara',fin&&fin.w?tName(fin.w):'Belum ada']]
    .map(([k,v])=>`<div class="card stat"><b>${v}</b><small>${k}</small></div>`).join('');
  $('#podium').innerHTML=done?b.slice(0,3).map((t,i)=>`<div class="card pod p${i}"><div class="medal">${['🥇','🥈','🥉'][i]}</div><h3>${tName(t.id)}</h3><p class="mut">${t.w} menang, ${t.w*3} poin</p></div>`).join(''):'<p class="mut">Podium muncul setelah ada pertandingan selesai.</p>';
  $('#lb').innerHTML=b.map((t,i)=>`<tr><td><span class="rk r${i}">${i+1}</span></td><td>${tName(t.id)}</td><td>${t.p}</td><td>${t.w}</td><td>${t.l}</td><td>${t.d>0?'+':''}${t.d}</td><td><b>${t.w*3}</b></td></tr>`).join('')||'<tr><td colspan="7" class="mut">Belum ada tim.</td></tr>';
}

function renderHero(){
  const i=S.info;
  $('#hg').textContent=i.game;$('#hn').textContent=i.name;
  $('#cn').value=i.name;$('#cg').value=i.game;$('#cs').value=i.start;
  tick();
}
// Hitung mundur menuju waktu mulai turnamen.
function tick(){
  const ms=new Date(S.info.start)-Date.now();
  if(ms<=0)return $('#cd').textContent='Sedang berlangsung';
  const v=[ms/864e5,ms%864e5/36e5,ms%36e5/6e4,ms%6e4/1e3];
  $('#cd').innerHTML=v.map((n,i)=>`<span class="cb"><b>${Math.floor(n)}</b>${['hari','jam','menit','detik'][i]}</span>`).join('');
}

// Jadwal dibuat otomatis: tiap pertandingan berselang 1 jam.
function renderSchedule(){
  const n=S.rounds.length;let k=0;
  const rows=S.rounds.flatMap((r,i)=>r.filter(m=>!m.bye).map(m=>{
    const t=new Date(new Date(S.info.start).getTime()+k++*36e5);
    const st=m.w?['Selesai','ok']:m.a&&m.b?['Siap main','go']:['Menunggu lawan',''];
    return `<tr><td>${fmt(t)}</td><td>${roundName(i,n)}</td><td>${tName(m.a)} vs ${tName(m.b)}</td><td><span class="tag ${st[1]}">${st[0]}</span></td></tr>`;
  }));
  $('#sc').innerHTML=rows.join('')||'<tr><td colspan="4" class="mut">Belum ada jadwal. Buat bracket dulu.</td></tr>';
}

function renderTeams(){
  $('#tl').innerHTML=S.teams.map((t,i)=>`<tr><td>${i+1}</td><td>${av(t)}${esc(t.name)}</td><td class="mut">${(t.players||[]).map(esc).join(', ')||'-'}</td><td class="adm"><label class="btn sec sm">Foto<input type="file" accept="image/*" hidden onchange="setPhoto(${t.id},this.files[0])"></label> ${t.photo?`<button class="btn sec sm" onclick="setPhoto(${t.id},null)">Reset</button> `:''}<button class="btn del" onclick="delTeam(${t.id})">Hapus</button></td></tr>`).join('')||'<tr><td colspan="4" class="mut">Belum ada tim terdaftar.</td></tr>';
}

function renderBracket(){
  const n=S.rounds.length;
  $('#bk').innerHTML=n?S.rounds.map((r,i)=>`<div class="round"><h3>${roundName(i,n)}</h3><div class="col">${r.map((m,j)=>`
    <div class="match">
      <div class="slot ${m.w&&m.w===m.a?'win':''}"><span>${m.a?tName(m.a):'Menunggu'}</span><span>${m.sa??''}</span></div>
      <div class="slot ${m.w&&m.w===m.b?'win':''}"><span>${m.bye?'BYE':m.b?tName(m.b):'Menunggu'}</span><span>${m.sb??''}</span></div>
      ${m.a&&m.b&&!m.w?`<div class="score adm"><input type="number" min="0" data-m="${i}-${j}" placeholder="Skor A"><input type="number" min="0" data-m="${i}-${j}" placeholder="Skor B"><button class="btn" onclick="setScore(${i},${j})">Simpan</button></div>`:''}
    </div>`).join('')}</div></div>`).join(''):'<p class="mut">Belum ada bracket. Tambah minimal 2 tim, lalu klik “Buat ulang bracket”.</p>';
}

function renderResults(){
  const n=S.rounds.length;
  const rows=S.rounds.flatMap((r,i)=>r.filter(m=>m.w&&!m.bye).map(m=>({rn:roundName(i,n),m})));
  $('#rs').innerHTML=rows.map(({rn,m})=>`<tr><td>${rn}</td><td class="${m.w===m.a?'win-t':''}">${tName(m.a)}</td><td><b>${m.sa} - ${m.sb}</b></td><td class="${m.w===m.b?'win-t':''}">${tName(m.b)}</td></tr>`).join('')||'<tr><td colspan="4" class="mut">Belum ada hasil. Isi skor di halaman Bracket.</td></tr>';
}

const render=()=>{renderHero();renderDash();renderTeams();renderSchedule();renderBracket();renderResults()};
function commit(){save();render()}

function theme(d){
  d=typeof d==='boolean'?d:!document.body.classList.contains('dark');
  document.body.classList.toggle('dark',d);
  $('#tb').textContent=d?'Mode terang':'Mode gelap';
  try{localStorage.setItem(K+'-t',d?'d':'l')}catch(e){}
}

// Mode admin hanya simulasi (PIN ada di kode), bukan keamanan sungguhan.
function login(){
  if(admin)admin=false;
  else if(prompt('Masukkan PIN admin (demo: 1234)')==='1234')admin=true;
  else return toast('PIN salah.');
  document.body.classList.toggle('admin',admin);
  $('#ab').textContent=admin?'Keluar admin':'Masuk admin';
}
function saveCfg(){
  const i=S.info;
  i.name=$('#cn').value.trim()||i.name;i.game=$('#cg').value.trim()||i.game;
  i.start=$('#cs').value||i.start;
  commit();
}
function go(id){
  document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===id));
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===id));
}

if(!saved){makeBracket();save()}
render();go('dash');setInterval(tick,1000);
try{theme(localStorage.getItem(K+'-t')==='d')}catch(e){}
