import "server-only";

import { sql } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import type { ReportClass } from "./mtu-summary";
import { type ReportPeriod, validateReportPeriod } from "./period";

export function mtuSummaryQuery(period: ReportPeriod) {
  validateReportPeriod(period);
  // Each one-to-many relation is aggregated independently. One statement also
  // gives every section the same PostgreSQL snapshot without join fanout.
  return sql`
    with scoped as (
      select c.*, schedule.components, roster.student_count
      from classes c
      join lateral (
        select min(cc.starts_at) as class_date,
          jsonb_agg(jsonb_build_object(
            'startsAt', cc.starts_at, 'endsAt', cc.ends_at,
            'creditedHours', cc.credited_hours::float8,
            'title', coalesce(cc.class_name, cc.title), 'trainingCode', tc.code
          ) order by cc.starts_at, cc.position, cc.id) as components
        from class_components cc
        left join training_codes tc on tc.id = cc.training_code_id
        where cc.class_id = c.id
      ) schedule on true
      join lateral (
        select count(*)::int as student_count
        from attendance a
        where a.class_id = c.id and a.removed_at is null
      ) roster on roster.student_count > 0
      where c.status <> 'cancelled'
        and schedule.class_date >= ${period.from.toISOString()}::timestamptz
        and schedule.class_date < ${period.to.toISOString()}::timestamptz
        and exists (select 1 from class_reporting_systems crs
          join reporting_systems rs on rs.id = crs.reporting_system_id
          where crs.class_id = c.id and rs.code = 'mtu')
    )
    select c.id, c.name, c.status, true as "mtuSelected",
      c.training_site_id as "siteId", ts.name as "siteName",
      nullif(concat_ws(', ', ts.address, ts.city, ts.state, ts.zip), '') as "siteAddress",
      host.name as "hostAgency", c.course_number as "courseNumber", c.components,
      c.student_count as "studentCount", c.issue_internal_cert as "issueInternalCert",
      ems.external_cert_issuer as "emsIssuer",
      (select tc.external_cert_issuer
       from class_components cc
       join training_codes tc on tc.id = cc.training_code_id
       where cc.class_id = c.id
       order by cc.position, cc.id
       limit 1) as "fireIssuer",
      coalesce((select jsonb_agg(jsonb_build_object(
        'userId', u.id, 'name', u.display_name, 'mtuInstructor', u.mtu_instructor
      ) order by u.id)
      from class_instructors ci join users u on u.id = ci.user_id
      where ci.class_id = c.id), '[]'::jsonb) as instructors,
      coalesce((select jsonb_agg(jsonb_build_object(
        'itemId', i.id, 'kind', i.kind, 'name', i.name, 'unitLabel', i.unit_label,
        'quantity', u.quantity::float8, 'mileage', u.mileage::float8, 'source', u.source,
        'perClassQty', i.per_class_qty::float8, 'perStudentQty', i.per_student_qty::float8,
        'rounding', i.rounding
      ) order by i.kind, i.sort_order, i.id)
      from class_mtu_usage_items u join mtu_catalog_items i on i.id = u.item_id
      where u.class_id = c.id), '[]'::jsonb) as items,
      usage.equipment_used as "equipmentUsed", usage.mileage,
      usage.used_supplies as "usedSupplies"
    from scoped c
    left join training_codes ems on ems.id = c.ems_category_id
    left join training_sites ts on ts.id = c.training_site_id
    join agencies host on host.id = c.host_agency_id
    left join mtu_usage usage on usage.class_id = c.id
    order by c.id
  `;
}

export async function queryMtuSummary(
  db: Database,
  period: ReportPeriod,
): Promise<ReportClass[]> {
  const result = await db.execute(mtuSummaryQuery(period));
  return result.rows as unknown as ReportClass[];
}
