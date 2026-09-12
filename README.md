# PCゲームをGamePadの第二画面で操作する

ローカル管理名：`pc-second-screen`。取り込み元・復元用コミットは[ORIGIN.json](ORIGIN.json)、現在の検証結果は[LOCAL_RESULTS.md](LOCAL_RESULTS.md)を参照。

作成日: 2026-09-12 / 対象: Saberの所有機器 / 状態: **実機MVP未検証**

単なるPC画面ミラーリングを超え、ゲーム画面とインベントリ・地図UIを分離する。最初は所有する自作ゲームの明示APIで実現し、市販ゲームのメモリ改変を前提にしない。

## 今回作ったものと完成条件

| 区分 | 内容 |
|---|---|
| クラウド実装 | 権威サーバーを持つ小さなPCゲーム、別URLのコンパニオン画面、回復・シールド・地図の目的地指定、入力番号による重複排除。 |
| 実機MVPの完成条件 | TV/PCにはゲーム画面、実GamePadには別のコンパニオン画面を表示し、タッチ回復がゲームに反映される。 |
| 実行の証跡 | `verification/node-tests.tap`。総合結果は`STATUS.md`と`ACCEPTANCE.md` |

## 最初に動かす

このフォルダをカレントディレクトリにする。Nodeは22系以上、Pythonは3.10以上を想定し、検証した正確な版は`STATUS.md`に記録している。Windowsで`python`がない場合は環境に応じて`py -3`を使う。Cテストには別途GCC/Clangが必要。

```sh
node --version
npm test
npm start
```

ブラウザはターミナルに表示された`http://127.0.0.1:4102/#token=...`を開く。起動コマンドは待機するため、追加テストは別ターミナルで実行する。停止はCtrl+C。

2つの表示は`?view=game`と`?view=companion`。queryは`#token=...`より前に置く。片方でダメージ、もう片方で回復すると同じゲーム状態が更新される。

## 読む順番

`AGENTS.md` → `MVP_DESIGN.md` → `CODEX_TASKS.md` → `ACCEPTANCE.md`。`STATUS.md`は検証範囲、`SOURCES.md`は外部根拠、`DECISIONS.md`は採用理由を記録する。

## 共通の実行・セキュリティ条件

初期状態は`127.0.0.1`のみ。`npm start`がランダムなトークン入りURLを印字するので、そのURLを自分のブラウザで開く。`npm install`は不要。Node実装のランタイム外部依存は0件。ポート競合は`.env`のPORTで変更する。サーバー状態はメモリ上だけで、終了すると消える。

LAN公開が必要になるまでHOSTは変更しない。`.env.example`を`.env`へコピーし、`node --env-file=.env src/server.mjs`で起動できる。`LAB_TOKEN`は`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`で生成する。16文字以上をサーバーが要求するが、実用ではこのランダム64桁を使う。トークン付きURL・`.env`・`native/config.h`・私的なログを公開しない。

同一オリジン、Bearer認証、本文64KiB上限、一定のリクエスト上限、静的ファイルのパス制限を実装している。OS全体を守るセキュリティ境界の保証ではない。複数利用者・Internet公開・本番運用は対象外。TLS_CERTとTLS_KEYを両方指定するとHTTPSで起動するが、証明書の作成/信頼設定は自動で行わない。スマホからの画面取得等には信頼できるHTTPSを前提とする。

実機ファーム更新、NAND/bootへの書込み、カーネル/ドライバー変更、ファイアウォール無効化、SD上書き、秘密情報の送信を自動実行しない。必要な場合は対象・差分・復旧方法を示して人間の承認を得る。
