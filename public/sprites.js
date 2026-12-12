// =========================================================
// 8-Bit Pokémon Game Boy Color Pixel Sprites
// Girl with spectacles (facing right)
// Bearded boy with spectacles & slightly brown skin (facing left)
// Pastel 8-bit hearts
// =========================================================

const PIXEL_PALETTE = {
  '.': null,
  'K': '#3D2C4D', // Deep plum-charcoal outline (GBC pastel ink)
  'W': '#FFFFFF', // White / glass shine
  'G': '#2B2233', // Spectacles frame
  'L': '#DDF6FF', // Spectacles lens tint

  // Girl colors
  'H': '#4A2E2B', // Warm dark chestnut hair
  'h': '#6B443E', // Hair highlight
  'S': '#FFE0C8', // Light warm skin
  'B': '#FFA8BE', // Rosy cheek blush
  'D': '#FF8FB1', // Pastel pink dress/sweater
  'd': '#F06A94', // Dress shade
  'R': '#C8B6FF', // Lavender collar / ribbon
  'P': '#5C4B73', // Shoes

  // Boy colors (slightly brown skin + beard + spectacles)
  'M': '#C68642', // Slightly brown skin (warm medium-brown)
  'm': '#D89B5B', // Skin highlight
  'E': '#3A2520', // Beard & dark hair
  'e': '#52362F', // Hair highlight
  'T': '#8EE4D2', // Pastel mint hoodie
  't': '#5BC4B0', // Hoodie shade
  'J': '#7A89C2', // Pastel denim pants
  'j': '#5A68A0', // Denim shade

  // Heart colors
  '1': '#FF6B8B', // Coral pink
  '2': '#FF9EBB', // Pastel pink
  '3': '#C8B6FF', // Lavender
  '4': '#FFE066', // Butter gold
};

// 16x20 Girl with Spectacles (facing right) - Walk Frame 1
const GIRL_FRAME_1 = [
  '....KKKKKKKK....',
  '...KHHHHHHHHK...',
  '..KHHhHHHHhHHK..',
  '..KHHHHHHHHHHK..',
  '.KHHSSSSSSSSHHK.',
  '.KHSSSSSSSSSSHK.',
  '.KHSSKSSSSKSSHK.',
  '.KHSSKSSSSKSSHK.',
  '.KHHBSSSSSSBHHK.',
  '..KHHSSSSSSHHK..',
  '...KKRRRRRRKK...',
  '..KDDDDDDDDDDK..',
  '.KSDDDDDDDDDDSK.',
  '.KSDDdDDDDdDDSK.',
  '..KKDDDDDDDDKK..',
  '...KDDDDDDDDK...',
  '...KddddddddK...',
  '...KSSK..KSSK...',
  '..KPPPK...KPPK..',
  '..KKKK.....KK...',
];

// 16x20 Girl with Spectacles (facing right) - Walk Frame 2
const GIRL_FRAME_2 = [
  '....KKKKKKKK....',
  '...KHHHHHHHHK...',
  '..KHHhHHHHhHHK..',
  '..KHHHHHHHHHHK..',
  '.KHHSSSSSSSSHHK.',
  '.KHSSSSSSSSSSHK.',
  '.KHSSKSSSSKSSHK.',
  '.KHSSKSSSSKSSHK.',
  '.KHHBSSSSSSBHHK.',
  '..KHHSSSSSSHHK..',
  '...KKRRRRRRKK...',
  '..KDDDDDDDDDDK..',
  '..KDDDDDDDDDDK..',
  '.KSDDdDDDDdDDSK.',
  '..KKDDDDDDDDKK..',
  '...KDDDDDDDDK...',
  '...KddddddddK...',
  '....KSSKKSSK....',
  '...KPPK..KPPPK..',
  '...KK.....KKKK..',
];

// 16x20 Bearded Boy with Spectacles & Slightly Brown Skin (facing left) - Walk Frame 1
const BOY_FRAME_1 = [
  '....KKKKKKKK....',
  '...KEEEEEEEEK...',
  '..KEEeEEEEeEEK..',
  '..KEEEEEEEEEKK..',
  '..KEMMMMMMMMEK..',
  '..KMMMMMMMMMEK..',
  '..KMMKMMMMKMMK..',
  '..KMMKMMMMKMMK..',
  '..KEMmMMMMmMEK..',
  '..KEEEEEEEEEKK..',
  '...KKEEEEEEKK...',
  '..KTTTTTTTTTTK..',
  '.KMTTTTTTTTTTMK.',
  '.KMTtTTTTTTtTMK.',
  '..KKTTTTTTTTKK..',
  '...KJJJJJJJJK...',
  '...KJJjKKjJJK...',
  '...KJJJK.KJJJK..',
  '..KPPPK...KPPK..',
  '..KKKK.....KK...',
];

// 16x20 Bearded Boy with Spectacles & Slightly Brown Skin (facing left) - Walk Frame 2
const BOY_FRAME_2 = [
  '....KKKKKKKK....',
  '...KEEEEEEEEK...',
  '..KEEeEEEEeEEK..',
  '..KEEEEEEEEEKK..',
  '..KEMMMMMMMMEK..',
  '..KMMMMMMMMMEK..',
  '..KMMKMMMMKMMK..',
  '..KMMKMMMMKMMK..',
  '..KEMmMMMMmMEK..',
  '..KEEEEEEEEEKK..',
  '...KKEEEEEEKK...',
  '..KTTTTTTTTTTK..',
  '..KTTTTTTTTTTK..',
  '.KMTtTTTTTTtTMK.',
  '..KKTTTTTTTTKK..',
  '...KJJJJJJJJK...',
  '...KJJjKKjJJK...',
  '....KJJKKJJK....',
  '...KPPK..KPPPK..',
  '...KK.....KKKK..',
];

// 11x10 Pixel Heart
const HEART_GRID = [
  '..KKK...KKK..',
  '.K111K.K111K.',
  'K1W111K11111K',
  'K11111111111K',
  'K11111111111K',
  '.K111111111K.',
  '..K1111111K..',
  '...K11111K...',
  '....K111K....',
  '.....KKK.....',
];

function drawPixelGrid(canvas, grid, scale = 4, colorOverride = null) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const rows = grid.length;
  const cols = grid[0].length;
  const offsetX = Math.floor((canvas.width - cols * scale) / 2);
  const offsetY = Math.floor((canvas.height - rows * scale) / 2);

  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      let color = PIXEL_PALETTE[ch];
      if (colorOverride && ch === '1') {
        color = colorOverride;
      }
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale);
    }
  }
}

function createHeartDataURL(colorHex, scale = 3) {
  const c = document.createElement('canvas');
  c.width = HEART_GRID[0].length * scale;
  c.height = HEART_GRID.length * scale;
  drawPixelGrid(c, HEART_GRID, scale, colorHex);
  return c.toDataURL('image/png');
}

window.Sprites = {
  GIRL_FRAME_1,
  GIRL_FRAME_2,
  BOY_FRAME_1,
  BOY_FRAME_2,
  HEART_GRID,
  drawPixelGrid,
  createHeartDataURL,
};
