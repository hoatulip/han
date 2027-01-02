// Clips as separate files, fetched one at a time when they are needed.
export default import.meta.glob<string>('./voice/*.mp3', { eager: true, query: '?url&no-inline', import: 'default' });
