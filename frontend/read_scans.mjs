import {createWorker} from 'tesseract.js'
import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const directory=fileURLToPath(new URL('../.notices/ocr/',import.meta.url))
const languages=process.argv.slice(2)
if(!languages.length||languages.some(l=>!['mal','hin','eng'].includes(l)))throw Error('Choose mal, eng or hin')
for(const lang of languages){
  const pack=new URL('./node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int/'+lang+'.traineddata.gz',import.meta.url)
  writeFileSync(join(directory,lang+'.traineddata.gz'),readFileSync(pack))
}
const worker=await createWorker(languages,1,{langPath:directory,cacheMethod:'none'})
try{
  for(const name of JSON.parse(readFileSync(join(directory,'jobs.json'),'utf8'))){
    if(!/^[a-f0-9]{64}-[0-9]+$/.test(name))throw Error('Invalid scan key')
    const out=join(directory,name+'-'+languages.join('-')+'.json')
    if(existsSync(out))continue
    const {data:{text,confidence}}=await worker.recognize(join(directory,name+'.png'))
    writeFileSync(out+'.tmp',JSON.stringify({text,confidence,languages}))
    renameSync(out+'.tmp',out)
    console.log(name.slice(0,8),name.split('-')[1],confidence)
  }
}finally{await worker.terminate()}
