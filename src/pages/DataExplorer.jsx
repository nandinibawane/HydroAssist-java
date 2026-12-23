
import { useState, useMemo, useEffect } from "react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import CategoryBadge from "../components/CategoryBadge";
import SourceReference from "../components/SourceReference";
import EmptyState from "../components/EmptyState";
import {
  getDistricts,
  LATEST_YEAR,
  getYearLabel,
} from "../services/api";

const categories = [
  "All",
  "Safe",
  "Semi-Critical",
  "Critical",
  "Over-Exploited",
  "Saline",
];

export default function DataExplorer() {
  const [districts, setDistricts] = useState([]);
  const [districtFilter, setDistrictFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch actual district data from Java backend
  useEffect(() => {
    let cancelled = false;

    async function loadDistricts() {
      try {
        setLoading(true);
        setError("");

        const data = await getDistricts(LATEST_YEAR);

        if (!cancelled) {
          setDistricts(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load district records.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDistricts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Apply district, category and search filters
  const filtered = useMemo(() => {
    return districts.filter((r) => {
      if (districtFilter !== "All" && r.name !== districtFilter) {
        return false;
      }

      if (categoryFilter !== "All" && r.category !== categoryFilter) {
        return false;
      }

      if (
        search.trim() &&
        !r.name.toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false;
      }

      return true;
    });
  }, [districts, districtFilter, categoryFilter, search]);

  // Export currently filtered records as CSV
  const exportCSV = () => {
    if (filtered.length === 0) {
      alert("No records available to export.");
      return;
    }

    const headers = [
      "District",
      "Assessment Record",
      "Category",
      "Stage (%)",
      "Extraction (BCM)",
      "Assessment Year",
    ];

    const rows = filtered.map((r) => [
      r.name,
      "District Assessment",
      r.category,
      r.stage != null ? Number(r.stage).toFixed(2) : "N/A",
      r.extraction_bcm != null
        ? Number(r.extraction_bcm).toFixed(3)
        : "N/A",
      getYearLabel(LATEST_YEAR),
    ]);

    // Escape commas, quotes and special characters
    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    // Add BOM so Excel handles UTF-8 correctly
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `HydroAssist_Data_${LATEST_YEAR}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Loading state
  if (loading) {
    return (
      <>
        <PageHeader
          title="Data Explorer"
          subtitle="Browse and filter groundwater assessment records."
        />
        <SectionCard>
          <p className="text-sm text-muted">
            Loading assessment records...
          </p>
        </SectionCard>
      </>
    );
  }

  // Error state
  if (error) {
    return (
      <>
        <PageHeader
          title="Data Explorer"
          subtitle="Browse and filter groundwater assessment records."
        />
        <SectionCard>
          <p className="text-sm text-red-600">{error}</p>
        </SectionCard>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Data Explorer"
        subtitle="Browse and filter groundwater assessment records."
      />

      <SectionCard className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="label-sm">District</label>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="input-base"
            >
              <option value="All">All districts</option>

              {districts.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-sm">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-base"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All categories" : c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-sm">Search</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by district..."
              className="input-base"
            />
          </div>
        </div>
      </SectionCard>

      {filtered.length === 0 ? (
        <EmptyState
          title="No records match your filters"
          description="Try widening the district or category filters, or clearing the search."
        />
      ) : (
        <SectionCard>
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted bg-subtle/50 border-b border-border rounded-t-lg">
                  <th className="py-2 pr-4 text-left font-medium">
                    District
                  </th>

                  <th className="py-2 pr-4 text-left font-medium">
                    Assessment Record
                  </th>

                  <th className="py-2 pr-4 text-left font-medium">
                    Category
                  </th>

                  <th className="py-2 pr-4 text-right font-medium">
                    Stage %
                  </th>

                  <th className="py-2 pl-4 text-right font-medium">
                    Extraction (BCM)
                  </th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b border-border/60">
                    <td className="py-2.5 pr-4">{r.name}</td>

                    <td className="py-2.5 pr-4">
                      District Assessment
                    </td>

                    <td className="py-2.5 pr-4">
                      <CategoryBadge category={r.category} />
                    </td>

                    <td className="py-2.5 pr-4 text-right">
                      {r.stage != null
                        ? Number(r.stage).toFixed(2)
                        : "N/A"}
                    </td>

                    <td className="py-2.5 pl-4 text-right">
                      {r.extraction_bcm != null
                        ? Number(r.extraction_bcm).toFixed(3)
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 text-xs text-muted">
            <span>{filtered.length} record(s)</span>

            <button
              className="btn-secondary"
              onClick={exportCSV}
            >
              Export CSV
            </button>
          </div>

          <SourceReference
            text={`Source: Groundwater assessment datasets stored in the HydroAssist database. Assessment year: ${getYearLabel(LATEST_YEAR)}.`}
          />
        </SectionCard>
      )}
    </>
  );
}
