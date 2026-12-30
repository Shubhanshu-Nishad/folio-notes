import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
const url=(process.env.API_URL || 'http://127.0.0.1:8080')+'/api/notes'
const book=randomUUID()
async function call(method,path='',data,status=200,key=book){
  const res=await fetch(url+path,{method,headers:{'Content-Type':'application/json','X-Notebook':key},body:JSON.stringify(data)})
  const text=await res.text()
  assert.equal(res.status,status,method+' '+text)
  return text && JSON.parse(text)
}
const draft={title:'Tea',body:'Oolong'}
await call('POST','',{...draft,title:' '},400)
const note=await call('POST','',draft,201)
const path='/'+note.id
try {
  assert.equal((await call('GET'))[0].title,'Tea')
  const other=randomUUID()
  assert.deepEqual(await call('GET','',undefined,200,other),[])
  await call('PUT',path,draft,404,other)
  await call('DELETE',path,undefined,404,other)
  await call('PUT',path,{...draft,body:'Green'})
  assert.equal((await call('GET'))[0].body,'Green')
} finally { await call('DELETE',path,undefined,204) }
assert.deepEqual(await call('GET'),[])
console.log('PASS: validation, CRUD and notebook isolation')
