import test from 'node:test';import assert from 'node:assert/strict';import net from 'node:net';import {createServer} from '../src/server.mjs';
const token='integration-test-secret-123456789';
async function boot(t){const s=await createServer({token});await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>{s.closeAllConnections();s.close();});const base=`http://127.0.0.1:${s.address().port}`;const port=s.address().port;const call=async(path,data,credential=token)=>{const r=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{Authorization:`Bearer ${credential}`,...(data===undefined?{}:{'Content-Type':'application/json'})},body:data===undefined?undefined:JSON.stringify(data)});return{status:r.status,contentType:r.headers.get('content-type'),bytes:Buffer.from(await r.arrayBuffer())};};call.port=port;return call;}
const decode=r=>JSON.parse(r.bytes.toString('utf8'));

test('integration: ゲームAPIへダメージ→回復→共有状態取得',async t=>{const call=await boot(t);assert.equal((await call('/api/state')).status,200);assert.equal(decode(await call('/api/action',{action:'damage',client:'game',seq:0})).hp,75);assert.equal(decode(await call('/api/action',{action:'heal',client:'pad',seq:0})).hp,100);assert.equal(decode(await call('/api/state')).potions,2);assert.equal((await call('/api/action',{action:'heal',client:'pad',seq:0})).status,409);});

test('integration: 複数画面(game/companion)は同一状態を共有する',async t=>{const call=await boot(t);
  // companionクライアントが目的地を指定し、gameクライアントの/api/stateに即座に反映されることを確認(2画面が別APIクライアントでも単一の正となるサーバー状態を見ている)
  assert.equal(decode(await call('/api/action',{action:'waypoint',client:'companion-screen',seq:0,x:.9,y:.1})).waypoint.x,.9);
  const seenFromGameScreen=decode(await call('/api/state'));
  assert.equal(seenFromGameScreen.waypoint.x,.9);assert.equal(seenFromGameScreen.waypoint.y,.1);
  // gameクライアントが移動し、companionクライアントのポーリングにも同じversionが見える
  const moved=decode(await call('/api/action',{action:'move',client:'game-screen',seq:0,dx:1,dy:0}));
  const seenFromCompanionScreen=decode(await call('/api/state'));
  assert.equal(seenFromCompanionScreen.version,moved.version);assert.equal(seenFromCompanionScreen.x,moved.x);
});

test('integration: 切断(接続の途中切れ)は状態を破損せず、他クライアントの操作を継続できる',async t=>{const call=await boot(t);
  // 生ソケットでContent-Lengthより短い本文を送った直後に切断し、サーバープロセスが例外で落ちないことを確認する
  await new Promise((resolveAbort)=>{
    const sock=net.connect(call.port,'127.0.0.1',()=>{
      const partial='{"action":"heal"';
      sock.write(`POST /api/action HTTP/1.1\r\nHost: 127.0.0.1:${call.port}\r\nAuthorization: Bearer ${token}\r\nContent-Type: application/json\r\nContent-Length: 500\r\n\r\n${partial}`);
      setTimeout(()=>{sock.destroy();resolveAbort();},80);
    });
    sock.on('error',()=>{});
  });
  // サーバーは生きており、別クライアント(もう片方の画面)の正常な操作を受け付ける
  assert.equal((await call('/api/state')).status,200);
  assert.equal(decode(await call('/api/action',{action:'damage',client:'other-screen',seq:0})).hp,75);
});

test('integration: 再送(reconnect)された同一client/seqは二重消費しない',async t=>{const call=await boot(t);
  const first=decode(await call('/api/action',{action:'damage',client:'reconnecting',seq:0}));assert.equal(first.hp,75);
  // ネットワーク再接続後にクライアントが同じseqで同じ操作を再送しても、拒否されHPは変化しない
  const retry=await call('/api/action',{action:'damage',client:'reconnecting',seq:0});assert.equal(retry.status,409);
  assert.equal((decode(await call('/api/state'))).hp,75);
});
