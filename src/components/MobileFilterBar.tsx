import { useEffect, useRef, useState, type ReactNode } from "react";
import { SORT_OPTIONS } from "../lib/catalog";
import { colors, prices } from "../data/filters";
import { CheckIcon, SortIcon as SortSvg, PaletteIcon as PaletteSvg, WalletIcon as WalletSvg, FilterIcon as FilterSvg } from "./Icons";
import useEscapeKey from "../hooks/useEscapeKey";
import type { PriceRange } from "../types";

/* 15px bar icons come from src/assets/icons (sort, palette, wallet, filter) */
const SortIcon = () => <SortSvg color="#000" aria-hidden />;
const PaletteIcon = () => <PaletteSvg color="#000" aria-hidden />;
const WalletIcon = () => <WalletSvg color="#000" aria-hidden />;
const FilterHorizontalIcon = () => <FilterSvg color="#000" aria-hidden />;

// wording used in the phone design (the desktop dropdown keeps its own labels)
const SORT_LABELS: Record<string, string> = {
  latest: "What’s new",
  popular: "Popularity",
  price_asc: "Price - low to high",
  price_desc: "Price - high to low",
};
type PanelId = "sort" | "color" | "price";
const TITLES: Record<PanelId, string> = { sort: "Sort", color: "Color", price: "Price" };

/* ---------- price slider: one handle, ₹0 – ₹5000 (shows products up to the chosen price) ---------- */
const PRICE_MAX = 5000;
const PRICE_STEP = 100;
const snap = (v: number): number => Math.round(v / PRICE_STEP) * PRICE_STEP;

// current URL price keys -> the highest price they allow ("0-2000", or the sidebar's fixed ranges)
function maxFromKeys(keys: string[]): number {
  const ranges = keys
    .map((key): Pick<PriceRange, "min" | "max"> | null => {
      const preset = prices.find((r) => r.key === key);
      if (preset) return preset;
      const m = /^(\d+)-(\d+)$/.exec(key);
      return m ? { min: +m[1], max: +m[2] } : null;
    })
    .filter((r): r is Pick<PriceRange, "min" | "max"> => Boolean(r));
  if (!ranges.length) return PRICE_MAX;
  const hi = Math.max(...ranges.map((r) => r.max));
  return Math.max(
    PRICE_STEP,
    Math.min(snap(Number.isFinite(hi) ? hi : PRICE_MAX), PRICE_MAX),
  );
}

function PriceSlider({
  price,
  onPrice,
}: {
  price: string[];
  onPrice: (value: string[]) => void;
}) {
  const [hi, setHi] = useState(() => maxFromKeys(price));
  const first = useRef(true);

  // apply the price shortly after the finger stops moving
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const t = setTimeout(
      () => onPrice(hi === PRICE_MAX ? [] : [`0-${hi}`]),
      250,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hi]);

  return (
    <div className="mrange">
      <div className="mrange__values">
        <span className="mrange__value">
          ₹ 0 - ₹ {hi}
          {hi === PRICE_MAX ? "+" : ""}
        </span>
      </div>

      <div className="mrange__track">
        <div className="mrange__rail">
          <div
            className="mrange__fill"
            style={{ width: `${(hi / PRICE_MAX) * 100}%` }}
          />
        </div>
        <input
          type="range"
          className="mrange__input"
          min={0}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={hi}
          aria-label="Maximum price"
          onChange={(e) => setHi(Math.max(+e.target.value, PRICE_STEP))}
        />
      </div>

      <div className="mrange__scale" aria-hidden="true">
        <span>₹0</span>
        <span>₹{PRICE_MAX}</span>
      </div>

      {hi < PRICE_MAX && (
        <button
          type="button"
          className="mbar__reset"
          onClick={() => {
            setHi(PRICE_MAX);
            onPrice([]);
          }}
        >
          Reset
        </button>
      )}
    </div>
  );
}

/**
 * Phones only. Fixed (sticky) at the bottom of the screen: it never moves while scrolling,
 * including at the end of the product list.
 *   Sort / Color / Price open a card above the bar (they use the same URL options as the sidebar);
 *   Filter opens the full filter sheet. The card and the sheet never show together.
 */
interface MobileFilterBarProps {
  sort: string;
  onSort: (key: string) => void;
  color: string[];
  onColor: (value: string[]) => void;
  price: string[];
  onPrice: (value: string[]) => void;
  filtersOpen: boolean;
  onOpenFilters: () => void;
  onCloseFilters: () => void;
}

export default function MobileFilterBar({
  sort,
  onSort,
  color,
  onColor,
  price,
  onPrice,
  filtersOpen,
  onOpenFilters,
  onCloseFilters,
}: MobileFilterBarProps) {
  const [open, setOpen] = useState<PanelId | null>(null); // 'sort' | 'color' | 'price' | null
  const ref = useRef<HTMLDivElement>(null);

  // close the open card on outside tap / Escape
  useEscapeKey(() => setOpen(null), !!open);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  const toggleList = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const tab = (id: PanelId, label: string, active: boolean, children: ReactNode) => (
    <button
      key={id}
      type="button"
      className={`mbar__btn ${active ? "is-active" : ""} ${open === id ? "is-open" : ""}`}
      aria-haspopup="true"
      aria-expanded={open === id}
      onClick={() => {
        onCloseFilters(); // the Filter sheet and these cards never show together
        setOpen(open === id ? null : id);
      }}
    >
      {children}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="mbar">
      <div className={`mbar__float ${open ? "is-open" : ""}`} ref={ref}>
        {open && (
          <div
            className="mbar__panel"
            role="dialog"
            aria-label={`${TITLES[open]} options`}
          >
            <p className="mbar__title">{TITLES[open]}</p>

            {open === "sort" && (
              <ul
                className="mbar__list"
                role="listbox"
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map((o) => (
                  <li
                    key={o.key}
                    role="option"
                    aria-selected={o.key === sort}
                    className={o.key === sort ? "is-selected" : ""}
                    onClick={() => {
                      onSort(o.key);
                      setOpen(null);
                    }}
                  >
                    {SORT_LABELS[o.key] || o.label}
                    {o.key === sort && <CheckIcon aria-hidden="true" />}
                  </li>
                ))}
              </ul>
            )}

            {open === "color" && (
              <>
                <div className="mbar__chips">
                  {colors.map((c) => (
                    <button
                      type="button"
                      key={c.label}
                      aria-pressed={color.includes(c.label)}
                      className={`mbar__chip ${color.includes(c.label) ? "is-on" : ""}`}
                      onClick={() => onColor(toggleList(color, c.label))}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                {color.length > 0 && (
                  <button
                    type="button"
                    className="mbar__reset"
                    onClick={() => onColor([])}
                  >
                    Reset
                  </button>
                )}
              </>
            )}

            {open === "price" && (
              <PriceSlider price={price} onPrice={onPrice} />
            )}
          </div>
        )}

        <div className="mbar__bar">
          {tab("sort", "Sort", sort !== "latest", <SortIcon />)}
          {tab("color", "Color", color.length > 0, <PaletteIcon />)}
          {tab("price", "Price", price.length > 0, <WalletIcon />)}
          <span className="mbar__divider" aria-hidden="true" />
          <button
            type="button"
            className={`mbar__btn ${filtersOpen ? "is-open" : ""}`}
            aria-haspopup="true"
            aria-expanded={filtersOpen}
            onClick={() => {
              setOpen(null);
              if (filtersOpen) onCloseFilters();
              else onOpenFilters();
            }}
          >
            <FilterHorizontalIcon />
            <span>Filter</span>
          </button>
        </div>
      </div>
    </div>
  );
}
