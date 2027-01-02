// Clips as data URIs, for the one-file build.
export default import.meta.glob<string>('./voice/*.mp3', { eager: true, query: '?inline', import: 'default' });
