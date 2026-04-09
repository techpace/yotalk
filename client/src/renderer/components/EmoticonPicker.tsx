import React from 'react';
import { getPickerEmoticons, Emoticon } from '@yotalk/shared';

interface Props {
  onSelect: (code: string) => void;
  onClose: () => void;
}

export function EmoticonPicker({ onSelect, onClose }: Props) {
  const emoticons = getPickerEmoticons();

  return (
    <div className="absolute bottom-full mb-2 left-0 bg-yo-surface rounded-lg shadow-xl border border-yo-bg p-2 z-50">
      <div className="grid grid-cols-7 gap-1 max-h-48 overflow-y-auto">
        {emoticons.map((emo) => (
          <button
            key={emo.code}
            onClick={() => {
              onSelect(emo.code);
              onClose();
            }}
            className="w-8 h-8 flex items-center justify-center hover:bg-yo-bg-light rounded text-sm"
            title={`${emo.name} ${emo.code}`}
          >
            {/* Show code as text until GIF assets are added */}
            <span className="text-[10px] leading-tight text-center">{emo.code}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
