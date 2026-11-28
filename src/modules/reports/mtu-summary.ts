import { estimateSupplyQuantity } from "@/modules/classes/mtu";
import { MTU_CATALOG_SEED } from "@/modules/reference/constants";
import { type ReportPeriod, validateReportPeriod } from "./period";

const issuerLabels = {
  winchester: "Winchester TEI",
  aha: "AHA",
  naemt: "NAEMT",
  other: "Other",
  unrecorded: "No issuer recorded",
} as const;
type ExternalIssuer = "aha" | "naemt" | "other";

export interface ReportClass {
  id: string;
  name: string | null;
  status: string;
  mtuSelected: boolean;
  siteId: string | null;
  siteName: string | null;
  siteAddress: string | null;
  hostAgency: string;
  courseNumber: string | null;
  studentCount: number;
  issueInternalCert: boolean;
  emsIssuer: ExternalIssuer | null;
  fireIssuer: ExternalIssuer | null;
  instructors: { userId: string; name: string; mtuInstructor: boolean }[];
  components: {
    startsAt: string;
    endsAt: string;
    creditedHours: number;
    title: string | null;
    trainingCode: string | null;
  }[];
  items: {
    itemId: string;
    name: string;
    kind: string;
    unitLabel: string | null;
    quantity: number | null;
    mileage: number | null;
    source: string;
    perClassQty: number | null;
    perStudentQty: number | null;
    rounding: "ceil" | "exact" | null;
  }[];
  equipmentUsed: string | null;
  mileage: string | null;
  usedSupplies: string | null;
}

export function isReportClassInPeriod(row: ReportClass, period: ReportPeriod) {
  const startsAt = Math.min(
    ...row.components.map((component) =>
      new Date(component.startsAt).getTime(),
    ),
  );
  return (
    row.mtuSelected &&
    row.status !== "cancelled" &&
    row.studentCount > 0 &&
    startsAt >= period.from.getTime() &&
    startsAt < period.to.getTime()
  );
}

function scheduledMilliseconds(components: ReportClass["components"]) {
  const intervals = components
    .map(({ startsAt, endsAt }) => ({
      start: Date.parse(startsAt),
      end: Date.parse(endsAt),
    }))
    .filter(({ start, end }) => end > start)
    .sort((a, b) => a.start - b.start);
  let total = 0;
  let coveredUntil = Number.NEGATIVE_INFINITY;
  for (const { start, end } of intervals) {
    total += Math.max(0, end - Math.max(start, coveredUntil));
    coveredUntil = Math.max(end, coveredUntil);
  }
  return total;
}

export function aggregateMtuSummary(
  input: readonly ReportClass[],
  period: ReportPeriod,
) {
  validateReportPeriod(period);
  const classes = input
    .filter((row) => isReportClassInPeriod(row, period))
    .map((row) => ({
      ...row,
      classDate: new Date(
        Math.min(
          ...row.components.map((component) =>
            new Date(component.startsAt).getTime(),
          ),
        ),
      ),
      hours: row.components.reduce(
        (sum, component) => sum + component.creditedHours,
        0,
      ),
    }))
    .sort(
      (a, b) =>
        a.classDate.getTime() - b.classDate.getTime() ||
        a.id.localeCompare(b.id),
    );
  const round = (n: number) => Math.round(n * 100) / 100;
  const transportation = new Map<
    string,
    {
      itemId: string;
      name: string;
      miles: number;
      uses: number;
      missingMileage: number;
    }
  >();
  const supplies = new Map<
    string,
    {
      itemId: string;
      name: string;
      unitLabel: string | null;
      quantity: number;
      estimatedClasses: number;
      missingQuantity: number;
    }
  >();
  const equipment = new Map<
    string,
    { itemId: string; name: string; uses: number; milliseconds: number }
  >();
  const instructors = new Map<
    string,
    { userId: string; name: string; classes: number; hours: number }
  >();
  const issuerClasses = new Map<keyof typeof issuerLabels, typeof classes>();
  for (const row of classes) {
    for (const { userId, name, mtuInstructor } of row.instructors) {
      if (!mtuInstructor) continue;
      const total = instructors.get(userId) ?? {
        userId,
        name,
        classes: 0,
        hours: 0,
      };
      total.classes += 1;
      total.hours += row.hours;
      instructors.set(userId, total);
    }
    const issuer =
      row.emsIssuer ??
      row.fireIssuer ??
      (row.issueInternalCert ? "winchester" : "unrecorded");
    const grouped = issuerClasses.get(issuer) ?? [];
    grouped.push(row);
    issuerClasses.set(issuer, grouped);

    const duration = scheduledMilliseconds(row.components);
    const countedEquipment = new Set<string>();
    for (const item of row.items) {
      if (item.kind === "transport") {
        const total = transportation.get(item.itemId) ?? {
          itemId: item.itemId,
          name: item.name,
          miles: 0,
          uses: 0,
          missingMileage: 0,
        };
        total.uses += 1;
        if (item.mileage === null) total.missingMileage += 1;
        else total.miles = round(total.miles + item.mileage);
        transportation.set(item.itemId, total);
      } else if (item.kind === "supplies") {
        const total = supplies.get(item.itemId) ?? {
          itemId: item.itemId,
          name: item.name,
          unitLabel: item.unitLabel,
          quantity: 0,
          estimatedClasses: 0,
          missingQuantity: 0,
        };
        const estimated =
          item.source === "suggested" && row.status !== "finalized";
        const quantity = estimated
          ? estimateSupplyQuantity(item, row.studentCount)
          : item.quantity;
        if (estimated) total.estimatedClasses += 1;
        if (quantity === null) total.missingQuantity += 1;
        else total.quantity = round(total.quantity + quantity);
        supplies.set(item.itemId, total);
      } else if (
        item.kind === "equipment" &&
        !countedEquipment.has(item.itemId)
      ) {
        countedEquipment.add(item.itemId);
        const total = equipment.get(item.itemId) ?? {
          itemId: item.itemId,
          name: item.name,
          uses: 0,
          milliseconds: 0,
        };
        total.uses += 1;
        total.milliseconds += duration;
        equipment.set(item.itemId, total);
      }
    }
  }
  // Seeds have generated UUIDs, so exact seed names are only zero-line placeholders.
  // Actual usage always remains keyed by catalog ID, including renamed vehicles.
  const transportLines = [...transportation.values()];
  for (const seed of MTU_CATALOG_SEED.filter(
    (item) => item.kind === "transport",
  )) {
    if (!transportLines.some((item) => item.name === seed.name)) {
      transportLines.push({
        itemId: `seed:${seed.name}`,
        name: seed.name,
        miles: 0,
        uses: 0,
        missingMileage: 0,
      });
    }
  }
  const byName = (a: { name: string }, b: { name: string }) =>
    a.name.localeCompare(b.name);
  return {
    period,
    classes,
    totals: {
      classes: classes.length,
      instructorHours: round(
        classes.reduce(
          (sum, row) => sum + row.hours * row.instructors.length,
          0,
        ),
      ),
      studentHours: round(
        classes.reduce((sum, row) => sum + row.hours * row.studentCount, 0),
      ),
      students: classes.reduce((sum, row) => sum + row.studentCount, 0),
      sites: new Set(classes.flatMap((row) => (row.siteId ? [row.siteId] : [])))
        .size,
    },
    transportation: transportLines.sort(byName),
    supplies: [...supplies.values()].sort(byName),
    equipment: [...equipment.values()]
      .sort(byName)
      .map(({ milliseconds, ...item }) => ({
        ...item,
        hours: round(milliseconds / 3_600_000),
      })),
    instructors: [...instructors.values()]
      .sort((a, b) => byName(a, b) || a.userId.localeCompare(b.userId))
      .map((instructor) => ({ ...instructor, hours: round(instructor.hours) })),
    issuerGroups: (Object.keys(issuerLabels) as (keyof typeof issuerLabels)[])
      .filter((issuer) => issuerClasses.has(issuer))
      .map((issuer) => ({
        label: issuerLabels[issuer],
        classes: issuerClasses.get(issuer) ?? [],
      })),
  };
}

export type MtuSummary = ReturnType<typeof aggregateMtuSummary>;
