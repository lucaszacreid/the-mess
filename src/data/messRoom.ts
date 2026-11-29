// The Mess Room: the space available to hire. Only confirmed details go here.
// Photos live in public/mess-room/ (made by scripts/gen-mess-room.mjs at 800 and 1400px wide).
export const messRoom = {
  photos: [
    { name: 'room', alt: 'The Mess Room: dark panelled walls, a painted frieze, crystal chandelier and stained-glass windows, with velvet armchairs by a candlelit stone fireplace' },
    { name: 'fireplace', alt: 'Two velvet armchairs either side of the stone fireplace, filled with candles, beneath a landscape painting and brass wall lights' },
    { name: 'detail', alt: 'Steel coffee table with a brass tray, candle, glass cloche and THE MESS matches, by the candlelit fireplace' },
    { name: 'length', alt: 'The length of the Mess Room, from the doorway to the fireplace, under a crystal chandelier' },
    { name: 'windows', alt: 'Two tall stained-glass windows with coats of arms, looking out over the trees, flanked by painted vases' },
  ],
  width: 1500,
  height: 2000,
  // Spaces that can be hired (value is used in links: /mess-room/?space=wellness-room#enquire)
  spaces: [
    { value: 'mess-room', label: 'The Mess Room' },
    { value: 'wellness-room', label: 'The Wellness Room' },
    { value: 'cafe-evening', label: 'The café (evenings)' },
    { value: 'not-sure', label: 'Not sure yet' },
  ],
  uses: ['Private event', 'Workshop or class', 'Photo or film shoot', 'Meeting', 'Pop-up', 'Other'],
};
