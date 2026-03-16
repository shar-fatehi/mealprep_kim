'use client';

import { useState } from 'react';
import { GroceryItem } from '@/types';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  groceryItems: GroceryItem[];
  platform: 'doordash' | 'amazon';
}

export default function OrderModal({ isOpen, onClose, groceryItems, platform }: OrderModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const platformName = platform === 'doordash' ? 'DoorDash' : 'Amazon Fresh';
  const platformUrl = platform === 'doordash' ? 'https://www.doordash.com/grocery' : 'https://www.amazon.com/alm/storefront';

  const uncheckedItems = groceryItems.filter((item) => !item.checked);

  const formattedList = uncheckedItems
    .map((item) => `• ${item.name} — ${item.totalQuantity} ${item.unit}`)
    .join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedList);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Order on {platformName}</h2>
            <p className="text-sm text-gray-500 mt-0.5">Integration coming soon</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
            <div className="flex gap-3">
              <span className="text-amber-500 text-xl">🔗</span>
              <div>
                <p className="text-amber-800 font-medium text-sm">Direct ordering integration coming soon</p>
                <p className="text-amber-700 text-sm mt-1">
                  In the meantime, copy your list below and paste it into {platformName}.
                </p>
                <a
                  href={platformUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-amber-800 font-medium text-sm mt-2 hover:underline"
                >
                  Open {platformName}
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-gray-700 text-sm">
                Your grocery list ({uncheckedItems.length} items)
              </p>
              <button
                onClick={handleCopy}
                className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                  copied
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {copied ? 'Copied!' : 'Copy All'}
              </button>
            </div>
            <pre className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap font-mono leading-relaxed border border-gray-200 max-h-64 overflow-y-auto">
              {formattedList || 'No items remaining'}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
