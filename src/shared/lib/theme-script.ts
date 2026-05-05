const MEDIA_QUERY = "(prefers-color-scheme: dark)";

/**
 * Generates the blocking theme-init script string.
 * Kept in a plain (non-client) module so it can be called from the
 * root layout Server Component to inject a <script> before hydration,
 * preventing flash of unstyled / wrong-theme content.
 */
export function buildThemeScript(
  attribute: string,
  defaultTheme: string,
  enableSystem: boolean,
  storageKey: string,
): string {
  const applyClass =
    attribute === "class"
      ? "d.classList.remove('light','dark');d.classList.add(r);"
      : `d.setAttribute('${attribute}',r);`;

  return `(function(){
  var d=document.documentElement,t;
  try{t=localStorage.getItem('${storageKey}')}catch(e){}
  t=t||'${defaultTheme}';
  var r=t;
  if(t==='system'&&${String(enableSystem)}){
    r=window.matchMedia('${MEDIA_QUERY}').matches?'dark':'light';
  }
  ${applyClass}
  d.style.colorScheme=r;
})()`;
}
