import type { ChangeEventHandler, ReactNode } from "react";
import Pill from "./Pill";

interface CheckboxProps {
  label: string;
  count?: number;
  checked: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
}

export function Checkbox({ label, count, checked, onChange }: CheckboxProps) {
  return (
    <label className="filter-row">
      <span className="filter-row__left">
        <input
          type="checkbox"
          className="box"
          checked={checked}
          onChange={onChange}
        />
        <span className="filter-row__label">{label}</span>
      </span>
      {count !== undefined && <Pill className="pill--count">{count}</Pill>}
    </label>
  );
}

interface RadioProps {
  label: string;
  checked: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
}

export function Radio({ label, checked, onChange }: RadioProps) {
  return (
    <label className="filter-row">
      <span className="filter-row__left">
        <input
          type="radio"
          name="gender"
          className="radio"
          checked={checked}
          onChange={onChange}
        />
        <span className="filter-row__label">{label}</span>
      </span>
    </label>
  );
}

interface FilterGroupProps {
  title: string;
  bold?: boolean;
  onReset?: () => void;
  className?: string;
  children: ReactNode;
}

export function FilterGroup({
  title,
  bold,
  onReset,
  className = "",
  children,
}: FilterGroupProps) {
  return (
    <div className={`filter-group ${className}`.trim()}>
      <div className="filter-group__head">
        <p className={bold ? "is-medium" : ""}>{title}</p>
        {onReset && (
          <button className="reset" onClick={onReset}>
            Reset
          </button>
        )}
      </div>
      <div className="filter-group__list">{children}</div>
    </div>
  );
}
