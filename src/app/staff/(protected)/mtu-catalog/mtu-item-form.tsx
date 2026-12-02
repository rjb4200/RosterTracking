"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePreservedFormAction } from "@/components/ui/use-preserved-form-values";
import {
  MTU_CATALOG_KINDS,
  MTU_ROUNDING_MODES,
} from "@/modules/reference/constants";

import type { MtuCatalogActionState } from "./actions";

export function MtuItemForm({
  action,
  submitLabel = "Create item",
  values,
}: {
  action: (
    prev: MtuCatalogActionState | undefined,
    formData: FormData,
  ) => Promise<MtuCatalogActionState>;
  submitLabel?: string;
  values?: {
    id: string;
    kind: string;
    name: string;
    unitLabel: string | null;
    perClassQty: string | null;
    perStudentQty: string | null;
    rounding: string | null;
    requiresMileage: boolean | null;
    sortOrder: number;
  };
}) {
  const {
    state,
    formAction,
    pending,
    resetKey,
    values: submitted,
  } = usePreservedFormAction(action, {
    rounding: values?.rounding ?? MTU_ROUNDING_MODES.CEIL,
    name: values?.name ?? "",
    unitLabel: values?.unitLabel ?? "",
    perClassQty: values?.perClassQty ?? "0",
    perStudentQty: values?.perStudentQty ?? "0",
    sortOrder: String(values?.sortOrder ?? 0),
    requiresMileage: {
      initial: values?.requiresMileage ? "on" : "",
      whenAbsent: "clear",
    },
  });
  const [kind, setKind] = useState(values?.kind ?? MTU_CATALOG_KINDS.EQUIPMENT);

  return (
    <form action={formAction} className="stack-form">
      {values ? <input type="hidden" name="id" value={values.id} /> : null}
      <div className="form-grid">
        <div className="field">
          <Label htmlFor="kind">Kind</Label>
          <select
            key={resetKey}
            id="kind"
            name="kind"
            className="select-input"
            value={kind}
            onChange={(event) => setKind(event.target.value)}
          >
            <option value={MTU_CATALOG_KINDS.EQUIPMENT}>Equipment</option>
            <option value={MTU_CATALOG_KINDS.SUPPLIES}>Supplies</option>
            <option value={MTU_CATALOG_KINDS.TRANSPORT}>Transport</option>
          </select>
        </div>
        <div className="field">
          <Label htmlFor="name">Name</Label>
          <Input
            key={resetKey}
            id="name"
            name="name"
            defaultValue={submitted.name}
            required
          />
        </div>
        {kind === MTU_CATALOG_KINDS.TRANSPORT ? (
          <Label className="checkbox-field field-wide">
            <Input
              key={resetKey}
              type="checkbox"
              name="requiresMileage"
              defaultChecked={submitted.requiresMileage === "on"}
            />
            Requires a mileage estimate
          </Label>
        ) : null}
        {kind === MTU_CATALOG_KINDS.SUPPLIES ? (
          <>
            <div className="field">
              <Label htmlFor="unitLabel">Unit label</Label>
              <Input
                key={resetKey}
                id="unitLabel"
                name="unitLabel"
                placeholder="each, gallon, ..."
                defaultValue={submitted.unitLabel}
                required
              />
            </div>
            <div className="field">
              <Label htmlFor="perClassQty">Per-class quantity</Label>
              <Input
                key={resetKey}
                id="perClassQty"
                name="perClassQty"
                type="number"
                min="0"
                step="0.01"
                defaultValue={submitted.perClassQty}
              />
            </div>
            <div className="field">
              <Label htmlFor="perStudentQty">Per-student quantity</Label>
              <Input
                key={resetKey}
                id="perStudentQty"
                name="perStudentQty"
                type="number"
                min="0"
                step="0.01"
                defaultValue={submitted.perStudentQty}
              />
            </div>
            <div className="field">
              <Label htmlFor="rounding">Rounding</Label>
              <select
                key={resetKey}
                id="rounding"
                name="rounding"
                className="select-input"
                defaultValue={submitted.rounding}
              >
                <option value={MTU_ROUNDING_MODES.CEIL}>Round up</option>
                <option value={MTU_ROUNDING_MODES.EXACT}>Exact</option>
              </select>
            </div>
          </>
        ) : null}
        <div className="field">
          <Label htmlFor="sortOrder">Sort order</Label>
          <Input
            key={resetKey}
            id="sortOrder"
            name="sortOrder"
            type="number"
            min="0"
            step="1"
            defaultValue={submitted.sortOrder}
          />
        </div>
      </div>
      {state?.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
