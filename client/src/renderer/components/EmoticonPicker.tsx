import React, { useState } from 'react';
import { getEmoticonsByCategory, Emoticon } from '@yotalk/shared';

const EMOTICON_ASSET_URL = '/assets/emoticons';

const CATEGORY_LABELS: Record<string, string> = {
  basic: 'Expressions',
  action: 'Actions',
  hidden: 'Hidden',
};

interface Props {
  onSelect: (code: string) => void;
  onClose: () => void;
}

export function EmoticonPicker({ onSelect, onClose }: Props) {
  const byCategory = getEmoticonsByCategory();
  const categories = ['basic', 'action'] as const; // hidden not shown in picker
  const [activeCategory, setActiveCategory] = useState<string>('basic');

  const emoticons = byCategory[activeCategory] || [];

  return (
    <div className="absolute bottom-full mb-2 left-0 bg-yo-surface rounded-lg shadow-xl border border-yo-bg z-50 w-72">
      {/* Category tabs */}
      <div className="flex border-b border-yo-bg">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`flex-1 text-[10px] py-1.5 transition-colors ${
              activeCategory === cat
                ? 'text-yo-accent border-b-2 border-yo-accent'
                : 'text-yo-text-muted hover:text-yo-text'
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Emoticon grid */}
      <div className="grid grid-cols-8 gap-0.5 p-2 max-h-52 overflow-y-auto">
        {emoticons.map((emo) => (
          <button
            key={emo.code}
            onClick={() => {
              onSelect(emo.code);
              onClose();
            }}
            className="w-8 h-8 flex items-center justify-center hover:bg-yo-bg-light rounded"
            title={`${emo.name} ${emo.code}`}
          >
            <img
              src={`${EMOTICON_ASSET_URL}/${emo.filename}`}
              alt={emo.name}
              className="w-[18px] h-[18px]"
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
