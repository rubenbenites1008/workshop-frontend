const TAG_PALETTE = [
  { backgroundColor: 'rgba(244, 114, 182, 0.12)', borderColor: 'rgba(244, 114, 182, 0.28)', color: '#f9a8d4' },
  { backgroundColor: 'rgba(96, 165, 250, 0.12)', borderColor: 'rgba(96, 165, 250, 0.28)', color: '#93c5fd' },
  { backgroundColor: 'rgba(52, 211, 153, 0.12)', borderColor: 'rgba(52, 211, 153, 0.28)', color: '#86efac' },
  { backgroundColor: 'rgba(251, 191, 36, 0.12)', borderColor: 'rgba(251, 191, 36, 0.28)', color: '#fde68a' },
  { backgroundColor: 'rgba(167, 139, 250, 0.12)', borderColor: 'rgba(167, 139, 250, 0.28)', color: '#c4b5fd' },
  { backgroundColor: 'rgba(45, 212, 191, 0.12)', borderColor: 'rgba(45, 212, 191, 0.28)', color: '#99f6e4' },
  { backgroundColor: 'rgba(251, 146, 60, 0.12)', borderColor: 'rgba(251, 146, 60, 0.28)', color: '#fed7aa' },
  { backgroundColor: 'rgba(190, 242, 100, 0.12)', borderColor: 'rgba(190, 242, 100, 0.28)', color: '#d9f99d' },
];

export function getTagStyle(tag: string) {
  const hash = Array.from(tag.toLowerCase()).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return {
    ...TAG_PALETTE[hash % TAG_PALETTE.length],
    backdropFilter: 'blur(10px)',
  };
}
