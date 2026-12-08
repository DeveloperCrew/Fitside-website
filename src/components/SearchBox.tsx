import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import useNavigate from "../hooks/useNavigate";
import { SearchIcon } from "./Icons";
import { useProducts } from "../context/ProductsContext";
import useEscapeKey from "../hooks/useEscapeKey";
import type { Product } from "../types";

const MAX_SUGGESTIONS = 4;

// words that rotate inside the empty search bar
const ROTATING_WORDS = ["T Shirt", "Shirt", "Hoodie", "Jacket"];
const ROTATE_EVERY_MS = 2200;
// Up to 4 different product names that START with what was typed (nothing typed -> nothing).
// To also match words inside a name ("hoodie" -> "Oversized Hoodie"), change the test to:
//   name.split(' ').some((w) => w.startsWith(q))
function getSuggestions(text: string, list: Product[]): Product[] {
  const q = text.trim().toLowerCase();
  if (!q) return [];
  const seen = new Set<string>();
  return list
    .filter((p) => {
      const name = p.name.toLowerCase();
      if (!name.startsWith(q) || seen.has(name)) return false;
      seen.add(name);
      return true;
    })
    .slice(0, MAX_SUGGESTIONS);
}

/**
 * Header search. Enter (or the magnifier) opens /collection?q=... with the matching products.
 * Clicking the bar opens an empty white box (room for 4 rows); typing fills it with suggestions.
 * `blur` (phones) also blurs the page behind the search; tapping the blur closes the search.
 */
interface SearchBoxProps {
  className?: string;
  autoFocus?: boolean;
  blur?: boolean;
  onDone?: () => void;
}

export default function SearchBox({
  className = "search",
  autoFocus = false,
  blur = false,
  onDone,
}: SearchBoxProps) {
  const navigate = useNavigate();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQuery = pathname === "/collection" ? params.get("q") || "" : "";

  const [value, setValue] = useState(urlQuery);
  useEffect(() => setValue(urlQuery), [urlQuery]);

  const [open, setOpen] = useState(autoFocus); // the white suggestion box
  const [active, setActive] = useState(-1); // keyboard-highlighted suggestion
  const ref = useRef<HTMLFormElement>(null);
  const listId = useId();
  const { products } = useProducts();
  const suggestions = getSuggestions(value, products);
  const [wordIndex, setWordIndex] = useState(0);
  useEffect(() => {
    if (value) return undefined;
    const id = setInterval(
      () => setWordIndex((i) => (i + 1) % ROTATING_WORDS.length),
      ROTATE_EVERY_MS,
    );
    return () => clearInterval(id);
  }, [value]);

  // close on Escape / a tap outside the search
  useEscapeKey(() => setOpen(false), open);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  const go = (text: string) => {
    const q = text.trim();
    setValue(text);
    setOpen(false);
    navigate(q ? `/collection?q=${encodeURIComponent(q)}` : "/collection");
    onDone?.();
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    go(value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault(); // a search field would otherwise clear itself (and reopen the box)
      setOpen(false);
      return;
    }
    if (!suggestions.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = suggestions.length;
      // cycles: none -> 1st -> ... -> last -> none
      setActive((i) =>
        e.key === "ArrowDown"
          ? i + 1 >= n
            ? -1
            : i + 1
          : i - 1 < -1
            ? n - 1
            : i - 1,
      );
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      go(suggestions[active].name);
    }
  };

  const typed = value.trim().length;
  // only show the panel when there is something to show (no empty white sheet)
  const showPanel = open && (suggestions.length > 0 || typed > 0);

  return (
    <form
      className={`${className}${showPanel ? " search--open" : ""}`}
      onSubmit={submit}
      role="search"
      ref={ref}
    >
      {blur && open && (
        <div
          className="search__backdrop"
          onClick={() => {
            setOpen(false);
            onDone?.();
          }}
          aria-hidden="true"
        />
      )}
      <button type="submit" className="search__btn" aria-label="Search">
        <SearchIcon />
      </button>
      <div className="search__field">
        {!value && (
          <span className="search__text">
            Search for{" "}
            <b className="search__word" key={ROTATING_WORDS[wordIndex]}>
              {ROTATING_WORDS[wordIndex]}
            </b>
          </span>
        )}
        <input
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          aria-label="Search products"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          autoFocus={autoFocus}
          autoComplete="off"
        />
      </div>

      {showPanel && (
        <div
          className="search__panel"
          id={listId}
          role="listbox"
          aria-label="Search suggestions"
        >
          {suggestions.map((p, i) => (
            <button
              type="button"
              key={p.name}
              role="option"
              aria-selected={i === active}
              className={`search__item ${i === active ? "is-active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(p.name)}
            >
              <SearchIcon size={14} />
              <span>
                <b>{p.name.slice(0, typed)}</b>
                {p.name.slice(typed)}
              </span>
            </button>
          ))}
          {typed > 0 && !suggestions.length && (
            <p className="search__empty">No matching products</p>
          )}
        </div>
      )}
    </form>
  );
}
