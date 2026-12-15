const STYLE = /\.(css)$/;
const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif|ico)$/;

export async function load(url, context, next) {
  const path = url.split('?', 1)[0];
  if (STYLE.test(path)) return { format: 'module', source: 'export default "";', shortCircuit: true };
  if (IMAGE.test(path)) return { format: 'module', source: `export default ${JSON.stringify(new URL(path).pathname)};`, shortCircuit: true };
  return next(url, context);
}
