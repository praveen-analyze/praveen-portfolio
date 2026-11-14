// Lets Node import src/data/*.js outside Vite: image imports resolve to their filename.
export async function load(url, context, next) {
  if (/\.(webp|png|jpe?g|svg)$/.test(url)) return { format: 'module', source: `export default ${JSON.stringify(url)}`, shortCircuit: true }
  return next(url, context)
}
