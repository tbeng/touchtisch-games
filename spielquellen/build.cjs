const fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// Airhockey and Mole Rush are standalone HTML files. Only Frost Rally needs bundling.
const id='Frost_Rally';
const physics=
 '/* OpenSlotCars, isghe/openslotcars @ f4fdfe3db68a574cab4c123b8da8e321b8510f14\n'+
 read('openslotcars/LICENSE')+'\n*/\n'+read('openslotcars/src/core/physics.js').replace(/^export /gm,'')+
 '\n'+read('slot-model.js')+'\n';
const js=read('tisch.js')+'\n'+physics+read(id+'.js')+'\nboot();';
new Function(js);
const title=js.match(/title:'([^']+)'/)[1];
const html='<!doctype html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta name="theme-color" content="#080e1e"><title>'+title+' · Pixelgold</title><style>*{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}html,body{margin:0;overflow:hidden;overscroll-behavior:none;background:#080e1e}canvas{display:block;width:100vw;height:100vh}</style></head><body><canvas aria-label="'+title+'"></canvas><script>\n'+js+'\n</script></body></html>\n';
fs.writeFileSync(path.join(__dirname,'..',id+'.html'),html);
