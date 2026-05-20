# プロバイダ有効化手順

新しいプロバイダを追加・再有効化するときは、この手順を上から順に実施すること。

---

## 前提チェック（有効化前に必ず確認）

1. **robots.txt を確認し `legal/` に保存**
   ```
   curl https://<provider-domain>/robots.txt
   ```
   → 内容を `legal/robots-<id>.txt` に貼り付けて commit。  
   スクレイピング対象パスが `Disallow` されていないこと。

2. **利用規約にスクレイピング禁止条項がないか確認**  
   → 禁止条項があれば有効化しない。事業者にAPI提供を打診すること（`legal/contact-template-ja.md` を参照）。

3. **Cloudflare バイパスを使わないこと**  
   標準 `fetch` + 正規 User-Agent でブロックされる場合は、有効化せず事業者と交渉する。  
   TLS フィンガープリント偽装・ヘッドレスブラウザ迂回は法的リスク（偽計業務妨害罪）のため禁止。

---

## 有効化手順

### 1. `src/lib/providers/index.ts` のコメントを外す

```ts
// 以下2行のコメントを外す
import { StudioAxProvider } from "./studioax"
// ↓
new StudioAxProvider(),
```

各プロバイダのコメントの対応：

| プロバイダ | import | PROVIDERS配列 | 備考 |
|-----------|--------|--------------|------|
| Studio AX | `StudioAxProvider` | `new StudioAxProvider()` | robots.txt 要確認 |
| Alleyoop  | `AlleyoopProvider` | `new AlleyoopProvider()`  | robots.txt 要確認 |
| Sprout    | `SproutProvider`   | `new SproutProvider()`    | Cloudflare でブロックされる可能性あり |
| BUZZ      | `BuzzProvider`     | `new BuzzProvider()`      | Cloudflare WAF ブロック中。バイパス不可 |

### 2. `src/app/about/page.tsx` の PROVIDERS 配列を更新

対応するプロバイダのコメントを外してユーザーに表示する。

### 3. `src/app/layout.tsx` のメタ description に追加（任意）

```ts
description: "...Studio AX・Alleyoop・Studio1000ほか...",
```

### 4. 動作確認

```bash
npx tsc --noEmit
npm run dev
# ブラウザで /api/availability?date=<今日> を開いてプロバイダのvenueが含まれるか確認
# サーバーログで [access] provider=<id> status=ok が出ることを確認
```

### 5. 事業者への連絡（推奨）

有効化後、`legal/contact-template-ja.md` のテンプレートでスタジオ運営者に連絡し、  
掲載の了承を得ること（既に了承済みならスキップ可）。

### 6. `legal/README.md` の Last Checked 日付を更新

```md
| Studio AX | ... | 2026-XX-XX |
```

### 7. commit & push

```bash
git add -A
git commit -m "feat: <provider名> プロバイダを有効化"
git push -u origin <branch>
```

---

## 停止手順（オプトアウト対応など）

事業者から掲載停止依頼が来た場合：

1. `src/lib/providers/index.ts` の該当 import と `new XXX()` をコメントアウト
2. `src/app/about/page.tsx` の PROVIDERS 配列から該当エントリをコメントアウト
3. `npx tsc --noEmit` → commit → push → デプロイ
4. 依頼者にメールで完了を報告（目安: 翌営業日以内）
