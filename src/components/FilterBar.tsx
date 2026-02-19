"use client";

import { useState, useRef, useEffect } from "react";
import { Filter, X, ChevronDown, Check } from "lucide-react";
import type { FilterState } from "../lib/types";

interface Props {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  availableRegions: string[];
  availableServices: string[];
  availableAccounts: Array<{ value: string; label: string }>;
  availableTagKeys: string[];
  availableTagValues: string[];
  onTagKeyChange: (key: string | null) => void;
  dark: boolean;
}

interface MultiSelectProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  dark: boolean;
  activeColor?: string;
}

function MultiSelect({ label, options, selected, onChange, dark, activeColor }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((s) => s !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const count = selected.length;
  const btnActive = activeColor || "bg-indigo-600 border-indigo-600";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
          count > 0
            ? `${btnActive} text-white`
            : dark
            ? "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
            : "bg-white border-slate-200 text-slate-600 hover:text-slate-800"
        }`}
      >
        {label}
        {count > 0 && (
          <span className="bg-white/20 text-white rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none">
            {count}
          </span>
        )}
        <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && options.length > 0 && (
        <div
          className={`absolute top-full left-0 mt-1 z-50 w-72 max-h-64 overflow-y-auto rounded-lg border shadow-xl ${
            dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
          }`}
        >
          {selected.length > 0 && (
            <button
              onClick={() => onChange([])}
              className={`w-full px-3 py-2 text-left text-xs font-medium border-b ${
                dark
                  ? "text-indigo-400 border-slate-700 hover:bg-slate-700"
                  : "text-indigo-600 border-slate-100 hover:bg-slate-50"
              }`}
            >
              Clear all
            </button>
          )}
          {options.map((opt) => {
            const isSelected = selected.includes(opt);
            return (
              <button
                key={opt}
                onClick={() => toggle(opt)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs transition-colors ${
                  dark
                    ? "hover:bg-slate-700 text-slate-300"
                    : "hover:bg-slate-50 text-slate-700"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                    isSelected
                      ? "bg-indigo-600 border-indigo-600"
                      : dark
                      ? "border-slate-600"
                      : "border-slate-300"
                  }`}
                >
                  {isSelected && <Check size={10} className="text-white" />}
                </span>
                <span className="truncate">{opt}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface SingleSelectProps {
  label: string;
  options: string[];
  selected: string | null;
  onChange: (value: string | null) => void;
  dark: boolean;
}

function SingleSelect({ label, options, selected, onChange, dark }: SingleSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
          selected
            ? "bg-amber-600 border-amber-600 text-white"
            : dark
            ? "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
            : "bg-white border-slate-200 text-slate-600 hover:text-slate-800"
        }`}
      >
        {selected ? `Tag: ${selected}` : label}
        <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && options.length > 0 && (
        <div
          className={`absolute top-full left-0 mt-1 z-50 w-72 max-h-64 overflow-y-auto rounded-lg border shadow-xl ${
            dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
          }`}
        >
          {selected && (
            <button
              onClick={() => { onChange(null); setOpen(false); }}
              className={`w-full px-3 py-2 text-left text-xs font-medium border-b ${
                dark
                  ? "text-amber-400 border-slate-700 hover:bg-slate-700"
                  : "text-amber-600 border-slate-100 hover:bg-slate-50"
              }`}
            >
              Clear tag filter
            </button>
          )}
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs transition-colors ${
                opt === selected
                  ? dark
                    ? "bg-slate-700 text-amber-400"
                    : "bg-amber-50 text-amber-700"
                  : dark
                  ? "hover:bg-slate-700 text-slate-300"
                  : "hover:bg-slate-50 text-slate-700"
              }`}
            >
              <span className="truncate">{opt}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function FilterBar({
  filters,
  onFiltersChange,
  availableRegions,
  availableServices,
  availableAccounts,
  availableTagKeys,
  availableTagValues,
  onTagKeyChange,
  dark,
}: Props) {
  const hasFilters =
    filters.regions.length > 0 ||
    filters.services.length > 0 ||
    filters.accounts.length > 0 ||
    filters.tagKey !== null;

  const accountValues = availableAccounts.map((a) => a.label || a.value);
  const accountLookup = new Map(availableAccounts.map((a) => [a.label || a.value, a.value]));

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`flex items-center gap-1.5 text-xs font-medium ${dark ? "text-slate-400" : "text-slate-500"}`}>
          <Filter size={13} />
          Filters
        </span>

        <MultiSelect
          label="Region"
          options={availableRegions}
          selected={filters.regions}
          onChange={(regions) => onFiltersChange({ ...filters, regions })}
          dark={dark}
        />

        <MultiSelect
          label="Service"
          options={availableServices}
          selected={filters.services}
          onChange={(services) => onFiltersChange({ ...filters, services })}
          dark={dark}
        />

        <MultiSelect
          label="Account"
          options={accountValues}
          selected={filters.accounts.map((id) => {
            const acct = availableAccounts.find((a) => a.value === id);
            return acct ? (acct.label || acct.value) : id;
          })}
          onChange={(labels) =>
            onFiltersChange({
              ...filters,
              accounts: labels.map((l) => accountLookup.get(l) || l),
            })
          }
          dark={dark}
          activeColor="bg-cyan-600 border-cyan-600"
        />

        <SingleSelect
          label="Tag Key"
          options={availableTagKeys}
          selected={filters.tagKey}
          onChange={(key) => onTagKeyChange(key)}
          dark={dark}
        />

        {filters.tagKey && availableTagValues.length > 0 && (
          <MultiSelect
            label="Tag Values"
            options={availableTagValues}
            selected={filters.tagValues}
            onChange={(tagValues) => onFiltersChange({ ...filters, tagValues })}
            dark={dark}
            activeColor="bg-amber-600 border-amber-600"
          />
        )}

        {hasFilters && (
          <button
            onClick={() => {
              onFiltersChange({
                regions: [],
                services: [],
                accounts: [],
                tagKey: null,
                tagValues: [],
              });
              onTagKeyChange(null);
            }}
            className={`flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
              dark
                ? "text-slate-400 hover:text-red-400 hover:bg-slate-800"
                : "text-slate-500 hover:text-red-500 hover:bg-slate-100"
            }`}
          >
            <X size={12} />
            Clear all
          </button>
        )}
      </div>

      {/* Active filter pills */}
      {hasFilters && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {filters.regions.map((r) => (
            <span
              key={`r-${r}`}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium ${
                dark
                  ? "bg-indigo-900/40 text-indigo-300 border border-indigo-700/50"
                  : "bg-indigo-50 text-indigo-700 border border-indigo-200"
              }`}
            >
              {r}
              <button
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    regions: filters.regions.filter((x) => x !== r),
                  })
                }
                className="hover:text-red-500 transition-colors"
              >
                <X size={10} />
              </button>
            </span>
          ))}
          {filters.services.map((s) => (
            <span
              key={`s-${s}`}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium ${
                dark
                  ? "bg-emerald-900/40 text-emerald-300 border border-emerald-700/50"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }`}
            >
              {s}
              <button
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    services: filters.services.filter((x) => x !== s),
                  })
                }
                className="hover:text-red-500 transition-colors"
              >
                <X size={10} />
              </button>
            </span>
          ))}
          {filters.accounts.map((a) => {
            const acct = availableAccounts.find((ac) => ac.value === a);
            const display = acct ? (acct.label || acct.value) : a;
            return (
              <span
                key={`a-${a}`}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium ${
                  dark
                    ? "bg-cyan-900/40 text-cyan-300 border border-cyan-700/50"
                    : "bg-cyan-50 text-cyan-700 border border-cyan-200"
                }`}
              >
                {display}
                <button
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      accounts: filters.accounts.filter((x) => x !== a),
                    })
                  }
                  className="hover:text-red-500 transition-colors"
                >
                  <X size={10} />
                </button>
              </span>
            );
          })}
          {filters.tagKey &&
            filters.tagValues.map((tv) => (
              <span
                key={`t-${tv}`}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium ${
                  dark
                    ? "bg-amber-900/40 text-amber-300 border border-amber-700/50"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {filters.tagKey}: {tv}
                <button
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      tagValues: filters.tagValues.filter((x) => x !== tv),
                    })
                  }
                  className="hover:text-red-500 transition-colors"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
