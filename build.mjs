import {build} from 'esbuild'
import {readFileSync, writeFileSync} from 'node:fs'

const text = path => readFileSync(path,'utf8')
const bundle = await build({
  entryPoints:['src/main.js'], bundle:true, minify:true, platform:'browser',
  format:'iife', write:false, target:'es2020'
})
const game = bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const css = text('src/game.css').replace(/url\((\w+\.png)\)/g,(_,file)=>'url(data:image/png;base64,'+readFileSync('assets/'+file).toString('base64')+')').replace(/url\((fonts\/[\w.-]+)\)/g, (_,file) =>
  'url(data:font/woff2;base64,'+readFileSync('assets/'+file).toString('base64')+')')
const licenses = ['engine-license.txt','fonts/titan.txt','fonts/nunito.txt']
  .map(name => name+'\n'+text('assets/'+name)).join('\n\n')
const html = text('src/index.html')
  .replace('<link rel="stylesheet" href="game.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="game.js"></script>',()=>'<script>'+game+'</script>')
  .replace('</body>',()=>'<script type="text/plain" id="licenses">Babylon.js, Titan One and Nunito\n'+licenses+'</script>\n</body>')
writeFileSync('FlapRush-Offline.html',html)
