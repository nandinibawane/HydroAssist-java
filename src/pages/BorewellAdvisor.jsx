
import { useState, useEffect } from "react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import CategoryBadge from "../components/CategoryBadge";
import Disclaimer from "../components/Disclaimer";
import SourceReference from "../components/SourceReference";
import { getDistricts, LATEST_YEAR, getYearLabel } from "../services/api";

export default function BorewellAdvisor() {
  const [districts, setDistricts] = useState([]);
  const [districtId, setDistrictId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getDistricts(LATEST_YEAR);

        setDistricts(data || []);

        if (data && data.length > 0) {
          setDistrictId(data[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch districts:", err);
        setError("Unable to load district assessment data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDistricts();
  }, []);

  const selected = districts.find(
    (district) => String(district.id) === String(districtId)
  );

  const guidance = {
    Safe:
      "Regional groundwater availability appears relatively comfortable. Standard practices apply, but site-level assessment is still recommended.",

    "Semi-Critical":
      "Moderate pressure exists on extractable groundwater. Consider recharge structures and efficient irrigation before expanding extraction.",

    Critical:
      "Significant pressure. Prioritise water efficiency and recharge interventions before considering new extraction.",

    "Over-Exploited":
      "High stress on groundwater resources. New borewells should be approached with strong caution and site assessment.",

    Saline:
      "Groundwater quality may be affected by salinity in this unit. Quality testing is strongly advised.",
  };

  return (
    <>
      <PageHeader
        title="Borewell Advisor"
        subtitle="Regional groundwater guidance based on assessment-unit data."
      />

      <Disclaimer tone="warning">
        This is regional groundwater guidance based on assessment-unit-level
        data. It is not a site survey, drilling recommendation or guarantee of
        borewell yield.
      </Disclaimer>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <SectionCard title="Select Region" className="lg:col-span-1">
          <label className="label-sm">District</label>

          <select
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            className="input-base mb-4"
            disabled={loading || districts.length === 0}
          >
            <option value="">Select district</option>

            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <SourceReference
            text={`${getYearLabel(LATEST_YEAR)} — Java backend assessment data`}
          />
        </SectionCard>

        <SectionCard title="Regional Guidance" className="lg:col-span-2">
          {loading ? (
            <p className="text-sm text-muted py-8 text-center">
              Loading district assessment data...
            </p>
          ) : error ? (
            <p className="text-sm text-over py-8 text-center">
              {error}
            </p>
          ) : !selected ? (
            <p className="text-sm text-muted py-8 text-center">
              No district assessment data available.
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-ink">
                  {selected.name}
                </h3>

                {selected.category && (
                  <CategoryBadge category={selected.category} />
                )}
              </div>

              <dl className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 rounded-xl bg-subtle">
                  <dt className="text-xs text-muted">
                    Stage of Extraction
                  </dt>

                  <dd className="text-lg font-semibold text-ink mt-1">
                    {selected.stage != null
                      ? `${Number(selected.stage).toFixed(2)}%`
                      : "N/A"}
                  </dd>
                </div>

                <div className="p-3 rounded-xl bg-subtle">
                  <dt className="text-xs text-muted">
                    Assessment Units
                  </dt>

                  <dd className="text-lg font-semibold text-ink mt-1">
                    {selected.unitsTotal ?? "N/A"}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-border p-4">
                <p className="text-xs font-medium text-muted mb-1">
                  Regional Guidance
                </p>

                <p className="text-sm text-ink">
                  {guidance[selected.category] ||
                    "Guidance is not available for this assessment category."}
                </p>
              </div>

              <p className="text-xs text-muted mt-4">
                Limitations: this guidance reflects district-level assessment
                data and does not account for local geology, depth to water,
                water quality, or site-specific drilling conditions. Verify
                all information with a qualified hydrogeologist or the
                relevant groundwater authority before any drilling decision.
              </p>
            </>
          )}
        </SectionCard>
      </div>
    </>
  );
}
