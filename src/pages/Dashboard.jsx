
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/PageHeader";
import KPIStatCard from "../components/KPIStatCard";
import SectionCard from "../components/SectionCard";
import CategoryBadge from "../components/CategoryBadge";
import SourceReference from "../components/SourceReference";
import MapVisualizer from "../components/MapVisualizer";

import {
  YEARS,
  LATEST_YEAR,
  getYearLabel,
  getDistricts,
  getStateSummary,
  getAreaOfFocus,
  getUnitCategoryCounts,
} from "../services/api";

export default function Dashboard() {
  const { user } = useAuth();

  const [selectedYear, setSelectedYear] = useState(LATEST_YEAR);
  const [districts, setDistricts] = useState([]);
  const [focusUnits, setFocusUnits] = useState([]);
  const [summary, setSummary] = useState(null);
  const [unitCounts, setUnitCounts] = useState(null);

  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [districtData, summaryData, focusData, countsData] =
          await Promise.all([
            getDistricts(selectedYear),
            getStateSummary(selectedYear),
            getAreaOfFocus(selectedYear),
            getUnitCategoryCounts(selectedYear),
          ]);

        if (cancelled) return;

        setDistricts(districtData || []);
        setSummary(summaryData);
        setFocusUnits(focusData || []);
        setUnitCounts(countsData);

        setSelectedDistrictId((currentId) => {
          const exists = districtData?.some(
            (d) => String(d.id) === String(currentId)
          );

          return exists
            ? currentId
            : districtData?.length
              ? String(districtData[0].id)
              : "";
        });
      } catch (err) {
        if (!cancelled) {
          console.error("Dashboard loading failed:", err);
          setError(
            "Unable to load dashboard data. Please check the backend connection."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [selectedYear]);

  const selected = districts.find(
    (d) => String(d.id) === String(selectedDistrictId)
  );

  const formatBCM = (value) =>
    value != null ? `${Number(value).toFixed(3)} BCM` : "N/A";

  const formatPercentage = (value) =>
    value != null ? `${Number(value).toFixed(2)}%` : "N/A";

  // KPI values are obtained from the Java API.
  const kpis = [
    {
      label: "Total Recharge",
      value: formatBCM(summary?.recharge_bcm),
      note: "State-level groundwater recharge",
      tone: "safe",
    },
    {
      label: "Extractable Resource",
      value: formatBCM(summary?.extractable_bcm),
      note: "Available for extraction",
      tone: "safe",
    },
    {
      label: "Total Extraction",
      value: formatBCM(summary?.extraction_bcm),
      note: "Annual groundwater extraction",
      tone: "critical",
    },
    {
      label: "Stage of Extraction",
      value: formatPercentage(summary?.stage_pct),
      note: "Extraction relative to extractable resource",
      tone: "over",
    },
    {
      label: "Assessment Units",
      value: unitCounts?.total ?? "N/A",
      note: "Total assessed units",
      tone: "default",
    },
  ];

  return (
    <>
      <PageHeader
        title="Groundwater Overview"
        subtitle="Maharashtra groundwater resource assessment"
        actions={
          <select
            className="input-base w-auto"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {YEARS.filter((year) => year.hasDistrict).map((year) => (
              <option key={year.key} value={year.key}>
                {year.label}
              </option>
            ))}
          </select>
        }
      />

      {error && (
        <div className="mb-6 rounded-lg border border-over/20 bg-over/5 p-4 text-sm text-over">
          {error}
        </div>
      )}

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        {loading
          ? Array.from({ length: 5 }).map((_, index) => (
              <KPIStatCard
                key={index}
                label="Loading..."
                value="—"
                note="Fetching API data"
                tone="default"
              />
            ))
          : kpis.map((k) => (
              <KPIStatCard key={k.label} {...k} />
            ))}
      </div>

      {/* Map + details */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <SectionCard
          title="District Groundwater Status"
          subtitle="Click a district on the map to view details"
          className="xl:col-span-2"
        >
          {loading ? (
            <p className="text-sm text-muted text-center py-10">
              Loading district map data...
            </p>
          ) : districts.length > 0 ? (
            <MapVisualizer
              districts={districts}
              selectedDistrictId={selectedDistrictId}
              onSelectDistrict={setSelectedDistrictId}
            />
          ) : (
            <p className="text-sm text-muted text-center py-10">
              No district assessment records available for this year.
            </p>
          )}

          <SourceReference
            text={`${getYearLabel(selectedYear)} — Java backend assessment data`}
          />
        </SectionCard>

        <SectionCard title="Selected Region">
          {loading ? (
            <p className="text-sm text-muted text-center py-10">
              Loading district details...
            </p>
          ) : !selected ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-10">
              <p className="text-sm font-semibold text-ink">
                Data not available
              </p>
              <p className="text-xs text-muted mt-1 max-w-50">
                No district assessment record is available for this selection.
              </p>
            </div>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-ink">
                {selected.name}
              </h3>

              <div className="mt-1 mb-4">
                {selected.category && (
                  <CategoryBadge category={selected.category} />
                )}
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Stage of Extraction</dt>
                  <dd className="font-medium text-ink">
                    {formatPercentage(selected.stage)}
                  </dd>
                </div>

                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Extraction</dt>
                  <dd className="font-medium text-ink">
                    {formatBCM(selected.extraction_bcm)}
                  </dd>
                </div>

                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Recharge</dt>
                  <dd className="font-medium text-ink">
                    {formatBCM(selected.recharge_bcm)}
                  </dd>
                </div>

                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Assessment Units</dt>
                  <dd className="font-medium text-ink">
                    {selected.unitsTotal ?? "N/A"}
                  </dd>
                </div>
              </dl>

              <SourceReference
                text={`${getYearLabel(selectedYear)} district assessment record`}
              />
            </>
          )}
        </SectionCard>
      </div>

      {/* Area of Focus */}
      <SectionCard
        title="Area of Focus"
        subtitle="Assessment units requiring attention"
        className="mb-6"
      >
        {loading ? (
          <p className="text-sm text-muted text-center py-8">
            Loading assessment units...
          </p>
        ) : focusUnits.length === 0 ? (
          <p className="text-sm text-muted text-center py-8">
            No area-of-focus records available for this year.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted border-b border-border bg-subtle/50">
                  <th className="py-3 px-4 font-medium rounded-tl-lg">
                    District
                  </th>
                  <th className="py-3 px-4 font-medium">
                    Assessment Unit
                  </th>
                  <th className="py-3 px-4 font-medium rounded-tr-lg">
                    Category
                  </th>
                </tr>
              </thead>

              <tbody>
                {focusUnits.map((u) => (
                  <tr
                    key={u.unitKey}
                    className="border-b border-border/60 hover:bg-subtle/30 transition-colors"
                  >
                    <td className="py-3 px-4">
                      {u.districtName}
                    </td>

                    <td className="py-3 px-4 font-medium">
                      {u.unitName}
                    </td>

                    <td className="py-3 px-4">
                      <CategoryBadge category={u.category} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <SourceReference
          text={`${getYearLabel(selectedYear)} — Java backend assessment-unit records`}
        />
      </SectionCard>

      {/* Resource Summary */}
      <SectionCard
        title="Groundwater Resource Summary"
        subtitle="State-level assessment"
      >
        {loading ? (
          <p className="text-sm text-muted text-center py-8">
            Loading state summary...
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                {
                  label: "Total Recharge",
                  value: formatBCM(summary?.recharge_bcm),
                },
                {
                  label: "Natural Discharges",
                  value: formatBCM(summary?.discharge_bcm),
                },
                {
                  label: "Extractable Resource",
                  value: formatBCM(summary?.extractable_bcm),
                },
                {
                  label: "Total Extraction",
                  value: formatBCM(summary?.extraction_bcm),
                },
                {
                  label: "Stage of Extraction",
                  value: formatPercentage(summary?.stage_pct),
                },
                {
                  label: "Assessment Units",
                  value: unitCounts?.total ?? "N/A",
                },
              ].map((r) => (
                <div
                  key={r.label}
                  className="p-4 rounded-xl bg-subtle"
                >
                  <p className="text-xs text-muted">{r.label}</p>
                  <p className="text-lg font-semibold text-ink mt-1">
                    {r.value}
                  </p>
                </div>
              ))}
            </div>

            <SourceReference
              text={`${getYearLabel(selectedYear)} — Java backend state summary. Methodology per GEC-2015.`}
            />

            {summary?.matchesOfficial === false && (
              <p className="text-xs text-muted mt-2">
                The computed summary does not match the official state total.
                Refer to the assessment source for verification.
              </p>
            )}
          </>
        )}
      </SectionCard>
    </>
  );
}
