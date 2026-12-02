"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePreservedFormAction } from "@/components/ui/use-preserved-form-values";
import {
  DELIVERY_METHOD_ORDER,
  deliveryMethodLabel,
  formatDeliveryMethods,
  parseDeliveryMethods,
} from "@/modules/classes/delivery-methods";
import type { MtuUsageItem } from "@/modules/classes/mtu";

import type { ActionState } from "./actions";
import {
  type MtuCatalogOption,
  MtuUsageFields,
  mtuUsageValueFromDetail,
} from "./mtu-usage-fields";
import { useAreaForm, useCloseOnSaved, useWorkspace } from "./workspace-areas";

const FORM_ID = "class-details-form";

interface Option {
  id: string;
  name: string;
}

export function ClassForm({
  action,
  sites,
  agencies,
  reportingSystems,
  trainingCodes = [],
  initialCertificationPrograms = [],
  mtuCatalog = [],
  mtuActiveParticipantCount = 0,
  hideMtuUsage = false,
  hideSubmit = false,
  values,
}: {
  action: (
    prev: ActionState | undefined,
    formData: FormData,
  ) => Promise<ActionState>;
  sites: Option[];
  agencies: Option[];
  reportingSystems: Option[];
  trainingCodes?: Array<{ id: string; title: string; kind: string }>;
  initialCertificationPrograms?: Array<{
    id: string;
    trainingCodeId: string;
  }>;
  mtuCatalog?: MtuCatalogOption[];
  mtuActiveParticipantCount?: number;
  hideMtuUsage?: boolean;
  hideSubmit?: boolean;
  values?: {
    id: string;
    name: string | null;
    trainingSiteId: string | null;
    hostAgencyId: string | null;
    deliveryMethod: string;
    reportingSystemIds: string[];
    accessPinEnabled: boolean;
    objectives?: string | null;
    courseType?: string | null;
    courseNumber?: string | null;
    issueInternalCert?: boolean;
    emsCategoryId?: string | null;
    mtuUsage?: {
      equipmentUsed: string | null;
      mileage: string | null;
      usedSupplies: string | null;
      items?: MtuUsageItem[];
    } | null;
  };
}) {
  const {
    state,
    formAction,
    pending,
    resetKey,
    values: submitted,
  } = usePreservedFormAction(action, {
    trainingSiteId: values?.trainingSiteId ?? "",
    hostAgencyId: values?.hostAgencyId ?? "",
    emsCategoryId: values?.emsCategoryId ?? "",
    name: values?.name ?? "",
    courseNumber: values?.courseNumber ?? "",
    objectives: values?.objectives ?? "",
    accessPinEnabled: {
      initial: values?.accessPinEnabled ? "on" : "",
      whenAbsent: "clear",
    },
    issueInternalCert: {
      initial: values?.issueInternalCert ? "true" : "false",
      whenAbsent: "clear",
    },
  });
  const { setDirty } = useWorkspace();
  useAreaForm(hideSubmit ? FORM_ID : undefined);
  useCloseOnSaved(state?.classId);
  const [reportingSystemIds, setReportingSystemIds] = useState(
    values?.reportingSystemIds ?? [],
  );
  const [deliveryMethods, setDeliveryMethods] = useState(() =>
    parseDeliveryMethods(values?.deliveryMethod ?? "classroom"),
  );
  const [courseType, setCourseType] = useState(values?.courseType ?? "");
  const initialCertificationCategoryIds = new Set(
    initialCertificationPrograms.map((program) => program.trainingCodeId),
  );
  const emsCategories = trainingCodes.filter((category) => {
    if (category.kind !== "ems") return false;
    if (courseType === "initial_certification") {
      return (
        initialCertificationCategoryIds.has(category.id) ||
        category.id === values?.emsCategoryId
      );
    }
    return !initialCertificationCategoryIds.has(category.id);
  });
  const [mtuUsage, setMtuUsage] = useState(() =>
    mtuUsageValueFromDetail(values?.mtuUsage),
  );

  return (
    <form
      action={formAction}
      className="stack-form"
      id={hideSubmit ? FORM_ID : undefined}
      onChange={() => setDirty(true)}
    >
      {values ? <input type="hidden" name="classId" value={values.id} /> : null}
      <div className="form-grid">
        <div className="field">
          <Label htmlFor="name">Class name</Label>
          <Input
            key={resetKey}
            id="name"
            name="name"
            defaultValue={submitted.name}
            placeholder="e.g. EMS Continuing Education"
          />
        </div>
        <div className="field field-wide">
          <span className="field-label">Default delivery</span>
          <p className="text-muted-foreground">
            Seeds new sessions. Each session can use a different method.
          </p>
          <div className="checkbox-list" key={`delivery-${resetKey}`}>
            {DELIVERY_METHOD_ORDER.map((method) => (
              <Label key={method} className="checkbox-field">
                <Input
                  type="checkbox"
                  checked={deliveryMethods.includes(method)}
                  onChange={(event) =>
                    setDeliveryMethods((current) =>
                      event.target.checked
                        ? [...new Set([...current, method])]
                        : current.filter((value) => value !== method),
                    )
                  }
                />
                {deliveryMethodLabel(method)}
              </Label>
            ))}
          </div>
          <input
            type="hidden"
            name="deliveryMethod"
            value={formatDeliveryMethods(deliveryMethods.join(","))}
          />
          {deliveryMethods.length === 0 ? (
            <p className="form-error">Select at least one delivery method.</p>
          ) : null}
        </div>
        <div className="field">
          <Label htmlFor="trainingSiteId">Training site</Label>
          <select
            key={resetKey}
            id="trainingSiteId"
            name="trainingSiteId"
            className="select-input"
            defaultValue={submitted.trainingSiteId}
            required
          >
            <option value="" disabled>
              Select a training site
            </option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                {site.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <Label htmlFor="hostAgencyId">Host agency</Label>
          <select
            key={resetKey}
            id="hostAgencyId"
            name="hostAgencyId"
            className="select-input"
            defaultValue={submitted.hostAgencyId}
            required
          >
            <option value="" disabled>
              Select the reporting host agency
            </option>
            {agencies.map((agency) => (
              <option key={agency.id} value={agency.id}>
                {agency.name}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="field field-wide">
          <legend>Reporting systems</legend>
          <div className="checkbox-list" key={`reporting-${resetKey}`}>
            {reportingSystems.map((system) => (
              <Label key={system.id} className="checkbox-field">
                <Input
                  type="checkbox"
                  name="reportingSystemIds"
                  value={system.id}
                  checked={reportingSystemIds.includes(system.id)}
                  onChange={(event) =>
                    setReportingSystemIds((current) =>
                      event.target.checked
                        ? [...new Set([...current, system.id])]
                        : current.filter((id) => id !== system.id),
                    )
                  }
                />
                {system.name}
              </Label>
            ))}
          </div>
          <p className="text-muted-foreground">
            Changing reporting systems can invalidate attendance already
            recorded under the previous selection. Correct those records before
            finalizing.
          </p>
        </fieldset>
        <div className="field">
          <Label htmlFor="courseType">Course type</Label>
          <select
            key={resetKey}
            id="courseType"
            name="courseType"
            className="select-input"
            value={courseType}
            onChange={(event) => setCourseType(event.target.value)}
          >
            <option value="">No course type</option>
            <option value="continuing_education">Continuing education</option>
            <option value="initial_certification">Initial certification</option>
            <option value="refresher">Refresher</option>
          </select>
        </div>
        <div className="field">
          <Label htmlFor="emsCategoryId">EMS category</Label>
          <select
            key={resetKey}
            id="emsCategoryId"
            name="emsCategoryId"
            className="select-input"
            defaultValue={submitted.emsCategoryId}
          >
            <option value="">No category</option>
            {emsCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <Label htmlFor="courseNumber">Course number</Label>
          <Input
            key={resetKey}
            id="courseNumber"
            name="courseNumber"
            defaultValue={submitted.courseNumber}
          />
        </div>
        <Label className="checkbox-field field-wide">
          <Input
            key={resetKey}
            type="checkbox"
            name="issueInternalCert"
            value="true"
            defaultChecked={submitted.issueInternalCert === "true"}
          />
          Issue a department certificate when the class finalizes
        </Label>
        <input type="hidden" name="issueInternalCert" value="false" />
        <div className="field field-wide">
          <Label htmlFor="objectives">Course description or objectives</Label>
          <textarea
            key={resetKey}
            id="objectives"
            className="search-input"
            name="objectives"
            rows={2}
            defaultValue={submitted.objectives}
          />
        </div>
        {hideMtuUsage ? (
          <input type="hidden" name="mtuManaged" value="false" />
        ) : (
          <MtuUsageFields
            key={resetKey}
            catalog={mtuCatalog}
            mode="select"
            value={mtuUsage}
            onChange={setMtuUsage}
            activeParticipants={mtuActiveParticipantCount}
          />
        )}
        <Label className="checkbox-field field-wide">
          <Input
            key={resetKey}
            defaultChecked={submitted.accessPinEnabled === "on"}
            name="accessPinEnabled"
            type="checkbox"
          />
          Require a four-digit student access PIN
        </Label>
      </div>
      {state?.error ? <p className="form-error">{state.error}</p> : null}
      {hideSubmit ? (
        pending ? (
          <p className="roster-note" aria-live="polite">
            Saving...
          </p>
        ) : null
      ) : (
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save class details"}
        </Button>
      )}
    </form>
  );
}
