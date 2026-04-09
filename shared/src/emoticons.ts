export interface Emoticon {
  code: string;
  name: string;
  filename: string;
  category: 'basic' | 'action' | 'special' | 'hidden';
}

// Yahoo Messenger emoticon codes → filenames
// Phase 1: ~20 most popular. Phase 2: full 96+ set.
export const EMOTICONS: Emoticon[] = [
  // Basic expressions
  { code: ':)',    name: 'Smile',         filename: 'smile.gif',        category: 'basic' },
  { code: ':(',    name: 'Sad',           filename: 'sad.gif',          category: 'basic' },
  { code: ':D',    name: 'Big Grin',      filename: 'biggrin.gif',      category: 'basic' },
  { code: ';)',    name: 'Winking',       filename: 'winking.gif',      category: 'basic' },
  { code: ':P',    name: 'Tongue',        filename: 'tongue.gif',       category: 'basic' },
  { code: ':O',    name: 'Surprised',     filename: 'surprised.gif',    category: 'basic' },
  { code: '8-)',   name: 'Cool',          filename: 'cool.gif',         category: 'basic' },
  { code: ':x',    name: 'Love Struck',   filename: 'lovestruck.gif',   category: 'basic' },
  { code: ':-*',   name: 'Kiss',          filename: 'kiss.gif',         category: 'basic' },
  { code: '=))',   name: 'ROTFL',         filename: 'rotfl.gif',        category: 'basic' },
  { code: 'X(',    name: 'Angry',         filename: 'angry.gif',        category: 'basic' },
  { code: ':((', name: 'Crying',        filename: 'crying.gif',       category: 'basic' },
  { code: '=((', name: 'Broken Heart',  filename: 'brokenheart.gif',  category: 'basic' },

  // Actions
  { code: '>:D<',  name: 'Big Hug',       filename: 'bighug.gif',       category: 'action' },
  { code: '\\:D/', name: 'Dancing',       filename: 'dancing.gif',      category: 'action' },
  { code: '=D>',   name: 'Applause',      filename: 'applause.gif',     category: 'action' },
  { code: ':-bd',  name: 'Thumbs Up',     filename: 'thumbsup.gif',     category: 'action' },
  { code: ':-q',   name: 'Thumbs Down',   filename: 'thumbsdown.gif',   category: 'action' },

  // Special
  { code: 'O:)',   name: 'Angel',         filename: 'angel.gif',        category: 'special' },
  { code: '>:)',   name: 'Devil',         filename: 'devil.gif',        category: 'special' },

  // Hidden (won't show in picker, only work when typed)
  { code: '@};-',  name: 'Rose',          filename: 'rose.gif',         category: 'hidden' },
  { code: '~O)',   name: 'Coffee',        filename: 'coffee.gif',       category: 'hidden' },
  { code: '\\m/',  name: 'Rock On',       filename: 'rockon.gif',       category: 'hidden' },
];

/**
 * Replace emoticon codes in text with <img> tags.
 * Sorts by code length descending to avoid partial matches.
 */
export function replaceEmoticons(text: string, assetBaseUrl: string): string {
  // Sort by code length descending to match longer codes first
  const sorted = [...EMOTICONS].sort((a, b) => b.code.length - a.code.length);

  let result = text;
  for (const emo of sorted) {
    const escaped = emo.code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'g');
    result = result.replace(
      regex,
      `<img src="${assetBaseUrl}/${emo.filename}" alt="${emo.name}" title="${emo.name}" class="emoticon" />`
    );
  }
  return result;
}

/**
 * Get visible emoticons (non-hidden) for the picker UI.
 */
export function getPickerEmoticons(): Emoticon[] {
  return EMOTICONS.filter(e => e.category !== 'hidden');
}
