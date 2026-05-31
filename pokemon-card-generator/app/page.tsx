'use client';

import { useState, useRef, ChangeEvent } from 'react';
import type { CardData, EnergyType, Move, Stage } from './types';

const ENERGY_TYPES: EnergyType[] = ['炎', '水', '草', '電', '超', '闘', '悪', '鋼', '無色', 'ドラゴン'];
const STAGES: Stage[] = ['たねポケモン', '1進化', '2進化'];

const ENERGY_COLORS: Record<EnergyType, string> = {
  炎: 'bg-red-500',
  水: 'bg-blue-500',
  草: 'bg-green-500',
  電: 'bg-yellow-400',
  超: 'bg-purple-500',
  闘: 'bg-orange-600',
  悪: 'bg-gray-700',
  鋼: 'bg-slate-400',
  無色: 'bg-gray-300',
  ドラゴン: 'bg-indigo-600',
};

const defaultCard: CardData = {
  name: 'タイキ・バイブス・ボンバー',
  hp: '250',
  type: '炎',
  weakness: '水×3',
  resistance: '-30',
  retreat: '無色2個',
  stage: 'たねポケモン',
  move1: {
    name: 'ファンキーなうごき',
    cost: '炎1個',
    damage: '40',
    effect: 'なし',
  },
  move2: {
    name: 'バイブスボンバーアタック',
    cost: '炎4個、無色2個',
    damage: '250',
    effect: 'なし',
  },
};

function InputField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
      />
    </div>
  );
}

function MoveSection({
  label,
  move,
  onChange,
}: {
  label: string;
  move: Move;
  onChange: (field: keyof Move, value: string) => void;
}) {
  return (
    <div className="border border-orange-200 rounded-xl p-4 bg-orange-50 space-y-3">
      <h3 className="text-xs font-bold text-orange-700 uppercase tracking-wide">{label}</h3>
      <div className="grid grid-cols-2 gap-3">
        <InputField label="技名" value={move.name} onChange={(v) => onChange('name', v)} placeholder="例：ファイアボール" />
        <InputField label="コスト" value={move.cost} onChange={(v) => onChange('cost', v)} placeholder="例：炎2個" />
        <InputField label="ダメージ" value={move.damage} onChange={(v) => onChange('damage', v)} placeholder="例：120" />
        <InputField label="効果" value={move.effect} onChange={(v) => onChange('effect', v)} placeholder="なし" />
      </div>
    </div>
  );
}

function buildPromptPreview(card: CardData): string {
  const move2Section = card.move2.name
    ? `\n\n技２名前：${card.move2.name}\n技２コスト：${card.move2.cost}\n技２ダメージ：${card.move2.damage}\n技２効果：${card.move2.effect || 'なし'}`
    : '';
  return `アップロードされた写真は、そのままなにも変えずに使ってください。

イメージはウルトラレアカードで、人物の背景は炎や爆発をイメージしてください。

この人物を最近のポケモンカード風にした画像を生成してください。

アスペクト比は横63× 縦88（例：716×1000ピクセル）

【カード仕様】
カード名：${card.name}
HP：${card.hp}
タイプ：${card.type}
じゃくてん：${card.weakness}
ていこうりょく：${card.resistance}
にげる：${card.retreat}
${card.stage}

技１名前：${card.move1.name}
技１コスト：${card.move1.cost}
技１ダメージ：${card.move1.damage}
技１効果：${card.move1.effect || 'なし'}${move2Section}`;
}

export default function PokemonCardGenerator() {
  const [card, setCard] = useState<CardData>(defaultCard);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState<string>('image/jpeg');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedMimeType(file.type);
    const reader = new FileReader();
    reader.onload = (ev) => setUploadedImage(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!uploadedImage) {
      setError('画像をアップロードしてください');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const base64 = uploadedImage.split(',')[1];
      const res = await fetch('/api/generate-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: uploadedMimeType, cardData: card }),
      });
      const data = await res.json() as { b64?: string; imageUrl?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Generation failed');
      if (data.b64) {
        setGeneratedImage(`data:image/png;base64,${data.b64}`);
      } else if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `${card.name}-pokemon-card.png`;
    a.click();
  };

  const updateCard = <K extends keyof CardData>(field: K, value: CardData[K]) => {
    setCard((prev) => ({ ...prev, [field]: value }));
  };

  const updateMove = (moveKey: 'move1' | 'move2', field: keyof Move, value: string) => {
    setCard((prev) => ({ ...prev, [moveKey]: { ...prev[moveKey], [field]: value } }));
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-orange-600 tracking-tight">
            ポケモンカードジェネレーター
          </h1>
          <p className="text-gray-500 text-sm mt-1">写真とカード情報を入力してAIでカードを生成</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Form */}
          <div className="space-y-5">
            {/* Image Upload */}
            <div
              className="border-2 border-dashed border-orange-300 rounded-2xl p-6 bg-white flex flex-col items-center justify-center cursor-pointer hover:border-orange-500 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadedImage ? (
                <div className="flex flex-col items-center gap-2">
                  <img src={uploadedImage} alt="アップロード画像" className="max-h-48 rounded-lg object-contain" />
                  <span className="text-xs text-gray-400">クリックして変更</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-400 py-4">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="font-medium text-sm">写真をアップロード</span>
                  <span className="text-xs">JPG / PNG / WebP</span>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>

            {/* Basic Info */}
            <div className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-gray-800">基本情報</h2>
              <div className="grid grid-cols-2 gap-3">
                <InputField label="カード名" value={card.name} onChange={(v) => updateCard('name', v)} placeholder="ポケモン名" />
                <InputField label="HP" value={card.hp} onChange={(v) => updateCard('hp', v)} placeholder="例：120" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600">タイプ</label>
                  <div className="flex items-center gap-2">
                    <span className={`w-3.5 h-3.5 rounded-full flex-shrink-0 ${ENERGY_COLORS[card.type]}`} />
                    <select
                      value={card.type}
                      onChange={(e) => updateCard('type', e.target.value as EnergyType)}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    >
                      {ENERGY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600">ステージ</label>
                  <select
                    value={card.stage}
                    onChange={(e) => updateCard('stage', e.target.value as Stage)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-gray-800">ステータス</h2>
              <div className="grid grid-cols-3 gap-3">
                <InputField label="じゃくてん" value={card.weakness} onChange={(v) => updateCard('weakness', v)} placeholder="例：水×2" />
                <InputField label="ていこうりょく" value={card.resistance} onChange={(v) => updateCard('resistance', v)} placeholder="例：-30" />
                <InputField label="にげる" value={card.retreat} onChange={(v) => updateCard('retreat', v)} placeholder="例：無色2個" />
              </div>
            </div>

            {/* Moves */}
            <MoveSection label="技 1" move={card.move1} onChange={(f, v) => updateMove('move1', f, v)} />
            <MoveSection label="技 2（任意）" move={card.move2} onChange={(f, v) => updateMove('move2', f, v)} />
          </div>

          {/* Right: Preview */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h2 className="text-sm font-bold text-gray-800 mb-4">生成されたカード</h2>

              {/* Preview area */}
              <div className="bg-gray-100 rounded-xl overflow-hidden" style={{ aspectRatio: '63/88' }}>
                <div className="w-full h-full flex items-center justify-center">
                  {isLoading ? (
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <div className="w-10 h-10 border-4 border-orange-300 border-t-orange-600 rounded-full animate-spin" />
                      <span className="text-sm font-medium">AIが生成中...</span>
                      <span className="text-xs text-center px-4 text-gray-400">30〜60秒かかります</span>
                    </div>
                  ) : generatedImage ? (
                    <img
                      src={generatedImage}
                      alt="生成されたポケモンカード"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-300">
                      <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm">ここにカードが表示されます</span>
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2">
                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !uploadedImage}
                  className="w-full py-3 px-4 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors text-sm"
                >
                  {isLoading ? '生成中...' : '✨ カードを生成する'}
                </button>
                {generatedImage && (
                  <button
                    onClick={handleDownload}
                    className="w-full py-3 px-4 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-xl transition-colors text-sm"
                  >
                    ⬇ ダウンロード
                  </button>
                )}
              </div>
            </div>

            {/* Prompt preview */}
            <details className="bg-white rounded-2xl shadow-sm">
              <summary className="text-sm font-bold text-gray-800 cursor-pointer select-none p-5">
                送信プロンプトを確認
              </summary>
              <div className="px-5 pb-5">
                <pre className="text-xs text-gray-500 whitespace-pre-wrap font-mono bg-gray-50 rounded-lg p-3 overflow-auto max-h-60">
                  {buildPromptPreview(card)}
                </pre>
              </div>
            </details>
          </div>
        </div>
      </div>
    </main>
  );
}
