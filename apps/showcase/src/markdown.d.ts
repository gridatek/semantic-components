/** A Markdown file's text: `import text from './x.md' with { loader: 'text' }`. */
declare module '*.md' {
  const text: string;
  export default text;
}
