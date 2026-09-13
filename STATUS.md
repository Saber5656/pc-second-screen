# 出荷時の状態 · PCゲームをGamePadの第二画面で操作する

基準日: 2026-09-12。実機完成率のような根拠のない割合は使わない。

## 実装したもの

- PC用キャンバスゲームとコンパニオン用マップ/回復UI
- サーバーでのHP・アイテム数・境界・重複操作の検証
- 2ページ間の状態同期API

## 未実装または未検証

- Moonlightでの第二ディスプレイ選択・フォーカス制御
- 実GamePadへのコンパニオン表示とタッチ確認
- 市販ゲームへのインベントリ連携（対象外）

## 検証した環境

Linux / Node v22.16.0 / Python 3.13.5。ホストCがあるものはGCC/Clang、WASMはclangのwasm32を使用。ランタイム第三者パッケージは取得していない。devkitPro SDK、Wii U、GamePad、XD-Y4800、Text Loader、実LLMモデルはこの環境にはない。

Node/Python/ホストCの結果は`verification/`のログを参照。完全な集計は一括パッケージの`VERIFICATION.md`。各個別ZIPはテストを単独実行できる。

ブラウザE2Eは成功を確認していない。プロジェクト01〜04で実ブラウザを起動して試したが、ページ遷移が`net::ERR_BLOCKED_BY_ADMINISTRATOR`で拒否された。05/06/08では同じ制約があるためブラウザE2Eを繰り返さなかった。管理設定を迂回していない。したがってUI操作・WebRTC映像・モバイル動作を検証済みとは呼ばない。

## 続きの記録

Codexは出荷時ログを残したまま、ローカルの実行結果を`LOCAL_RESULTS.md`と`verification/local-*`へ追加する。失敗は原因別に記録し、未検証部分をチェックリストのチェックだけで完成にしない。

## 最終出荷テストの集計

| 層 | 件数 | 結果 |
|---|---:|---|
| node | 12 | PASS |

`verification/cloud-summary.json`と各ログに記録。Cのassert数をNode/Pythonのテスト件数へ足していない。


## ローカル確認の追記（2026-09-12）

番号を外した独立リポジトリへ取り込み、既存のローカルテストを実行して合格。出荷時記録は維持した。詳細は[LOCAL_RESULTS.md](LOCAL_RESULTS.md)と[機械可読な結果](verification/local-summary.json)。ブラウザE2E・実機はNOT_RUN。

## ローカル確認の追記（2026-09-13）

操作/切断/複数画面についてコードレビューと切断シミュレーション（生ソケット強制切断）を実施したが、実機を待たず直せる重大な不具合は検出しなかった。既存挙動（複数画面の状態共有、切断時のサーバー継続、client/seqの重複拒否）をAPI統合テスト3件で新たに裏付け、`node --test`は15件中15件PASS（既存12件＋追加3件）。詳細は[LOCAL_RESULTS.md](LOCAL_RESULTS.md)。実GamePad/Moonlight-WiiU配信経路・フォーカス衝突の実機確認は引き続きNOT_RUN。


## 今回の最終到達点（2026-09-13）

Node 15件PASS。PCの内蔵ブラウザーで主要操作を確認済み。Wii U/GamePad/XD-Y4800を使った実機動作はNOT_RUN。詳細と最終ログはLOCAL_RESULTS.md。
