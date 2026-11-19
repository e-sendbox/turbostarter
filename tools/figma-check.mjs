const token = process.env.FIGMA_TOKEN?.trim();
const fileKey = process.env.FIGMA_FILE_KEY?.trim();

const missing = [
  ['FIGMA_TOKEN', token],
  ['FIGMA_FILE_KEY', fileKey],
].filter(([, value]) => !value);

if (missing.length > 0) {
  console.error('Стоп: нет доступа к Figma.');
  console.error(`Не задано: ${missing.map(([name]) => name).join(', ')}`);
  console.error('');
  console.error('Задай переменные в терминале и перезапусти opencode:');
  console.error('  export FIGMA_TOKEN=...');
  console.error('  export FIGMA_FILE_KEY=...');
  console.error('  opencode');
  process.exit(1);
}

console.log('ok: FIGMA_TOKEN задан');
console.log('ok: FIGMA_FILE_KEY задан');
