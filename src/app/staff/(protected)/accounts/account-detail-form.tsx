"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePreservedFormAction } from "@/components/ui/use-preserved-form-values";
import { ROLE_CODES } from "@/modules/staff-auth/permissions";

import { accountAction } from "./actions";

const roles = [
  [ROLE_CODES.INSTRUCTOR, "Instructor"],
  [ROLE_CODES.TRAINING_MAJOR, "Training Major"],
  [ROLE_CODES.ADMINISTRATOR, "Administrator"],
] as const;

export function AccountDetailForm({
  account,
}: {
  account: {
    id: string;
    displayName: string;
    email: string | null;
    roleCodes: string[];
    isActive: boolean;
    mtuInstructor: boolean;
  };
}) {
  const {
    state,
    formAction,
    pending,
    resetKey,
    values: submitted,
  } = usePreservedFormAction(accountAction, {
    roleCode: account.roleCodes[0] ?? "",
    isActive: String(account.isActive),
    displayName: account.displayName,
    email: account.email ?? "",
    mtuInstructor: {
      initial: account.mtuInstructor ? "on" : "",
      whenAbsent: "clear",
    },
  });
  return (
    <form action={formAction} className="stack-form">
      <input type="hidden" name="operation" value="update" />
      <input type="hidden" name="userId" value={account.id} />
      <div className="form-grid">
        <div className="field">
          <Label htmlFor="displayName">Display name</Label>
          <Input
            key={resetKey}
            id="displayName"
            name="displayName"
            defaultValue={submitted.displayName}
            required
          />
        </div>
        <div className="field">
          <Label htmlFor="email">Email (optional)</Label>
          <Input
            key={resetKey}
            id="email"
            name="email"
            type="email"
            defaultValue={submitted.email}
          />
        </div>
        <div className="field">
          <Label htmlFor="roleCode">Account level</Label>
          <select
            key={resetKey}
            id="roleCode"
            name="roleCode"
            className="select-input"
            defaultValue={submitted.roleCode}
            required
          >
            {roles.map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <Label htmlFor="isActive">Status</Label>
          <select
            key={resetKey}
            id="isActive"
            name="isActive"
            className="select-input"
            defaultValue={submitted.isActive}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
        <div className="field">
          <Label htmlFor="password">New password (optional)</Label>
          <Input id="password" name="password" type="password" />
        </div>
      </div>
      <Label className="checkbox-field">
        <Input
          key={resetKey}
          type="checkbox"
          name="mtuInstructor"
          defaultChecked={submitted.mtuInstructor === "on"}
        />
        MTU instructor
      </Label>
      {state?.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state?.success ? <p aria-live="polite">{state.success}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
