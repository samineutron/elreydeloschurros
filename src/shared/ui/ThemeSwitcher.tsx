import { useEffect, useState } from 'preact/hooks';
import { Palette } from 'lucide-preact';

export type BrandTheme = 'mostaza' | 'cafe' | 'crema';

const THEMES: { id: BrandTheme; label: string }[] = [
  { id: 'mostaza', label: 'Mostaza' },
  { id: 'cafe', label: 'Café' },
  { id: 'crema', label: 'Crema' },
];

const STORAGE_KEY = 'rey-churros-theme';

export default function ThemeSwitcher() {
  const [active, setActive] = useState<BrandTheme>('mostaza');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as BrandTheme | null;
    const current =
      saved || (document.documentElement.getAttribute('data-theme') as BrandTheme) || 'mostaza';
    setActive(current);
  }, []);

  const selectTheme = (theme: BrandTheme) => {
    setActive(theme);
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
  };

  return (
    <div
      role="group"
      aria-label="Cambiar paleta de colores"
      class="inline-flex items-center gap-1 rounded-[var(--control-radius)] border-[2.5px] border-border-strong bg-surface-alt p-1 shadow-[2px_2px_0px_var(--shadow-hard)]"
    >
      <span class="px-1.5 text-accent" aria-hidden="true">
        <Palette size={15} />
      </span>
      {THEMES.map((item) => {
        const isCurrent = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => selectTheme(item.id)}
            aria-pressed={isCurrent}
            class={`min-h-[36px] min-w-[44px] cursor-pointer rounded-[7px] px-2.5 font-mono text-xs font-bold transition-colors ${
              isCurrent
                ? 'bg-accent text-on-accent'
                : 'text-accent hover:bg-primary/25'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
