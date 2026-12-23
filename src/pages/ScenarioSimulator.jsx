
import { useState, useMemo, useEffect } from "react";

import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import Disclaimer from "../components/Disclaimer";
import SourceReference from "../components/SourceReference";

import {
  getDistricts,
  LATEST_YEAR,
  getYearLabel,
} from "../services/api";

// ---------------- CATEGORY HELPERS ----------------

const getCategory = (stage) => {
  if (stage <= 70) return "Safe";
  if (stage <= 90) return "Semi-Critical";
  if (stage <= 100) return "Critical";
  return "Over-Exploited";
};

const getCategoryColor = (stage) => {
  if (stage <= 70) return "#10B981";
  if (stage <= 90) return "#F59E0B";
  if (stage <= 100) return "#EA580C";
  return "#DC2626";
};

// ---------------- EXPORT HELPERS ----------------

const escapeHTML = (value) =>
  String(value ?? "N/A").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

// Generate vertical bar charts for PDF
function createScenarioPDFChart(title, items, unit) {
  const width = 720;
  const height = 360;
  const left = 65;
  const right = 25;
  const top = 35;
  const bottom = 80;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const validValues = items.flatMap((item) =>
    [item.baseline, item.simulated].filter(
      (value) => value !== null && Number.isFinite(value)
    )
  );

  const maxValue = Math.max(0, ...validValues);
  const scaleMax = maxValue > 0 ? maxValue * 1.2 : 1;

  const groupWidth = chartWidth / items.length;
  const barWidth = Math.min(42, groupWidth * 0.25);

  const bars = items.map((item, index) => {
    const center = left + groupWidth * (index + 0.5);

    const createBar = (value, x, color) => {
      if (value === null || !Number.isFinite(value)) return "";

      const barHeight = Math.max(
        0,
        (value / scaleMax) * chartHeight
      );

      const y = top + chartHeight - barHeight;

      return `
        <rect
          x="${x}"
          y="${y}"
          width="${barWidth}"
          height="${barHeight}"
          rx="4"
          fill="${color}"
        />

        <text
          x="${x + barWidth / 2}"
          y="${Math.max(top + 12, y - 7)}"
          text-anchor="middle"
          font-size="11"
          fill="#333"
        >
          ${value.toFixed(2)}
        </text>
      `;
    };

    return `
      ${createBar(
        item.baseline,
        center - barWidth - 2,
        "#0D9488"
      )}

      ${createBar(
        item.simulated,
        center + 2,
        "#2563EB"
      )}

      <text
        x="${center}"
        y="${height - 38}"
        text-anchor="middle"
        font-size="11"
        fill="#333"
      >
        ${escapeHTML(item.label)}
      </text>
    `;
  }).join("");

  return `
    <div class="chart">
      <h3>${escapeHTML(title)}</h3>

      <p class="legend">
        <span style="color:#0D9488">■ Baseline</span>
        &nbsp;&nbsp;
        <span style="color:#2563EB">■ Simulated</span>
        &nbsp;&nbsp; (${escapeHTML(unit)})
      </p>

      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        viewBox="0 0 ${width} ${height}"
      >
        <line
          x1="${left}"
          y1="${top}"
          x2="${left}"
          y2="${top + chartHeight}"
          stroke="#888"
        />

        <line
          x1="${left}"
          y1="${top + chartHeight}"
          x2="${width - right}"
          y2="${top + chartHeight}"
          stroke="#888"
        />

        ${bars}
      </svg>
    </div>
  `;
}

// ---------------- MAIN COMPONENT ----------------

export default function ScenarioSimulator() {
  const [districts, setDistricts] = useState([]);
  const [districtId, setDistrictId] = useState("");

  const [extractionAdj, setExtractionAdj] = useState(0);
  const [rechargeAdj, setRechargeAdj] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ---------------- FETCH DISTRICTS ----------------

  useEffect(() => {
    let cancelled = false;

    async function loadDistricts() {
      try {
        setLoading(true);
        setError("");

        const data = await getDistricts(LATEST_YEAR);

        if (!cancelled) {
          setDistricts(data);

          if (data.length > 0) {
            setDistrictId(String(data[0].id));
          }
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

  const base = districts.find(
    (d) => String(d.id) === districtId
  );

  // ---------------- SCENARIO CALCULATION ----------------

  const scenario = useMemo(() => {
    if (!base) return null;

    const extraction = Number(base.extraction_bcm);
    const recharge = Number(base.recharge_bcm);
    const extractableBaseline = Number(base.extractable_bcm);

    if (
      !Number.isFinite(extraction) ||
      !Number.isFinite(recharge) ||
      !Number.isFinite(extractableBaseline)
    ) {
      return null;
    }

    // Natural discharge remains constant in this hypothetical scenario
    const naturalDischarge = recharge - extractableBaseline;

    const newExtraction =
      extraction * (1 + extractionAdj / 100);

    const newRecharge =
      recharge * (1 + rechargeAdj / 100);

    const newExtractable =
      newRecharge - naturalDischarge;

    const stage =
      newExtractable > 0
        ? (newExtraction / newExtractable) * 100
        : null;

    return {
      extraction: newExtraction,
      recharge: newRecharge,
      naturalDischarge,
      extractable: newExtractable,
      stage,
    };
  }, [base, extractionAdj, rechargeAdj]);

  // ---------------- LOADING STATE ----------------

  if (loading) {
    return (
      <>
        <PageHeader
          title="Scenario Simulator"
          subtitle="Explore hypothetical changes in recharge and extraction."
        />

        <SectionCard>
          <p className="text-sm text-muted">
            Loading district assessment data...
          </p>
        </SectionCard>
      </>
    );
  }

  // ---------------- ERROR STATE ----------------

  if (error) {
    return (
      <>
        <PageHeader
          title="Scenario Simulator"
          subtitle="Explore hypothetical changes in recharge and extraction."
        />

        <SectionCard>
          <p className="text-sm text-red-600">{error}</p>
        </SectionCard>
      </>
    );
  }

  if (districts.length === 0) {
    return (
      <>
        <PageHeader
          title="Scenario Simulator"
          subtitle="Explore hypothetical changes in recharge and extraction."
        />

        <SectionCard>
          <p className="text-sm text-muted">
            No district assessment records are available for this year.
          </p>
        </SectionCard>
      </>
    );
  }

  if (!base || !scenario) {
    return (
      <>
        <PageHeader
          title="Scenario Simulator"
          subtitle="Explore hypothetical changes in recharge and extraction."
        />

        <SectionCard>
          <p className="text-sm text-muted">
            Complete assessment values are unavailable for this district.
          </p>
        </SectionCard>
      </>
    );
  }

  // ---------------- GAUGE CALCULATIONS ----------------

  const radius = 80;
  const circumference = Math.PI * radius;

  const validStage = scenario.stage !== null;

  const clampedStage = validStage
    ? Math.min(scenario.stage, 150)
    : 0;

  const strokeDashoffset =
    circumference - (clampedStage / 150) * circumference;

  const gaugeColor = validStage
    ? getCategoryColor(scenario.stage)
    : "#94A3B8";

  const baseCategory = base.category;

  const simCategory = validStage
    ? getCategory(scenario.stage)
    : "Unavailable";

  const baselineNaturalDischarge =
    Number(base.recharge_bcm) - Number(base.extractable_bcm);

  // ---------------- EXPORT DATA ----------------

  const getExportData = () => {
    const baselineExtraction = Number(base.extraction_bcm);
    const baselineRecharge = Number(base.recharge_bcm);
    const baselineExtractable = Number(base.extractable_bcm);

    const baselineStage =
      baselineExtractable > 0
        ? (baselineExtraction / baselineExtractable) * 100
        : null;

    return {
      baselineStage,
      baselineCategory: base.category || "N/A",
      simulatedStage: scenario.stage,
      simulatedCategory: simCategory,

      items: [
        {
          label: "Recharge",
          baseline: baselineRecharge,
          simulated: scenario.recharge,
        },
        {
          label: "Natural Discharges",
          baseline: baselineNaturalDischarge,
          simulated: scenario.naturalDischarge,
        },
        {
          label: "Extractable Resource",
          baseline: baselineExtractable,
          simulated: scenario.extractable,
        },
        {
          label: "Extraction",
          baseline: baselineExtraction,
          simulated: scenario.extraction,
        },
      ],
    };
  };

  // ---------------- CSV EXPORT ----------------

  const exportCSV = () => {
    const reportData = getExportData();

    const rows = [
      ["HydroAssist Scenario Simulation"],
      ["District", base.name],
      ["Assessment Year", getYearLabel(LATEST_YEAR)],
      ["Extraction Change (%)", extractionAdj],
      ["Recharge Change (%)", rechargeAdj],
      [],
      ["Metric", "Baseline", "Simulated", "Unit"],

      ...reportData.items.map((item) => [
        item.label,
        item.baseline,
        item.simulated,
        "BCM",
      ]),

      [
        "Stage of Extraction",
        reportData.baselineStage ?? "N/A",
        reportData.simulatedStage ?? "N/A",
        "%",
      ],

      [],
      ["Category", "Baseline", "Simulated"],

      [
        "Groundwater Category",
        reportData.baselineCategory,
        reportData.simulatedCategory,
      ],

      [],
      ["Assumptions"],
      [
        "Natural discharges are held constant in this hypothetical scenario."
      ],
      [
        "Simulated results are illustrative and are not official groundwater assessments."
      ],
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent =
      "\uFEFF" +
      rows.map((row) => row.map(escapeCSV).join(",")).join("\r\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `HydroAssist_Scenario_${base.name.replace(
      /[^a-z0-9]/gi,
      "_"
    )}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ---------------- PDF EXPORT ----------------

  const exportPDF = () => {
    const reportData = getExportData();

    const tableRows = reportData.items.map((item) => `
      <tr>
        <td>${escapeHTML(item.label)}</td>
        <td>${item.baseline.toFixed(3)} BCM</td>
        <td>${item.simulated.toFixed(3)} BCM</td>
      </tr>
    `).join("");

    const stageRow = `
      <tr>
        <td>Stage of Extraction</td>
        <td>
          ${reportData.baselineStage === null
            ? "N/A"
            : `${reportData.baselineStage.toFixed(2)}%`}
        </td>
        <td>
          ${reportData.simulatedStage === null
            ? "N/A"
            : `${reportData.simulatedStage.toFixed(2)}%`}
        </td>
      </tr>
    `;

    const categoryRow = `
      <tr>
        <td>Groundwater Category</td>
        <td>${escapeHTML(reportData.baselineCategory)}</td>
        <td>${escapeHTML(reportData.simulatedCategory)}</td>
      </tr>
    `;

    const resourceChart = createScenarioPDFChart(
      "Water Balance Comparison",
      reportData.items,
      "BCM"
    );

    const stageChart = createScenarioPDFChart(
      "Stage of Extraction Comparison",
      [
        {
          label: "Stage (%)",
          baseline: reportData.baselineStage,
          simulated: reportData.simulatedStage,
        },
      ],
      "%"
    );

    const report = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>HydroAssist Scenario Report</title>

        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 30px;
            color: #222;
          }

          h1 {
            color: #176B55;
            margin-bottom: 5px;
          }

          h2 {
            margin-top: 25px;
          }

          h3 {
            color: #176B55;
          }

          .subtitle {
            color: #666;
            margin-bottom: 20px;
          }

          .summary {
            background: #F0F7F5;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }

          th, td {
            border: 1px solid #ddd;
            padding: 11px;
            text-align: left;
          }

          th {
            background: #E8F3EF;
          }

          .chart {
            margin-top: 35px;
            page-break-inside: avoid;
          }

          .legend {
            font-size: 12px;
          }

          .note {
            margin-top: 25px;
            padding: 14px;
            background: #FFF7E6;
            border: 1px solid #F0D9A7;
            font-size: 12px;
          }

          @page {
            size: A4;
            margin: 15mm;
          }

          @media print {
            body {
              padding: 5px;
            }

            table, .summary, .chart, .note {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>

      <body>
        <h1>HydroAssist</h1>
        <h2>Scenario Simulation Report</h2>

        <p class="subtitle">
          Assessment Year: ${escapeHTML(getYearLabel(LATEST_YEAR))}
        </p>

        <div class="summary">
          <p>
            <strong>District:</strong>
            ${escapeHTML(base.name)}
          </p>

          <p>
            <strong>Extraction Change:</strong>
            ${extractionAdj > 0 ? "+" : ""}${extractionAdj}%
          </p>

          <p>
            <strong>Recharge Change:</strong>
            ${rechargeAdj > 0 ? "+" : ""}${rechargeAdj}%
          </p>

          <p>
            <strong>Baseline Category:</strong>
            ${escapeHTML(reportData.baselineCategory)}
          </p>

          <p>
            <strong>Simulated Category:</strong>
            ${escapeHTML(reportData.simulatedCategory)}
          </p>
        </div>

        <h2>Baseline vs Simulated Values</h2>

        <table>
          <thead>
            <tr>
              <th>Metric</th>
              <th>Baseline</th>
              <th>Simulated</th>
            </tr>
          </thead>

          <tbody>
            ${tableRows}
            ${stageRow}
            ${categoryRow}
          </tbody>
        </table>

        <h2>Visual Comparison</h2>

        ${resourceChart}
        ${stageChart}

        <div class="note">
          <strong>Important Assumptions and Limitations</strong>

          <p>
            Natural discharges are held constant when recharge changes.
            This is a simplifying assumption for the hypothetical simulation.
          </p>

          <p>
            Simulated results are illustrative only and are not official
            groundwater assessments or predictions. They should not be used
            independently for planning decisions.
          </p>

          <p>
            Source baseline: ${escapeHTML(getYearLabel(LATEST_YEAR))} —
            Java backend assessment data.
          </p>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        <\/script>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to export the PDF report.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(report);
    printWindow.document.close();
  };

  // ---------------- UI ----------------

  return (
    <>
      <PageHeader
        title="Scenario Simulator"
        subtitle="Explore hypothetical changes in recharge and extraction."
      />

      <Disclaimer tone="warning">
        This simulator produces hypothetical projections for illustration only.
        It is not an official groundwater assessment and must not be used for
        planning decisions.
      </Disclaimer>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">

        {/* INPUTS */}

        <SectionCard title="Inputs" className="lg:col-span-1">
          <label className="label-sm">
            Assessment Unit (District)
          </label>

          <select
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            className="input-base mb-6"
          >
            {districts.map((d) => (
              <option key={d.id} value={String(d.id)}>
                {d.name}
              </option>
            ))}
          </select>

          <div className="mb-6">
            <div className="flex justify-between items-end mb-2">
              <label className="label-sm mb-0">
                Extraction Change
              </label>

              <span
                className={`text-sm font-bold ${
                  extractionAdj > 0
                    ? "text-over"
                    : extractionAdj < 0
                    ? "text-safe"
                    : "text-muted"
                }`}
              >
                {extractionAdj > 0 ? "+" : ""}
                {extractionAdj}%
              </span>
            </div>

            <input
              type="range"
              min={-50}
              max={50}
              step={5}
              value={extractionAdj}
              onChange={(e) =>
                setExtractionAdj(Number(e.target.value))
              }
              className="w-full accent-teal"
            />
          </div>

          <div>
            <div className="flex justify-between items-end mb-2">
              <label className="label-sm mb-0">
                Recharge Change
              </label>

              <span
                className={`text-sm font-bold ${
                  rechargeAdj > 0
                    ? "text-safe"
                    : rechargeAdj < 0
                    ? "text-over"
                    : "text-muted"
                }`}
              >
                {rechargeAdj > 0 ? "+" : ""}
                {rechargeAdj}%
              </span>
            </div>

            <input
              type="range"
              min={-50}
              max={50}
              step={5}
              value={rechargeAdj}
              onChange={(e) =>
                setRechargeAdj(Number(e.target.value))
              }
              className="w-full accent-teal"
            />
          </div>
        </SectionCard>

        {/* SIMULATED STATUS */}

        <SectionCard
          title="Simulated Status"
          className="lg:col-span-2 relative overflow-hidden flex flex-col items-center justify-center"
        >
          <div className="relative w-64 h-32 flex justify-center items-end mt-4">
            <svg className="w-full h-full" viewBox="0 0 200 100">
              <path
                d="M 20 90 A 80 80 0 0 1 180 90"
                fill="none"
                stroke="#E2ECEC"
                strokeWidth="16"
                strokeLinecap="round"
              />

              <path
                d="M 20 90 A 80 80 0 0 1 180 90"
                fill="none"
                stroke={gaugeColor}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>

            <div className="absolute text-center mb-2">
              <span className="text-4xl font-bold text-ink transition-all duration-500">
                {validStage
                  ? `${scenario.stage.toFixed(1)}%`
                  : "N/A"}
              </span>

              <p className="text-xs font-medium text-muted mt-1 uppercase tracking-wider">
                Stage of Extraction
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4 bg-subtle/50 px-6 py-3 rounded-xl border border-border">
            <div className="text-center">
              <p className="text-xs text-muted mb-1">Baseline</p>

              <span className="text-sm font-medium text-ink">
                {baseCategory || "N/A"}
              </span>
            </div>

            <div className="text-muted font-bold">→</div>

            <div className="text-center">
              <p className="text-xs text-muted mb-1">Simulated</p>

              <span
                className="text-sm font-bold"
                style={{ color: gaugeColor }}
              >
                {simCategory}
              </span>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* WATER BALANCE BARS */}

      <SectionCard title="Water Balance (BCM)" className="mt-6">
        <div className="space-y-6">

          {/* RECHARGE */}

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-ink">
                Recharge
              </span>

              <span className="text-muted">
                {Number(base.recharge_bcm).toFixed(2)} →{" "}
                <strong className="text-ink transition-all">
                  {scenario.recharge.toFixed(2)}
                </strong>
              </span>
            </div>

            <div className="h-3 w-full bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan transition-all duration-500 ease-out"
                style={{
                  width: `${Math.max(
                    0,
                    (scenario.recharge / 4) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* NATURAL DISCHARGES */}

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-ink">
                Natural Discharges
              </span>

              <span className="text-muted">
                {baselineNaturalDischarge.toFixed(2)} →{" "}
                <strong className="text-ink">
                  {scenario.naturalDischarge.toFixed(2)}
                </strong>
              </span>
            </div>

            <div className="h-3 w-full bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-saline transition-all duration-500 ease-out"
                style={{
                  width: `${Math.max(
                    0,
                    (scenario.naturalDischarge / 4) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* EXTRACTABLE RESOURCE */}

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-ink">
                Extractable Resource
              </span>

              <span className="text-muted">
                {Number(base.extractable_bcm).toFixed(2)} →{" "}
                <strong className="text-ink">
                  {scenario.extractable.toFixed(2)}
                </strong>
              </span>
            </div>

            <div className="h-3 w-full bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-safe transition-all duration-500 ease-out"
                style={{
                  width: `${Math.max(
                    0,
                    (scenario.extractable / 4) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* EXTRACTION */}

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-ink">
                Total Extraction
              </span>

              <span className="text-muted">
                {Number(base.extraction_bcm).toFixed(2)} →{" "}
                <strong className="text-ink">
                  {scenario.extraction.toFixed(2)}
                </strong>
              </span>
            </div>

            <div className="h-3 w-full bg-border rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-500 ease-out"
                style={{
                  width: `${Math.max(
                    0,
                    (scenario.extraction / 4) * 100
                  )}%`,
                  backgroundColor:
                    scenario.extraction > scenario.extractable
                      ? "#DC2626"
                      : "#007F86",
                }}
              />
            </div>
          </div>
        </div>

        {/* FORMULAS */}

        <div className="mt-6 p-4 rounded-xl bg-subtle">
          <p className="text-xs text-muted">
            <strong className="text-ink">Formulas used:</strong>{" "}
            Extractable = Recharge − Natural Discharges.
            Stage of Extraction = (Extraction ÷ Extractable Resource) × 100.
          </p>

          <SourceReference
            text={`Baseline: CGWB / INGRES — ${getYearLabel(LATEST_YEAR)}. Simulated values are hypothetical.`}
          />
        </div>
      </SectionCard>

      {/* EXPORT FEATURES */}

      <SectionCard title="Export Simulation Report" className="mt-6">
        <p className="text-sm text-muted mb-4">
          Export the current district scenario, including baseline and
          simulated values, category changes, and comparison charts.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            className="btn-secondary"
            onClick={exportCSV}
          >
            Export CSV
          </button>

          <button
            className="btn-secondary"
            onClick={exportPDF}
          >
            Export PDF
          </button>
        </div>
      </SectionCard>
    </>
  );
}
