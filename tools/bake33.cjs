// The release book and the live worker use the identical serializable solver.
require('./census19.cjs')(`
import {pack21,addresses21} from './src/packing21.js'
import {construct19} from './src/district19.js'
import {measurePlot19,solveInterior19} from './src/tracer19.js'
async function run(){
  const {Worker}=require('node:worker_threads')
  const crypto=require('node:crypto')
  const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
  const start=performance.now(),data={},units=[],rays=216,passes=4
  const directory=require('node:path').resolve(process.env.SIHANG_ASSET_DIR||'assets')
  const prior=require('node:path').join(directory,'districtLight33.mesh'),scratch=prior+'.new'
  const verify=only.includes('verify'),check=only.includes('probe')
  const next=fs.existsSync(prior)&&fs.existsSync('tools/lighting33.json')
  const oldLog=next?JSON.parse(fs.readFileSync('tools/lighting33.json','utf8')):null
  const old=next?fs.readFileSync(prior):null
  if(verify&&!next) throw Error('No local light cache. Run npm run bake first.')
  // Hash the source itself. esbuild's local symbol suffixes are a function
  // of unrelated modules in the same bundle, even for an untouched worker.
  const workerFile=fs.readFileSync('src/tracer19.js','utf8')
  const inputHash=hash(workerFile.slice(workerFile.indexOf('export function solveInterior19'),workerFile.indexOf('export function measurePlot19')))
  console.log('method match',inputHash===oldLog?.methods, inputHash)
  const difference=[]
  let bytes=0,n=0,top=0,reused=0,count=0
  // Bake a single region with -- probe to sanity check new geometry.
  for(const key of check?['north17']:land){
    const s=construct19(key).site
    const rows=data[key]=[]
    for(const p of s.plots){
      const input=measurePlot19(p,s.lamps,rays,6,passes)
      const v=input.size.reduce((a,b)=>a*b,1)
      assert(input.faces.length<16383&&v>0&&v<262143)
      const id=key+'.'+p.index
      const digest=hash(inputHash+JSON.stringify(input))
      const oldDigest=oldLog?.items[id]?.[0]
      if(verify&&oldDigest&&oldDigest!==hash(oldLog.methods+JSON.stringify(input)))difference.push(id)
      const offset=bytes
      rows.push([p.hash,...input.lo,...input.size,offset])
      units.push({input,offset,id,digest,n:v,faces:input.faces.length})
      bytes+=12*v
      n+=v;top=Math.max(top,input.faces.length)
      if(check)break
    }
  }
  const json=Buffer.from(JSON.stringify(data))
  const pre=Buffer.alloc(4+Math.ceil(json.length/4)*4,32)
  pre.writeUInt32LE(pre.length-4,0);json.copy(pre,4)
  const stream=Buffer.alloc(bytes)
  const report={rays,passes,version:'0.33',count:n,methods:inputHash,items:{}}
  let points=0
  function accept(q,pixels,tag){
    const a=pixels
    assert.equal(a.length,q.n*12)
    let total=0
    for(let j=0;j<a.length;j+=12){
      const t=a[j+9]
      if(t<q.input.tag||t>=q.input.tag+q.input.level)throw Error(q.id+' tag '+t)
      total+=a[j+1]
    }
    assert(total>0)
    const signature=hash(a)
    report.items[q.id]=[q.digest,pre.length+q.offset,a.length,signature]
    stream.set(a,q.offset);points+=q.n;count++
    if(count%5===0||count===units.length)console.log('progress',count,units.length,(100*points/n).toFixed(2)+'%',Math.round((performance.now()-start)/1000)+'s',q.id,tag)
    q.input=null
  }
  const queue=[]
  for(const q of units){
    const prev=oldLog?.items?.[q.id]
    if(old&&prev&&prev[0]===q.digest){
      const raw=old.subarray(prev[1],prev[1]+prev[2])
      if(hash(raw)===prev[3]){
        accept(q,raw,'unchanged')
        reused++;continue
      }
    }
    queue.push(q)
  }
  console.log('layout',JSON.stringify({plots:units.length,probes:n,paths:n*rays,bytes,rays,passes,top,reused}))
  if(verify){
    console.log('geometry changes',difference.length,difference.slice(0,24).join(' '))
    assert(!queue.length,'changed '+queue.slice(0,24).map(j=>j.id).join(' '))
    assert(old.equals(Buffer.concat([pre,stream])))
    console.log('PASS complete book, all scene signatures and payloads',hash(old));return
  }
  const task='const p=require("node:worker_threads").parentPort;const f=('+solveInterior19.toString()+');p.on("message",i=>{const r=f(i);p.postMessage(r,[r.buffer])})'
  const threads=check?1:Math.max(1,Math.min(3,Math.ceil(require('os').availableParallelism()/5),queue.length))
  queue.sort((a,b)=>a.n-b.n)
  await Promise.all(Array.from({length:threads},async()=>{
    const worker=new Worker(task,{eval:true})
    try{
      for(let q=queue.pop();q;q=queue.pop()){
        const response=require('node:events').once(worker,'message')
        worker.postMessage(q.input)
        const [a]=await response
        accept(q,a,'sampled')
      }
    }finally{await worker.terminate()}
  }))
  if(!check){
    // Validate the growing book, including bounds on padded pages.
    assert.equal(land.length,Object.keys(data).length)
    assert.equal(n,points)
    assert.equal(count,units.length)
    assert.equal(bytes,n*12)
    assert.equal(count,Object.values(data).reduce((sum,rows)=>sum+rows.length,0))
    assert(n>0&&count>0)
    for(const key of land){
      assert(data[key].length>0)
      const page=pack21(data[key])
      assert(page.cells>=page.volume)
      addresses21(data[key],page)
    }
    const payload=Buffer.concat([pre,stream])
    fs.mkdirSync(require('node:path').dirname(prior),{recursive:true})
    fs.writeFileSync(scratch,payload)
    assert(fs.readFileSync(scratch).equals(payload))
    fs.renameSync(scratch,prior)
    report.sha=hash(payload)
    fs.writeFileSync('tools/lighting33.json',JSON.stringify(report))
  }
  console.log('PASS bake',n,rays,passes,reused,Math.round((performance.now()-start)/1000)+'s',report.sha)
}
`)
