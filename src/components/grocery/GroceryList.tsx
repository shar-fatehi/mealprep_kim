'use client';

import { useState } from 'react';
import { GroceryItem as GroceryItemType, IngredientCategory } from '@/types';
import { PlanRecipeEntry } from '@/app/grocery/page';
import GroceryItemComponent from './GroceryItem';
import OrderModal from '../shared/OrderModal';

interface GroceryListProps {
  items: GroceryItemType[];
  planRecipes: PlanRecipeEntry[];
  onToggle: (id: string) => void;
  onEdit: (id: string, quantity: number) => void;
  onClearChecked: () => void;
  onShare: () => void;
  shareUrl?: string;
  isSharing?: boolean;
}

const categoryOrder: IngredientCategory[] = ['produce', 'meat', 'dairy', 'pantry', 'spices', 'frozen', 'other'];
const categoryLabels: Record<IngredientCategory, string> = {
  produce: 'Produce', pantry: 'Pantry', dairy: 'Dairy', meat: 'Meat & Seafood',
  spices: 'Spices', frozen: 'Frozen', other: 'Other',
};
const categoryEmojis: Record<IngredientCategory, string> = {
  produce: '🥬', pantry: '🥫', dairy: '🥛', meat: '🥩', spices: '🌶️', frozen: '❄️', other: '📦',
};

export default function GroceryList({ items, planRecipes, onToggle, onEdit, onClearChecked, onShare, shareUrl, isSharing }: GroceryListProps) {
  const [copied, setCopied] = useState(false);
  const [orderModal, setOrderModal] = useState<'doordash' | 'amazon' | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [activeTab, setActiveTab] = useState<'grocery' | 'recipes'>('grocery');

  const checkedCount = items.filter((i) => i.checked).length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0;

  const grouped: Partial<Record<IngredientCategory, GroceryItemType[]>> = {};
  for (const item of items) {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category]!.push(item);
  }

  const copyAsText = async () => {
    const text = items
      .filter((i) => i.checked)
      .map((i) => `- ${i.name}: ${i.totalQuantity} ${i.unit}`)
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportCSV = () => {
    const rows = [
      ['Name', 'Quantity', 'Unit', 'Category', 'Used In'],
      ...items.map((i) => [i.name, i.totalQuantity.toString(), i.unit, i.category, i.recipeNames.join('; ')]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    downloadBlob(csv, 'grocery-list.csv', 'text/csv');
  };

  const exportText = () => {
    const text = categoryOrder
      .filter((cat) => grouped[cat])
      .map((cat) => {
        const header = `=== ${categoryLabels[cat].toUpperCase()} ===`;
        const lines = grouped[cat]!.map((i) => `- ${i.name}: ${i.totalQuantity} ${i.unit}`);
        return [header, ...lines].join('\n');
      })
      .join('\n\n');
    downloadBlob(text, 'grocery-list.txt', 'text/plain');
  };

  const exportRecipeList = () => {
    const text = [
      '=== MEAL PLAN RECIPE LIST ===',
      '',
      ...planRecipes.map((r, i) =>
        `${i + 1}. ${r.title}\n   Appears: ${r.appearances.join(', ')}\n   Source: ${r.sourceName}${r.sourceUrl ? ' — ' + r.sourceUrl : ''}`
      ),
    ].join('\n');
    downloadBlob(text, 'recipe-list.txt', 'text/plain');
  };

  const exportRecipeCSV = () => {
    const rows = [
      ['Recipe', 'Appears In', 'Source', 'URL'],
      ...planRecipes.map((r) => [r.title, r.appearances.join('; '), r.sourceName, r.sourceUrl]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    downloadBlob(csv, 'recipe-list.csv', 'text/csv');
  };

  function downloadBlob(content: string, filename: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  const copyShareUrl = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-gray-100 p-1 rounded-xl">
        <button type="button" onClick={() => setActiveTab('grocery')}
          className={`flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors ${
            activeTab === 'grocery' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-800'
          }`}>
          🛒 Grocery List ({items.length})
        </button>
        <button type="button" onClick={() => setActiveTab('recipes')}
          className={`flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors ${
            activeTab === 'recipes' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-800'
          }`}>
          📋 Recipe List ({planRecipes.length})
        </button>
      </div>

      {activeTab === 'grocery' && (
        <>
          {/* Progress */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1.5">
              <span>{checkedCount} of {totalCount} items on list</span>
              <span className="font-medium text-emerald-600">{Math.round(progressPercent)}%</span>
            </div>
            <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="text-xs text-gray-400 mt-1">Uncheck items you already have at home</p>
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 mb-5 p-3 bg-gray-50 rounded-xl border border-gray-200">
            <button type="button" onClick={copyAsText}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
              {copied ? '✓ Copied!' : '📋 Copy'}
            </button>
            <button type="button" onClick={exportText}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
              ⬇ Export .txt
            </button>
            <button type="button" onClick={exportCSV}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
              ⬇ Export CSV
            </button>
            <button type="button" onClick={onShare} disabled={isSharing}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm disabled:opacity-50">
              🔗 {isSharing ? 'Sharing…' : 'Share Link'}
            </button>
            <button type="button" onClick={onClearChecked}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-white rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors shadow-sm ml-auto">
              ↩ Uncheck all
            </button>
          </div>

          {shareUrl && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-emerald-700 font-medium mb-0.5">Share link ready!</p>
                <p className="text-xs text-emerald-600 truncate">{shareUrl}</p>
              </div>
              <button type="button" onClick={copyShareUrl}
                className="text-xs font-medium px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap">
                {copiedShare ? 'Copied!' : 'Copy URL'}
              </button>
            </div>
          )}

          <div className="flex gap-3 mb-6">
            <button type="button" onClick={() => setOrderModal('doordash')}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white rounded-xl font-medium text-sm hover:bg-red-600 transition-colors">
              🛵 Order on DoorDash
            </button>
            <button type="button" onClick={() => setOrderModal('amazon')}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-orange-500 text-white rounded-xl font-medium text-sm hover:bg-orange-600 transition-colors">
              📦 Amazon Fresh
            </button>
          </div>

          <div className="flex flex-col gap-5">
            {categoryOrder
              .filter((cat) => grouped[cat] && grouped[cat]!.length > 0)
              .map((cat) => (
                <div key={cat}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-base">{categoryEmojis[cat]}</span>
                    <h3 className="font-semibold text-gray-700 text-sm">{categoryLabels[cat]}</h3>
                    <span className="text-xs text-gray-400">
                      {grouped[cat]!.filter((i) => i.checked).length}/{grouped[cat]!.length}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {grouped[cat]!.map((item) => (
                      <GroceryItemComponent key={item.id} item={item} onToggle={onToggle} onEdit={onEdit} />
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </>
      )}

      {activeTab === 'recipes' && (
        <>
          {/* Recipe list toolbar */}
          <div className="flex flex-wrap items-center gap-2 mb-5 p-3 bg-gray-50 rounded-xl border border-gray-200">
            <button type="button" onClick={exportRecipeList}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
              ⬇ Export .txt
            </button>
            <button type="button" onClick={exportRecipeCSV}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
              ⬇ Export CSV
            </button>
          </div>

          {planRecipes.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No recipes in your plan yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {planRecipes.map((r, i) => (
                <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 font-medium w-5">{i + 1}.</span>
                        {r.sourceUrl ? (
                          <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer"
                            className="font-semibold text-gray-900 hover:text-emerald-600 transition-colors text-sm">
                            {r.title} ↗
                          </a>
                        ) : (
                          <span className="font-semibold text-gray-900 text-sm">{r.title}</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1 ml-7">{r.sourceName}</p>
                    </div>
                  </div>
                  <div className="mt-2 ml-7 flex flex-wrap gap-1.5">
                    {r.appearances.map((a, j) => (
                      <span key={j} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">{a}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {orderModal && (
        <OrderModal isOpen={true} onClose={() => setOrderModal(null)} groceryItems={items} platform={orderModal} />
      )}
    </div>
  );
}
