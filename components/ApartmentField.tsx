"use client";
import { Fragment, useRef, useState } from "react";
import { BLOCKS, FLOORS, UNITS, parseApartment } from "@/lib/apartment";

type Props = { defaultValue?: string; onChange?: (number: string) => void };

const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });
const picked = "bg-(--accent) text-(--on-accent)";

// A dropdown of 2 blocks by 12 floors. Picking a floor shows the 4 apartments of that block.
// Don't wrap it in a <label>: clicks on the panel would be passed on to the first button.
export default function ApartmentField({ defaultValue, onChange }: Props) {
  const [value, setValue] = useState(() => parseApartment(defaultValue) ?? "");
  const [open, setOpen] = useState(false);
  const [floor, setFloor] = useState(""); // block and floor, e.g. "B-6"
  const trigger = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div className="mt-1 font-normal" onKeyDown={(e) => {
      if (open && e.key === "Escape") close();
    }}>
      <input type="hidden" name="apartment" value={value} />
      <button ref={trigger} type="button" aria-expanded={open} aria-label={value ? `Số căn hộ: ${value}` : "Chọn số căn hộ"}
        className="field flex items-center justify-between gap-2 text-left" onClick={() => {
          setFloor(value && `${value[0]}-${value.split("-")[1]}`);
          setOpen(!open);
        }}>
        <span className={value ? "" : "muted"}>{value || "Chọn số căn hộ"}</span>
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && <div role="group" aria-label="Danh sách căn hộ" className="field mt-1 max-h-80 overflow-y-auto overscroll-contain p-0">
        <div className="grid grid-cols-2 gap-1 px-1 pb-1">
          {BLOCKS.map((block) => <span key={block} className="sticky top-0 bg-(--surface) py-2 text-center text-sm font-bold">Block {block}</span>)}
          {FLOORS.map((n) => <Fragment key={n}>
            {BLOCKS.map((block) => {
              const key = `${block}-${n}`;
              return (
                <button key={key} type="button" aria-expanded={floor === key} aria-label={`Block ${block}, tầng ${n}`}
                  className={`min-h-10 scroll-mt-10 rounded-lg border border-(--line) text-sm ${floor === key ? picked : ""}`}
                  onClick={() => setFloor(floor === key ? "" : key)}>
                  Tầng {n}
                </button>
              );
            })}
            {BLOCKS.some((block) => floor === `${block}-${n}`) && <div ref={reveal} className="col-span-2 grid scroll-mt-10 grid-cols-4 gap-1 rounded-lg bg-(--line) p-1">
              {UNITS.map((unit) => {
                const number = `${floor[0]}${unit}-${n}`;
                return (
                  <button key={number} type="button" aria-pressed={value === number}
                    className={`min-h-10 rounded-lg text-sm font-bold ${value === number ? picked : "bg-(--surface)"}`}
                    onClick={() => {
                      setValue(number);
                      onChange?.(number);
                      close();
                    }}>
                    {number}
                  </button>
                );
              })}
            </div>}
          </Fragment>)}
        </div>
      </div>}
    </div>
  );
}
