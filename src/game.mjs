import {object,choice,number,integer} from './validation.mjs';import {HttpError} from './http.mjs';
export function initial(){return {version:0,x:.25,y:.5,hp:100,potions:3,shield:false,waypoint:{x:.75,y:.5},score:0};}
export class Game{
 constructor(){this.state=initial();this.sequences=new Map();}
 view(){return structuredClone(this.state);}
 apply(raw){object(raw);const action=choice(raw.action,'action',['move','heal','shield','waypoint','damage','reset']);const client=raw.client;if(typeof client!=='string'||!/^[a-zA-Z0-9_-]{1,48}$/.test(client))throw new HttpError(400,'clientが不正です');const seq=integer(raw.seq,'seq',0,Number.MAX_SAFE_INTEGER);if(seq<=(this.sequences.get(client)??-1))throw new HttpError(409,'古い／重複した操作です');
 let next=this.view();if(action==='move'){const dx=number(raw.dx,'dx',-1,1),dy=number(raw.dy,'dy',-1,1);next.x=Math.max(0,Math.min(1,next.x+dx*.025));next.y=Math.max(0,Math.min(1,next.y+dy*.025));if(next.x>.4&&next.x<.6&&next.y>.3&&next.y<.7&&!next.shield)next.hp=Math.max(0,next.hp-2);if(Math.hypot(next.x-next.waypoint.x,next.y-next.waypoint.y)<.06)next.score++;}
 if(action==='waypoint')next.waypoint={x:number(raw.x,'x',0,1),y:number(raw.y,'y',0,1)};
 if(action==='heal'){if(!next.potions)throw new HttpError(409,'回復薬がありません');if(next.hp===100)throw new HttpError(409,'HPは最大です');next.potions--;next.hp=Math.min(100,next.hp+35);}
 if(action==='shield')next.shield=!next.shield;if(action==='damage'&&!next.shield)next.hp=Math.max(0,next.hp-25);if(action==='reset')next=initial();next.version=this.state.version+1;this.state=next;this.sequences.set(client,seq);if(this.sequences.size>256)this.sequences.delete(this.sequences.keys().next().value);return this.view();
 }
}
