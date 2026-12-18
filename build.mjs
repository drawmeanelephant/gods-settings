import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const contents=path=>readFile(path,'utf8');
const result=await build({
  entryPoints:['src/app.jsx'],bundle:true,write:false,platform:'browser',target:'es2020',
  define:{'process.env.NODE_ENV':'"production"'},minify:true,legalComments:'inline'
});
const js=result.outputFiles[0].text.replace(/<\/script/ig,'<\\/script');
const css=await contents('src/style.css');
let notices='';
for (const lib of ['react','react-dom','scheduler','zod','@openuidev/lang-core','@openuidev/react-lang','@openuidev/observability','@openuidev/devtools']) {
  notices+='\n'+lib+'\n'+await contents('node_modules/'+lib+'/LICENSE');
}
const html=`<!doctype html>
<html lang="en" data-live="no">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:">
<title>God’s Settings Menu · HeavenOS 98</title>
<style>${css}</style></head>
<body><div id="root"></div><script>${js}</script></body>
<!-- Third party notices ${notices.replaceAll('--','—')} -->
</html>`;
await mkdir('dist',{recursive:true});
await writeFile('dist/index.html',html);
await writeFile('Gods-Settings-Menu.html',html);
// Node uses the same library definition to generate the live system prompt.
await build({entryPoints:['src/openui.jsx'],bundle:true,format:'esm',platform:'node',
  packages:'external',outfile:'dist/ui.mjs'});
