"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type CalleCatalogoOpcion = { id: string; nombre: string };

type Props = {
  id: string;
  value: string;
  onChange: (calleId: string) => void;
  calles: CalleCatalogoOpcion[];
  disabled?: boolean;
  placeholder?: string;
};

const MAX_ITEMS = 200;

export function ComboCallesCoyoacan({
  id,
  value,
  onChange,
  calles,
  disabled,
  placeholder = "Escribe para buscar calle…",
}: Props) {
  const listboxId = `${id}-listbox`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const blurTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selected = useMemo(() => calles.find((c) => c.id === value), [calles, value]);

  const normalizedQuery = query.trim().toLowerCase();
  const hayTextoParaFiltrar = normalizedQuery.length > 0;

  const filtered = useMemo(() => {
    if (!hayTextoParaFiltrar) {
      return [];
    }
    return calles
      .filter((c) => c.nombre.toLowerCase().includes(normalizedQuery))
      .slice(0, MAX_ITEMS);
  }, [calles, hayTextoParaFiltrar, normalizedQuery]);

  const totalCoincidencias = useMemo(() => {
    if (!hayTextoParaFiltrar) {
      return 0;
    }
    return calles.filter((c) => c.nombre.toLowerCase().includes(normalizedQuery)).length;
  }, [calles, hayTextoParaFiltrar, normalizedQuery]);

  const showMoreHint = open && hayTextoParaFiltrar && totalCoincidencias > MAX_ITEMS;
  const inputValue = open ? query : (selected?.nombre ?? "");

  const clearBlurTimeout = () => {
    if (blurTimeout.current) {
      clearTimeout(blurTimeout.current);
      blurTimeout.current = null;
    }
  };

  const restoreClosed = () => {
    setOpen(false);
    setQuery(selected?.nombre ?? "");
  };

  const onFocusInput = () => {
    if (disabled) {
      return;
    }
    clearBlurTimeout();
    setOpen(true);
    /* Al enfocar: si ya hay calle elegida, el texto sirve para seguir filtrando; si no, vacío para escribir desde cero. */
    setQuery(selected?.nombre ?? "");
  };

  const onBlurInput = () => {
    blurTimeout.current = setTimeout(() => {
      setOpen(false);
      const t = query.trim();
      if (t === "") {
        // Si el usuario dejó el campo vacío al perder foco, borrar selección
        onChange("");
        setQuery("");
        return;
      }
      const exact = calles.find((c) => c.nombre.toLowerCase() === t.toLowerCase());
      if (exact) {
        onChange(exact.id);
        setQuery(exact.nombre);
      } else {
        setQuery(selected?.nombre ?? "");
      }
    }, 150);
  };

  const handleInputChange = (v: string) => {
    setQuery(v);
    if (!v.trim()) {
      onChange("");
      return;
    }
    if (selected && v !== selected.nombre) {
      onChange("");
    }
  };

  const pick = (c: CalleCatalogoOpcion) => {
    clearBlurTimeout();
    onChange(c.id);
    setQuery(c.nombre);
    setOpen(false);
  };

  useEffect(() => () => clearBlurTimeout(), []);

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        autoComplete="off"
        disabled={disabled}
        value={inputValue}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={onFocusInput}
        onBlur={onBlurInput}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            clearBlurTimeout();
            restoreClosed();
            (e.target as HTMLInputElement).blur();
          }
        }}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-autocomplete="list"
        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none ring-emerald-600/20 transition focus:border-emerald-600 focus:ring-4 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />
      {open && !disabled ? (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
        >
          {!hayTextoParaFiltrar ? (
            <li className="px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400">
              Escribe letras para filtrar las calles del catálogo.
            </li>
          ) : filtered.length === 0 ? (
            <li className="px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400">Sin coincidencias con lo escrito.</li>
          ) : (
            filtered.map((c) => (
              <li key={c.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={c.id === value}
                  className="w-full px-3 py-2 text-left text-sm text-zinc-900 hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(c)}
                >
                  {c.nombre}
                </button>
              </li>
            ))
          )}
          {showMoreHint ? (
            <li className="px-3 py-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              Sigue escribiendo para acotar (hay más resultados)
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
