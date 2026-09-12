import {fileURLToPath} from 'node:url';import {makeServer,json,body,launch,isMain} from './http.mjs';import {Game} from './game.mjs';
export function createServer({token,tls}){const game=new Game();return makeServer({root:fileURLToPath(new URL('../public',import.meta.url)),token,tls,route:async({req,res,url})=>{if(url.pathname==='/api/state'&&req.method==='GET'){json(res,game.view());return true;}if(url.pathname==='/api/action'&&req.method==='POST'){json(res,game.apply(await body(req)));return true;}}});}
if(isMain(import.meta.url))await launch(createServer,4102);
