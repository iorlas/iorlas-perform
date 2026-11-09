// A scene carries a complete world snapshot, making style edits part of its cache key.
import {readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
export const WORLD_FILE=fileURLToPath(new URL('../../world.json',import.meta.url));
function merge(a,b){const out=structuredClone(a);for(const[k,v]of Object.entries(b||{}))out[k]=v&&typeof v==='object'&&!Array.isArray(v)?merge(out[k]||{},v):v;return out}
export function resolveWorld(selection){
 const base=JSON.parse(readFileSync(WORLD_FILE,'utf8'));
 const world=typeof selection==='object'&&selection?merge(base,selection):base;
 const id=typeof selection==='string'?selection:world.world_id;
 if(id)world.world_id=id;
 world.default_style=world.worlds?.[id]?.default_style||world.default_style;
 if(!world.styles?.[world.default_style])throw Error('unknown world default style: '+world.default_style);
 return world;
}
