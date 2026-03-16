'use client';

import { useState } from 'react';
import { GroceryItem as GroceryItemType, IngredientCategory } from '@/types';

interface GroceryItemProps {
  item: GroceryItemType;
  onToggle: (id: string) => void;
  onEdit: (id: string, quantity: number) => void;
}

const categoryColors: Record<IngredientCategory, string> = {
  produce: 'bg-green-100 text-green-700',
  pantry: 'bg-amber-100 text-amber-700',
  dairy: 'bg-blue-100 text-blue-700',
  meat: 'bg-red-100 text-red-700',
  spices: 'bg-orange-100 text-orange-700',
  frozen: 'bg-cyan-100 text-cyan-700',
  other: 'bg-gray-100 text-gray-600',
};

export default function GroceryItem({ item, onToggle, onEdit }: GroceryItemProps) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(item.totalQuantity.toString());

  const handleEditSave = () => {
    const val = parseFloat(editValue);
    if (!isNaN(val) && val > 0) onEdit(item.id, val);
    setEditing(false);
  };

  // checked = on shopping list (normal); unchecked = already have (grayed out)
  return (
    <div className={`rounded-xl border transition-all ${
      item.checked ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-100 opacity-60'
    }`}>
      <div className="flex items-center gap-3 p-3">
        {/* Checkbox */}
        <button
          type="button"
          onClick={() => onToggle(item.id)}
          title={item.checked ? 'Mark as already have' : 'Add back to list'}
          className={`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
            item.checked ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 hover:border-emerald-400'
          }`}
        >
          {item.checked && (
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        {/* Name + category */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`font-medium text-sm ${item.checked ? 'text-gray-800' : 'line-through text-gray-400'}`}>
              {item.name}
            </span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ${categoryColors[item.category as IngredientCategory]}`}>
              {item.category}
            </span>
          </div>

          {item.recipeNames.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-gray-400 hover:text-gray-600 mt-0.5 text-left"
            >
              Used in {item.recipeNames.length} recipe{item.recipeNames.length !== 1 ? 's' : ''}
              <svg className={`inline ml-1 w-2.5 h-2.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          )}
        </div>

        {/* Quantity — prominent */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleEditSave}
                onKeyDown={(e) => e.key === 'Enter' && handleEditSave()}
                autoFocus
                className="w-16 text-sm border border-emerald-400 rounded px-1.5 py-0.5 text-right"
              />
              <span className="text-xs text-gray-500">{item.unit}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              title="Click to edit quantity"
              className="flex items-center gap-1 bg-gray-100 hover:bg-emerald-50 rounded-lg px-2 py-1 transition-colors"
            >
              <span className="text-sm font-bold text-gray-800">{item.totalQuantity}</span>
              <span className="text-xs text-gray-500">{item.unit}</span>
              <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-3 pt-0">
          <div className="border-t border-gray-100 pt-2 flex flex-wrap gap-1.5">
            {item.recipeNames.map((name, i) => (
              <span key={i} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">{name}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
