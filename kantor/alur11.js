const SINGLE=['Konfirmasi kamar · Grup Langit','Periksa visa · Grup Senja','Cocokkan DP · Grup Awan','Konfirmasi bus · Grup Pagi']
const STEP={P:{buat:['','Baru'],setuju:['Tinjau','Selesai'],kembali:['Tinjau','Dikerjakan']},S:{mulai:['Baru','Dikerjakan'],ajukan:['Dikerjakan','Tinjau']}}
// Satu rombongan latihan. ID 0–3 tetap milik tugas lama.
const FLOW=[
 ['Order','Periksa permintaan',[]],
 ['Hotel','Pastikan ketersediaan kamar',[4]],
 ['Paket','Periksa penawaran',[5]],
 ['Invoice','Periksa tagihan contoh',[6]],
 ['Keuangan','Verifikasi DP contoh',[7]],
 ['Visa','Periksa dokumen',[8]],
 ['Transportasi','Susun penjemputan',[8]],
 ['Operasional','Periksa kesiapan akhir',[9,10]]
]
const JOB=SINGLE.concat(FLOW.map(r=>r[0]+' · '+r[1]))
function view11_(log,role){
 const last=JOB.map((_,i)=>log.filter(e=>e.id===i).pop()?.status||'')
 return JOB.map((name,id)=>{
 const status=last[id],wait=id<4?[]:FLOW[id-4][2].filter(k=>last[k]!=='Selesai').map(k=>FLOW[k-4][0])
 const actions=Object.keys(STEP[role]).filter(op=>STEP[role][op][0]===status&&!wait.length&&(id<4||op!=='buat'))
 return {name,id,status,wait,actions}
 })
}
function ubah_(log,role,q){
 if(q.rev!==log.length)throw Error('Data berubah. Tekan Perbarui sebelum melanjutkan.')
 if(q.op==='paket'){
 if(role!=='P'||q.id!==-1||log.some(e=>e.id>=4)||log.length>29)throw Error('Alur tidak dapat dibuat dua kali atau kapasitas ruang tidak cukup.')
 const at=Date.now()
 FLOW.forEach((_,i)=>log.push({id:i+4,role,status:'Baru',at}))
 return
 }
 if(!Number.isInteger(q.id)||q.id<0||q.id>=JOB.length||!view11_(log,role)[q.id].actions.includes(q.op))throw Error('Tindakan tidak tersedia atau tahap sebelumnya belum selesai.')
 const pair=Object.prototype.hasOwnProperty.call(STEP[role],q.op)&&STEP[role][q.op]
 if(!pair||!Number.isInteger(q.id)||q.id<0||q.id>=JOB.length)throw Error('Tindakan tidak tersedia.')
 const prev=log.filter(e=>e.id===q.id).pop()
 if((prev?prev.status:'')!==pair[0])throw Error('Tahap tidak sesuai.')
 if(log.length>=100)throw Error('Batas simulasi tercapai.')
 log.push({id:q.id,role,status:pair[1],at:Date.now()})
}

export function demo(root){
 const log=[],labels={mulai:'Mulai',ajukan:'Ajukan',setuju:'Setujui',kembali:'Kembalikan'}
 function add(p,tag,text){
 const e=document.createElement(tag);e.textContent=text;p.append(e);return e
 }
 function step(op,id,role){
 ubah_(log,role,{op,id,rev:log.length});draw()
 }
 function draw(){
 root.replaceChildren()
 const staff=view11_(log,'S'),boss=view11_(log,'P')
 const count=boss.slice(4).filter(t=>t.status==='Selesai').length
 add(root,'p','Grup Safa · '+count+' dari 8 selesai. Anda mencoba kedua peran di halaman ini. Data tidak dikirim ke ruang tim.').setAttribute('role','status')
 for(const x of boss.slice(4)){
 const row=add(root,'section','');row.style.cssText='border-top:1px solid var(--line);padding:10px 0'
 add(row,'b',x.name)
 add(row,'div',x.wait.length?'Menunggu '+x.wait.join(' dan '):x.status)
 for(const op of x.actions.concat(staff[x.id].actions)){
 const role=x.actions.includes(op)?'P':'S'
 const b=add(row,'button',(role==='P'?'Pengawas':'Staf')+' · '+labels[op]);b.style.margin='4px 4px 0 0'
 b.onclick=()=>{try{step(op,x.id,role)}catch(e){root.querySelector('p').textContent=e.message}}
 }
 }
 const reset=add(root,'button','Ulangi contoh Grup Safa')
 reset.onclick=()=>{if(confirm('Hapus progres contoh di halaman ini?')){log.length=0;step('paket',-1,'P')}}
 }
 step('paket',-1,'P')
}
