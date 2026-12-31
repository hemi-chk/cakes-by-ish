"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { business, formatPrice } from "@/config/business";
import type { CupcakeType } from "@/lib/data/types";

import type { CartCupcake } from "../cart-store";

const { min, max } = business.cupcakes;

/**
 * Cupcake choice state. Each flavour jumps straight from 0 to the minimum (and back), so the customer can
 * never pick a number the bakery won't make, and + stops at the maximum in total.
 */
export function useCupcakeChoice(cupcakeTypes: CupcakeType[]) {
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  const total = Object.values(quantities).reduce((sum, q) => sum + q, 0);
  const chosen: CartCupcake[] = cupcakeTypes
    .filter((t) => (quantities[t.id] ?? 0) > 0)
    .map((t) => ({ cupcakeTypeId: t.id, name: t.name, unitPrice: t.price, quantity: quantities[t.id] }));
  const price = chosen.reduce((sum, c) => sum + c.unitPrice * c.quantity, 0);

  function step(id: number, direction: 1 | -1) {
    setQuantities((prev) => {
      const current = prev[id] ?? 0;
      let next = current + direction;
      if (direction === 1 && current === 0) next = min;
      if (direction === -1 && current <= min) next = 0;
      return { ...prev, [id]: next };
    });
  }

  function canIncrease(id: number) {
    return total + ((quantities[id] ?? 0) === 0 ? min : 1) <= max;
  }

  return { quantities, total, chosen, price, step, canIncrease, reset: () => setQuantities({}) };
}

type Choice = ReturnType<typeof useCupcakeChoice>;

/** One row per flavour with its price and a – / + stepper. */
export function CupcakePicker({
  cupcakeTypes,
  choice,
  onStep,
  showDescriptions = false,
}: {
  cupcakeTypes: CupcakeType[];
  choice: Choice;
  onStep?: () => void;
  showDescriptions?: boolean;
}) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-white">
      {cupcakeTypes.map((t) => {
        const qty = choice.quantities[t.id] ?? 0;
        return (
          <li key={t.id} className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div className="min-w-0">
              <p className="font-medium text-cocoa">{t.name}</p>
              {showDescriptions && t.description && <p className="type-small text-cocoa-body">{t.description}</p>}
              <p className="type-small text-cocoa-soft">{formatPrice(t.price)} each</p>
            </div>
            <div className="flex shrink-0 items-center gap-1" role="group" aria-label={`${t.name} cupcakes`}>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={qty <= min ? `Remove ${t.name} cupcakes` : `One less ${t.name}`}
                disabled={qty === 0}
                onClick={() => {
                  onStep?.();
                  choice.step(t.id, -1);
                }}
              >
                <Minus />
              </Button>
              <output aria-live="polite" className="w-8 text-center text-base font-bold text-cocoa tabular-nums">
                {qty}
              </output>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={qty === 0 ? `Add ${min} ${t.name} cupcakes` : `One more ${t.name}`}
                disabled={!choice.canIncrease(t.id)}
                onClick={() => {
                  onStep?.();
                  choice.step(t.id, 1);
                }}
              >
                <Plus />
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
