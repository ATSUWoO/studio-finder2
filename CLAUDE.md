@AGENTS.md

タスクが終わるごとに git commit してから次へ

実装タスクは `task.md` を参照する。完了したらチェックボックスを更新する。

タスクが終わるたびにテストして表示やロジックに問題ないか確認する。最低でも以下を実施：
- `npx tsc --noEmit` で型エラーなし
- `npm run lint` がパス（設定があれば）
- 変更箇所の UI を実際に操作して表示崩れ・操作不能・想定外挙動がないか目視確認
- 影響しそうな既存機能（フィルタ・地図連動・タブ切替など）にリグレッションが出ていないか確認
- 検出した問題は次タスクに進む前に修正

指示を受けて不具合が生じたときは、同じミスを繰り返さないように原因と対応策をこのファイル下部の「過去の不具合と対策」セクションに追記する。

## プロバイダの有効化・停止

プロバイダを有効化・再有効化するときは必ず `docs/ENABLE_PROVIDER.md` を参照すること。
robots.txt 確認・利用規約確認・Cloudflare バイパス禁止など、法的チェックが含まれる。

## UI/UX 品質チェック

実装のたびに以下の観点でも確認する：
- 操作が直感的か（迷わずタップ・クリックできるか）
- モバイル幅（375px）で文字・ボタンが窮屈でないか
- 最頻ユースケース（今日の空き検索・エリア絞り込み）が最小タップ数で達成できるか
- フィルタ状態が視覚的に明確か（ON/OFF が一目でわかるか）
- 不必要な情報で画面が埋まっていないか（Progressive Disclosure を意識）

## 過去の不具合と対策

### Studio1000 が検索結果に全く出ない（2026-05）
- **原因**: `src/lib/providers/studio1000.ts` の `isOsaka()` 最終行で `room.studio.id` を裸でアクセスしていた。API が `studio: null` の部屋を 1 件でも返すと `TypeError: Cannot read properties of null (reading 'id')` でプロバイダー全体が reject。`Promise.allSettled` に拾われて Studio1000 が丸ごと消える。
- **対策**: 外部 API レスポンスは欠損があり得る前提で、optional chaining + デフォルト値で防御する（`room.studio?.id ?? -1`）。`/api/availability` のレスポンスに `errors[]` を含めて UI 側から原因が見えるようにした。

### Leaflet クラスタリング追加後、地図にピンが表示されない（race condition）
- **原因**: マップ初期化は async (`Promise.all([import("leaflet"), ...])`) なのに、マーカー追加の useEffect は `if (!mapRef.current) return` で早期離脱。venues データが先に到着すると一度抜けた後、deps が変わらず再実行されず、ピンが永遠に追加されない。
- **対策**: `mapReady` という useState フラグを導入し、マップ初期化完了時にセット。マーカー追加・選択 effect の deps に含めて、マップ準備完了後に再実行されるようにする。

### Next.js (Turbopack) + leaflet.markercluster で地図が表示されない
- **原因①**: Leaflet 1.9.4 の UMD は Turbopack/webpack の CJS モード（`factory(exports)`）では `window.L` を一切設定しない。leaflet.markercluster の factory は `L` を bare グローバル変数として参照し strict mode で書き込む。`window.L` が未設定のまま markercluster を import すると TypeError → サイレント失敗。また、`leaflet/dist/leaflet.css` が未インポートだと JS は動くが地図が真っ白になる。
- **原因②（React Strict Mode）**: markercluster の factory は **モジュールキャッシュにより1回しか実行されない**。Strict Mode では doInit() が2回走るため、2回目は新しいスプレッドオブジェクトを `window.L` にセットするが、markercluster の factory が再実行されず `markerClusterGroup` が undefined → TypeError → 地図が表示されない。
- **対策**: `leaflet/dist/leaflet.css` をインポート追加。`loadLeaflet()` をモジュールスコープの Promise シングルトンとして定義し、Leaflet と markercluster のロードを1回だけ行う。`doInit()` 内では `await loadLeaflet()` で同じ結果を再利用し、`L.markerClusterGroup(options)` で呼ぶ。

