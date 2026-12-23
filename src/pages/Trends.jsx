
import { useEffect, useMemo, useState } from "react";

import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";

import {
  YEARS,
  LATEST_YEAR,
  getDistricts,
  getTalukas,
  getUnitTimeline,
  getStateTrends,
  getDistrictTrends,
} from "../services/api";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const CATEGORY_LEVELS = {
  Safe: 1,
  "Semi-Critical": 2,
  Critical: 3,
  "Over-Exploited": 4,
};

const CATEGORY_LABELS = {
  1: "Safe",
  2: "Semi-Critical",
  3: "Critical",
  4: "Over-Exploited",
};

// Reusable numerical trend chart
function NumericalTrendChart({
  title,
  data,
  dataKey,
  color,
  unit,
  description,
}) {
  return (
    <SectionCard title={title} className="mb-6">
      {data.length > 0 ? (
        <>
          <p className="text-sm text-muted mb-4">{description}</p>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={data}
              margin={{ top: 10, right: 20, left: 15, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="year" tick={{ fontSize: 12 }} />

              <YAxis
                tick={{ fontSize: 12 }}
                width={75}
                domain={["auto", "auto"]}
              />

              <Tooltip
                formatter={(value) => [
                  `${Number(value).toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })} ${unit}`,
                  title,
                ]}
              />

              <Line
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </>
      ) : (
        <p className="text-sm text-muted">
          No numerical records are available.
        </p>
      )}
    </SectionCard>
  );
}

export default function Trends() {
  // Existing taluka category filters
  const [selectedYear, setSelectedYear] = useState(LATEST_YEAR);
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");

  const [districts, setDistricts] = useState([]);
  const [talukas, setTalukas] = useState([]);
  const [timeline, setTimeline] = useState([]);

  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingTalukas, setLoadingTalukas] = useState(false);
  const [loadingTimeline, setLoadingTimeline] = useState(false);

  const [error, setError] = useState("");

  // Numerical trends state
  const [trendDistrict, setTrendDistrict] = useState("");
  const [stateTrends, setStateTrends] = useState([]);
  const [districtTrends, setDistrictTrends] = useState([]);

  const [loadingStateTrends, setLoadingStateTrends] = useState(false);
  const [loadingDistrictTrends, setLoadingDistrictTrends] = useState(false);
  const [trendError, setTrendError] = useState("");

  // Load Maharashtra overall numerical trends
  useEffect(() => {
    let active = true;

    async function loadStateTrends() {
      setLoadingStateTrends(true);
      setTrendError("");

      try {
        const data = await getStateTrends();

        if (active) {
          setStateTrends(data);
        }
      } catch (err) {
        if (active) {
          setTrendError(
            err.message || "Unable to load Maharashtra trends."
          );
        }
      } finally {
        if (active) setLoadingStateTrends(false);
      }
    }

    loadStateTrends();

    return () => {
      active = false;
    };
  }, []);

  // Load numerical trends when a district is selected
  useEffect(() => {
    if (!trendDistrict) {
      setDistrictTrends([]);
      return;
    }

    let active = true;

    async function loadDistrictNumericalTrends() {
      setLoadingDistrictTrends(true);
      setTrendError("");
      setDistrictTrends([]);

      try {
        const data = await getDistrictTrends(trendDistrict);

        if (active) {
          setDistrictTrends(data);
        }
      } catch (err) {
        if (active) {
          setTrendError(
            err.message || "Unable to load district trends."
          );
        }
      } finally {
        if (active) setLoadingDistrictTrends(false);
      }
    }

    loadDistrictNumericalTrends();

    return () => {
      active = false;
    };
  }, [trendDistrict]);

  // Load districts for the existing taluka category filters
  useEffect(() => {
    let active = true;

    async function loadDistricts() {
      setLoadingDistricts(true);
      setError("");
      setDistricts([]);
      setSelectedDistrict("");
      setSelectedUnit("");
      setTalukas([]);
      setTimeline([]);

      try {
        const data = await getDistricts(selectedYear);

        if (!active) return;

        setDistricts(data);

        if (data.length > 0) {
          setSelectedDistrict(data[0].id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load districts.");
        }
      } finally {
        if (active) setLoadingDistricts(false);
      }
    }

    loadDistricts();

    return () => {
      active = false;
    };
  }, [selectedYear]);

  // Load talukas whenever district or year changes
  useEffect(() => {
    if (!selectedDistrict) return;

    let active = true;

    async function loadTalukas() {
      setLoadingTalukas(true);
      setError("");
      setTalukas([]);
      setSelectedUnit("");
      setTimeline([]);

      try {
        const data = await getTalukas(
          selectedDistrict,
          selectedYear
        );

        if (!active) return;

        setTalukas(data);

        if (data.length > 0) {
          setSelectedUnit(data[0].unitKey);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load talukas.");
        }
      } finally {
        if (active) setLoadingTalukas(false);
      }
    }

    loadTalukas();

    return () => {
      active = false;
    };
  }, [selectedDistrict, selectedYear]);

  // Load historical category timeline for selected taluka
  useEffect(() => {
    if (!selectedUnit) return;

    let active = true;

    async function loadTimeline() {
      setLoadingTimeline(true);
      setError("");
      setTimeline([]);

      try {
        const data = await getUnitTimeline(selectedUnit);

        if (!active) return;

        setTimeline(data);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load historical data.");
        }
      } finally {
        if (active) setLoadingTimeline(false);
      }
    }

    loadTimeline();

    return () => {
      active = false;
    };
  }, [selectedUnit]);

  // Choose state or district numerical data
  const numericalData = useMemo(() => {
    const source = trendDistrict ? districtTrends : stateTrends;

    return source.map((item) => ({
      year: item.year.replace("GWRA-", ""),
      recharge: Number(item.totalRechargeHam),
      extraction: Number(item.totalExtractionHam),
      stage: Number(item.stagePct),
    }));
  }, [trendDistrict, districtTrends, stateTrends]);

  // Historical category records
  const availableRecords = useMemo(() => {
    return timeline
      .filter(
        (item) =>
          item.present &&
          item.category &&
          CATEGORY_LEVELS[item.category] !== undefined
      )
      .sort((a, b) => Number(a.year) - Number(b.year));
  }, [timeline]);

  // Category chart data
  const chartData = useMemo(() => {
    return availableRecords.map((item) => ({
      year: `GWRA-${item.year}`,
      category: item.category,
      level: CATEGORY_LEVELS[item.category],
    }));
  }, [availableRecords]);

  // Historical category distribution
  const categoryCounts = useMemo(() => {
    const counts = {
      Safe: 0,
      "Semi-Critical": 0,
      Critical: 0,
      "Over-Exploited": 0,
    };

    availableRecords.forEach((item) => {
      counts[item.category]++;
    });

    return counts;
  }, [availableRecords]);

  const selectedTaluka = talukas.find(
    (item) => item.unitKey === selectedUnit
  );

  const numericalLoading = trendDistrict
    ? loadingDistrictTrends
    : loadingStateTrends;

  const trendTitle = trendDistrict
    ? districts.find((d) => d.id === trendDistrict)?.name || "Selected District"
    : "Maharashtra Overall";

  return (
    <>
      <PageHeader
        title="Trends"
        subtitle="Explore historical groundwater quantity, extraction and assessment category changes."
      />

      {/* Numerical trends */}
      <SectionCard title="Numerical Groundwater Trends" className="mb-6">
        <div className="mb-5">
          <label className="block text-sm font-medium mb-2">
            Select Region
          </label>

          <select
            className="input-base w-full md:w-1/2"
            value={trendDistrict}
            onChange={(e) => setTrendDistrict(e.target.value)}
            disabled={loadingDistricts || districts.length === 0}
          >
            <option value="">Maharashtra Overall</option>

            {districts.map((district) => (
              <option key={district.id} value={district.id}>
                {district.name}
              </option>
            ))}
          </select>
        </div>

        <p className="text-sm text-muted">
          Showing historical numerical assessment data for{" "}
          <strong>{trendTitle}</strong>.
        </p>
      </SectionCard>

      {numericalLoading && (
        <SectionCard className="mb-6">
          <p className="text-sm text-muted">
            Loading numerical groundwater trends...
          </p>
        </SectionCard>
      )}

      {trendError && (
        <SectionCard className="mb-6">
          <p className="text-sm text-red-600">{trendError}</p>
        </SectionCard>
      )}

      {!numericalLoading && !trendError && (
        <>
          <NumericalTrendChart
            title="Groundwater Recharge"
            data={numericalData}
            dataKey="recharge"
            color="#2563eb"
            unit="ham"
            description="Total groundwater recharge across assessment years."
          />

          <NumericalTrendChart
            title="Groundwater Extraction"
            data={numericalData}
            dataKey="extraction"
            color="#ea580c"
            unit="ham"
            description="Total groundwater extraction across assessment years."
          />

          <NumericalTrendChart
            title="Stage of Groundwater Extraction"
            data={numericalData}
            dataKey="stage"
            color="#16a34a"
            unit="%"
            description="Stage of extraction calculated from total extraction and extractable groundwater resources."
          />

          <p className="text-xs text-muted mb-6">
            Note: Numerical values are displayed from the available
            assessment records. These trends describe historical
            assessments and are not future predictions. Recharge,
            extraction and stage are shown in ham, ham and percentage,
            respectively.
          </p>
        </>
      )}

      {/* Existing taluka category filters */}
      <SectionCard title="Historical Taluka Category Trends" className="mb-6">
        <p className="text-sm text-muted mb-4">
          Select an assessment year, district and taluka to explore
          historical groundwater classification changes.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Assessment Year
            </label>

            <select
              className="input-base w-full"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {YEARS.filter((year) => year.hasTaluka).map((year) => (
                <option key={year.key} value={year.key}>
                  {year.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              District
            </label>

            <select
              className="input-base w-full"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              disabled={loadingDistricts || districts.length === 0}
            >
              {districts.map((district) => (
                <option key={district.id} value={district.id}>
                  {district.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Taluka
            </label>

            <select
              className="input-base w-full"
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              disabled={loadingTalukas || talukas.length === 0}
            >
              {talukas.map((taluka) => (
                <option key={taluka.unitKey} value={taluka.unitKey}>
                  {taluka.unitName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Existing category loading and errors */}
      {(loadingDistricts || loadingTalukas || loadingTimeline) && (
        <SectionCard className="mb-6">
          <p className="text-sm text-muted">
            Loading taluka category data...
          </p>
        </SectionCard>
      )}

      {error && (
        <SectionCard className="mb-6">
          <p className="text-sm text-red-600">{error}</p>
        </SectionCard>
      )}

      {/* Selected taluka information */}
      {selectedTaluka && !loadingTalukas && (
        <SectionCard title="Selected Assessment Unit" className="mb-6">
          <p className="text-sm text-muted">
            District: {selectedTaluka.districtName}
          </p>

          <p className="text-sm text-muted mt-1">
            Taluka: {selectedTaluka.unitName}
          </p>
        </SectionCard>
      )}

      {/* Existing historical category chart */}
      {!loadingTimeline && !error && (
        <SectionCard
          title="Historical Groundwater Category Trend"
          className="mb-6"
        >
          {chartData.length > 0 ? (
            <>
              <p className="text-sm text-muted mb-4">
                Historical assessment category changes for the selected
                taluka.
              </p>

              <ResponsiveContainer width="100%" height={350}>
                <LineChart
                  data={chartData}
                  margin={{
                    top: 15,
                    right: 25,
                    left: 20,
                    bottom: 10,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />

                  <YAxis
                    type="number"
                    domain={[1, 4]}
                    ticks={[1, 2, 3, 4]}
                    tickFormatter={(value) => CATEGORY_LABELS[value]}
                    width={110}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    formatter={(value, name, props) => [
                      props.payload.category,
                      "Assessment Category",
                    ]}
                  />

                  <Line
                    type="linear"
                    dataKey="level"
                    name="Groundwater Category"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>

              <p className="text-xs text-muted mt-3">
                Category positions are only visual representations of
                classification changes. They do not represent stage of
                extraction percentages or measured groundwater quantities.
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              {selectedUnit
                ? "No historical category records are available for this taluka."
                : "Select a district and taluka to view historical trends."}
            </p>
          )}
        </SectionCard>
      )}

      {/* Existing historical category distribution */}
      {!loadingTimeline && availableRecords.length > 0 && (
        <SectionCard
          title="Historical Category Distribution"
          className="mb-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(categoryCounts).map(([category, count]) => (
              <div
                key={category}
                className="rounded-lg border p-4"
              >
                <p className="text-sm text-muted">{category}</p>

                <p className="text-2xl font-semibold mt-2">
                  {count}
                </p>

                <p className="text-xs text-muted mt-1">
                  Assessment records
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </>
  );
}
