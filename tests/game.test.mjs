import test from 'node:test';import assert from 'node:assert/strict';import {Game} from '../src/game.mjs';
function commands(g){let seq=0;return(action,extra={})=>g.apply({action,client:'test',seq:seq++,...extra});}
test('game: 手元の回復操作が共通状態を更新',()=>{const g=new Game(),a=commands(g);a('damage');assert.equal(a('heal').hp,100);assert.equal(g.view().potions,2);});
test('game: 満タン／在庫なしで回復不可',()=>{const g=new Game(),a=commands(g);assert.throws(()=>a('heal'));for(let i=0;i<3;i++){a('damage');a('heal');}a('damage');assert.throws(()=>a('heal'));});
test('game: waypointと移動境界',()=>{const g=new Game(),a=commands(g);a('waypoint',{x:.8,y:.2});assert.equal(g.view().waypoint.y,.2);for(let i=0;i<100;i++)a('move',{dx:-1,dy:-1});assert.equal(g.view().x,0);assert.equal(g.view().y,0);});
test('game: 重複イベントを拒否',()=>{const g=new Game();const c={action:'damage',client:'one',seq:0};g.apply(c);assert.throws(()=>g.apply(c));assert.equal(g.view().hp,75);});
test('game: shieldとリセット',()=>{const g=new Game(),a=commands(g);a('shield');assert.equal(a('damage').hp,100);assert.equal(a('reset').shield,false);});
test('game: 不正イベントを拒否して状態維持',()=>{const g=new Game(),a=commands(g),before=g.view();for(const cmd of [()=>a('waypoint',{x:NaN,y:0}),()=>a('move',{dx:2,dy:0}),()=>a('shell')])assert.throws(cmd);assert.deepEqual(g.view(),before);});
test('game: 返却状態はコピー',()=>{const g=new Game();g.view().hp=0;assert.equal(g.view().hp,100);});
