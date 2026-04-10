export interface Emoticon {
  code: string;
  aliases?: string[];
  name: string;
  filename: string;
  category: 'basic' | 'action' | 'object' | 'hidden';
}

// Full Yahoo Messenger emoticon set — 119 emoticons
// Source: https://github.com/redphx/yahoo-messenger-emoticons-for-facebook
export const EMOTICONS: Emoticon[] = [
  // ===== Basic expressions =====
  { code: ':)',    aliases: [':-)'],                       name: 'Happy',          filename: '1.gif',   category: 'basic' },
  { code: ':(',    aliases: [':-('],                       name: 'Sad',            filename: '2.gif',   category: 'basic' },
  { code: ';)',    aliases: [';-)'],                       name: 'Winking',        filename: '3.gif',   category: 'basic' },
  { code: ':D',    aliases: [':-D'],                       name: 'Big Grin',       filename: '4.gif',   category: 'basic' },
  { code: ';;)',                                           name: 'Batting Eyelashes', filename: '5.gif', category: 'basic' },
  { code: ':-/',   aliases: [':-\\'],                      name: 'Confused',       filename: '7.gif',   category: 'basic' },
  { code: ':x',    aliases: [':-x'],                       name: 'Love Struck',    filename: '8.gif',   category: 'basic' },
  { code: ':\">',                                          name: 'Blushing',       filename: '9.gif',   category: 'basic' },
  { code: ':P',    aliases: [':-P'],                       name: 'Tongue',         filename: '10.gif',  category: 'basic' },
  { code: ':-*',   aliases: [':*'],                        name: 'Kiss',           filename: '11.gif',  category: 'basic' },
  { code: '=(',    aliases: ['=('],                        name: 'Broken Heart',   filename: '12.gif',  category: 'basic' },
  { code: ':O',    aliases: [':-O'],                       name: 'Surprised',      filename: '13.gif',  category: 'basic' },
  { code: 'X(',    aliases: ['X-('],                       name: 'Angry',          filename: '14.gif',  category: 'basic' },
  { code: ':>',    aliases: [':->'],                       name: 'Smug',           filename: '15.gif',  category: 'basic' },
  { code: 'B-)',   aliases: ['b-)'],                       name: 'Cool',           filename: '16.gif',  category: 'basic' },
  { code: ':-S',   aliases: [':-s'],                       name: 'Worried',        filename: '17.gif',  category: 'basic' },
  { code: '#:-S',  aliases: ['#:-s'],                      name: 'Whew!',          filename: '18.gif',  category: 'basic' },
  { code: '>:)',                                           name: 'Devil',          filename: '19.gif',  category: 'basic' },
  { code: ':((',                                           name: 'Crying',         filename: '20.gif',  category: 'basic' },
  { code: ':))',   aliases: [':-))'],                      name: 'Laughing',       filename: '21.gif',  category: 'basic' },
  { code: ':|',    aliases: [':-|'],                       name: 'Straight Face',  filename: '22.gif',  category: 'basic' },
  { code: '/:)',                                           name: 'Raised Eyebrow', filename: '23.gif',  category: 'basic' },
  { code: '=))',                                           name: 'ROTFL',          filename: '24.gif',  category: 'basic' },
  { code: 'O:-)',  aliases: ['o:-)', '0:-)'],              name: 'Angel',          filename: '25.gif',  category: 'basic' },
  { code: ':-B',   aliases: [':-b'],                       name: 'Nerd',           filename: '26.gif',  category: 'basic' },
  { code: '=;',                                            name: 'Talk to the Hand', filename: '27.gif', category: 'basic' },
  { code: 'I-)',   aliases: ['i-)', '|-)'],                name: 'Sleepy',         filename: '28.gif',  category: 'basic' },
  { code: '8-|',                                           name: 'Rolling Eyes',   filename: '29.gif',  category: 'basic' },
  { code: 'L-)',   aliases: ['l-)'],                       name: 'Loser',          filename: '30.gif',  category: 'basic' },
  { code: ':-&',                                           name: 'Sick',           filename: '31.gif',  category: 'basic' },
  { code: ':-$',                                           name: 'Don\'t Tell Anyone', filename: '32.gif', category: 'basic' },
  { code: '[-(',                                           name: 'Not Talking',    filename: '33.gif',  category: 'basic' },
  { code: ':o)',   aliases: [':O)'],                       name: 'Clown',          filename: '34.gif',  category: 'basic' },
  { code: '8-}',                                           name: 'Silly',          filename: '35.gif',  category: 'basic' },
  { code: '(:|',                                           name: 'Yawn',           filename: '37.gif',  category: 'basic' },
  { code: '=P~',   aliases: ['=p~'],                       name: 'Drooling',       filename: '38.gif',  category: 'basic' },
  { code: ':-?',                                           name: 'Thinking',       filename: '39.gif',  category: 'basic' },
  { code: '#-o',   aliases: ['#-O'],                       name: 'D\'oh!',         filename: '40.gif',  category: 'basic' },
  { code: ':-SS',  aliases: [':-ss'],                      name: 'Nail Biting',    filename: '42.gif',  category: 'basic' },
  { code: '@-)',                                           name: 'Hypnotized',     filename: '43.gif',  category: 'basic' },
  { code: ':^O',   aliases: [':^o'],                       name: 'Liar',           filename: '44.gif',  category: 'basic' },
  { code: ':-w',   aliases: [':-W'],                       name: 'Waiting',        filename: '45.gif',  category: 'basic' },
  { code: ':-<',                                           name: 'Sigh',           filename: '46.gif',  category: 'basic' },
  { code: '>:P',   aliases: ['>:p'],                       name: 'Phbbbbt',        filename: '47.gif',  category: 'basic' },
  { code: ':@)',                                           name: 'Pig',            filename: '49.gif',  category: 'basic' },
  { code: '3:-O',  aliases: ['3:-o'],                      name: 'Cow',            filename: '50.gif',  category: 'basic' },
  { code: ':(|)',                                          name: 'Monkey',         filename: '51.gif',  category: 'basic' },
  { code: ':-L',   aliases: [':-l'],                       name: 'Frustrated',     filename: '62.gif',  category: 'basic' },
  { code: ':-\"',                                          name: 'Whistling',      filename: '65.gif',  category: 'basic' },
  { code: 'b-(',   aliases: ['B-('],                       name: 'Feeling Beat Up', filename: '66.gif', category: 'basic' },
  { code: ':)]',                                           name: 'On the Phone',   filename: '100.gif', category: 'basic' },
  { code: ':-c',                                           name: 'Call Me',        filename: '101.gif', category: 'basic' },
  { code: '~x(',   aliases: ['~X('],                       name: 'At Wits End',    filename: '102.gif', category: 'basic' },
  { code: ':-h',                                           name: 'Wave',           filename: '103.gif', category: 'basic' },
  { code: ':-t',   aliases: [':-T'],                       name: 'Time Out',       filename: '104.gif', category: 'basic' },
  { code: '8->',                                           name: 'Day Dreaming',   filename: '105.gif', category: 'basic' },
  { code: ':-??',                                          name: 'I Don\'t Know',  filename: '106.gif', category: 'basic' },
  { code: '%-(',                                           name: 'Not Listening',  filename: '107.gif', category: 'basic' },
  { code: ':O3',   aliases: [':o3'],                       name: 'Puppy Dog Eyes', filename: '108.gif', category: 'basic' },
  { code: 'X_X',                                           name: 'I Don\'t Want to See', filename: '109.gif', category: 'basic' },
  { code: ':!!',                                           name: 'Hurry Up!',      filename: '110.gif', category: 'basic' },

  // ===== Action =====
  { code: '>:D<',  aliases: ['>:d<'],                      name: 'Big Hug',        filename: '6.gif',   category: 'action' },
  { code: '<:-P',  aliases: ['<:-p'],                      name: 'Party',          filename: '36.gif',  category: 'action' },
  { code: '=D>',   aliases: ['=d>'],                       name: 'Applause',       filename: '41.gif',  category: 'action' },
  { code: '<):)',                                          name: 'Cowboy',         filename: '48.gif',  category: 'action' },
  { code: '>-)',                                           name: 'Peace Sign',     filename: '61.gif',  category: 'action' },
  { code: '[-o<',  aliases: ['[-O<'],                      name: 'Praying',        filename: '63.gif',  category: 'action' },
  { code: '$-)',                                           name: 'Money Eyes',     filename: '64.gif',  category: 'action' },
  { code: ':)>-',                                          name: 'Peace',          filename: '67.gif',  category: 'action' },
  { code: '[-X',   aliases: ['[-x'],                       name: 'Shame on You',   filename: '68.gif',  category: 'action' },
  { code: '\\:D/', aliases: ['\\:d/'],                     name: 'Dancing',        filename: '69.gif',  category: 'action' },
  { code: '>:/',                                           name: 'Bring It On',    filename: '70.gif',  category: 'action' },
  { code: ';))',                                           name: 'Hee Hee',        filename: '71.gif',  category: 'action' },
  { code: 'o->',   aliases: ['O->'],                       name: 'Hiro',           filename: '72.gif',  category: 'action' },
  { code: 'o=>',   aliases: ['O=>'],                       name: 'Billy',          filename: '73.gif',  category: 'action' },
  { code: 'o-+',   aliases: ['O-+'],                       name: 'April',          filename: '74.gif',  category: 'action' },
  { code: '(%)',                                           name: 'Not Worth It',   filename: '75.gif',  category: 'action' },
  { code: ':-@',                                           name: 'Chatterbox',     filename: '76.gif',  category: 'action' },
  { code: '^:)^',                                          name: 'Not Worthy',     filename: '77.gif',  category: 'action' },
  { code: ':-j',   aliases: [':-J'],                       name: 'Oh Go On',       filename: '78.gif',  category: 'action' },
  { code: '(*)',                                           name: 'Star',           filename: '79.gif',  category: 'action' },
  { code: ':-bd',                                          name: 'Thumbs Up',      filename: '113.gif', category: 'action' },
  { code: ':-q',                                           name: 'Thumbs Down',    filename: '112.gif', category: 'action' },
  { code: '^#(^',                                          name: 'It Wasn\'t Me',  filename: '114.gif', category: 'action' },
  { code: ':bz',                                           name: 'Bee',            filename: '115.gif', category: 'action' },

  // ===== Object / Hidden =====
  { code: '~:>',                                           name: 'Chicken',        filename: '52.gif',  category: 'hidden' },
  { code: '@};-',                                          name: 'Rose',           filename: '53.gif',  category: 'hidden' },
  { code: '%%-',                                           name: 'Good Luck',      filename: '54.gif',  category: 'hidden' },
  { code: '**==',                                          name: 'Flag',           filename: '55.gif',  category: 'hidden' },
  { code: '(~~)',                                          name: 'Pumpkin',        filename: '56.gif',  category: 'hidden' },
  { code: '~o)',   aliases: ['~O)'],                       name: 'Coffee',         filename: '57.gif',  category: 'hidden' },
  { code: '*-:)',                                          name: 'Idea',           filename: '58.gif',  category: 'hidden' },
  { code: '8-X',   aliases: ['8-x'],                       name: 'Skull',          filename: '59.gif',  category: 'hidden' },
  { code: '=:)',                                           name: 'Bug',            filename: '60.gif',  category: 'hidden' },
  { code: '\\m/',                                          name: 'Rock On',        filename: '111.gif', category: 'hidden' },
  { code: ':ar!',  aliases: [':pirate:'],                  name: 'Pirate',         filename: 'pirate.gif', category: 'hidden' },
  { code: '[..]',  aliases: [':trans:'],                   name: 'Transformer',    filename: 'transformer.gif', category: 'hidden' },
  { code: '=((',                                           name: 'Broken Heart',   filename: '12.gif',  category: 'hidden' },

  // ===== Japanese/Extended hidden =====
  { code: '~^o^~', aliases: ['~^O^~'],                    name: 'Dancing (JP)',    filename: '120.gif', category: 'hidden' },
  { code: "'@^@|||",                                       name: 'Sweating (JP)',  filename: '121.gif', category: 'hidden' },
  { code: '[]---',                                         name: 'Tofu (JP)',      filename: '122.gif', category: 'hidden' },
  { code: '^o^||3', aliases: ['^O^||3'],                   name: 'Music (JP)',     filename: '123.gif', category: 'hidden' },
  { code: ':-(||>',                                        name: 'Ramen (JP)',     filename: '124.gif', category: 'hidden' },
  { code: "'+_+",                                          name: 'Dead (JP)',      filename: '125.gif', category: 'hidden' },
  { code: ':::^^:::',                                      name: 'Spider (JP)',    filename: '126.gif', category: 'hidden' },
  { code: 'o|^_^|o', aliases: ['O|^_^|O'],                name: 'Lantern (JP)',   filename: '127.gif', category: 'hidden' },
  { code: ':puke!', aliases: [':PUKE!'],                   name: 'Puke',           filename: '128.gif', category: 'hidden' },
  { code: 'o|\\~',  aliases: ['O|\\~'],                    name: 'Wave Flag',      filename: '129.gif', category: 'hidden' },
  { code: 'o|:-)',  aliases: ['O|:-)'],                    name: 'Salute',         filename: '130.gif', category: 'hidden' },
  { code: '[]==[]',                                        name: 'Cheers',         filename: '131.gif', category: 'hidden' },
  { code: ':-)/\\:-)',                                     name: 'High Five',      filename: '132.gif', category: 'hidden' },
  { code: ':(game)', aliases: [':(GAME)'],                 name: 'Game',           filename: '133.gif', category: 'hidden' },
  { code: "'@-@",                                          name: 'Glasses',        filename: '134.gif', category: 'hidden' },
  { code: ':->~~',                                         name: 'Fire Breathing', filename: '135.gif', category: 'hidden' },
  { code: '?@_@?',                                         name: 'Confused (JP)',  filename: '136.gif', category: 'hidden' },
  { code: ':(tv)', aliases: [':(TV)'],                     name: 'Watching TV',    filename: '137.gif', category: 'hidden' },
  { code: '&[]',                                           name: 'Presents',       filename: '138.gif', category: 'hidden' },
  { code: '%||:-{',                                        name: 'Uncle Sam',      filename: '139.gif', category: 'hidden' },
  { code: '%*-{',                                          name: 'Clown (hidden)', filename: '140.gif', category: 'hidden' },
  { code: ':(fight)', aliases: [':(FIGHT)'],               name: 'Fighting',       filename: '141.gif', category: 'hidden' },
];

// Build lookup maps for fast matching
const codeToEmoticon = new Map<string, Emoticon>();
for (const emo of EMOTICONS) {
  codeToEmoticon.set(emo.code, emo);
  if (emo.aliases) {
    for (const alias of emo.aliases) {
      codeToEmoticon.set(alias, emo);
    }
  }
}

// All codes sorted by length descending (match longer codes first)
const allCodesSorted = Array.from(codeToEmoticon.keys()).sort((a, b) => b.length - a.length);

// Pre-built regex
const escapedCodes = allCodesSorted.map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const emoticonRegex = new RegExp(escapedCodes.join('|'), 'g');

/**
 * Replace emoticon codes in text with <img> tags.
 */
export function replaceEmoticons(text: string, assetBaseUrl: string): string {
  return text.replace(emoticonRegex, (match) => {
    const emo = codeToEmoticon.get(match);
    if (!emo) return match;
    return `<img src="${assetBaseUrl}/${emo.filename}" alt="${emo.name}" title="${emo.code} ${emo.name}" class="emoticon" />`;
  });
}

/**
 * Get visible emoticons (non-hidden) for the picker UI.
 */
export function getPickerEmoticons(): Emoticon[] {
  return EMOTICONS.filter(e => e.category !== 'hidden');
}

/**
 * Get emoticons by category for categorized picker.
 */
export function getEmoticonsByCategory(): Record<string, Emoticon[]> {
  const result: Record<string, Emoticon[]> = {};
  for (const emo of EMOTICONS) {
    if (!result[emo.category]) result[emo.category] = [];
    result[emo.category].push(emo);
  }
  return result;
}
