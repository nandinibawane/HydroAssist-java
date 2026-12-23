
import { useState, useEffect } from "react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import CategoryBadge from "../components/CategoryBadge";
import SourceReference from "../components/SourceReference";

import {
  getDistricts,
  LATEST_YEAR,
  getYearLabel,
  YEARS,
} from "../services/api";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

// ---------------- FORMAT HELPERS ----------------

const formatBCM = (value) =>
  value != null && Number.isFinite(Number(value))
    ? `${Number(value).toFixed(3)} BCM`
    : "N/A";

const formatStage = (value) =>
  value != null && Number.isFinite(Number(value))
    ? `${Number(value).toFixed(2)}%`
    : "N/A";

const getNumber = (value) =>
  value != null && value !== "" && Number.isFinite(Number(value))
    ? Number(value)
    : null;

const escapeHTML = (value) =>
  String(value ?? "N/A").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

// ---------------- VERTICAL BAR CHART ----------------

function VerticalBarChart({ title, data, unit }) {
  const hasData = data.some(
    (item) => item.districtA !== null || item.districtB !== null
  );

  return (
    <SectionCard title={title} className="mb-6">
      {!hasData ? (
        <p className="text-sm text-muted text-center py-8">
          Numerical comparison data is unavailable.
        </p>
      ) : (
        <div className="w-full h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 20, right: 20, left: 10, bottom: 10 }}
              barGap={8}
              barCategoryGap="25%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="metric"
                tick={{ fontSize: 12 }}
                interval={0}
              />

              <YAxis
                tick={{ fontSize: 12 }}
                width={65}
              />

              <Tooltip
                formatter={(value) =>
                  value == null
                    ? "N/A"
                    : `${Number(value).toFixed(3)} ${unit}`
                }
              />

              <Legend />

              <Bar
                dataKey="districtA"
                name="District A"
                fill="#059669"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="districtB"
                name="District B"
                fill="#2563eb"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  );
}

// ---------------- PDF VERTICAL CHART ----------------

function createPDFVerticalChart(title, data, unit) {
  const width = 720;
  const height = 370;
  const left = 65;
  const right = 25;
  const top = 35;
  const bottom = 75;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const values = data.flatMap((item) =>
    [item.districtA, item.districtB].filter((value) => value !== null)
  );

  const maxValue = Math.max(0, ...values) || 1;
  const scaleMax = maxValue * 1.15;
  const groupWidth = chartWidth / data.length;
  const barWidth = Math.min(45, groupWidth * 0.25);

  const bars = data.map((item, index) => {
    const center = left + groupWidth * (index + 0.5);

    const createBar = (value, x, color) => {
      if (value === null) return "";

      const barHeight = (value / scaleMax) * chartHeight;
      const y = top + chartHeight - barHeight;

      return `
        <rect
          x="${x}"
          y="${y}"
          width="${barWidth}"
          height="${barHeight}"
          rx="3"
          fill="${color}"
        />
        <text
          x="${x + barWidth / 2}"
          y="${y - 7}"
          font-size="10"
          text-anchor="middle"
          fill="#333"
        >
          ${value.toFixed(2)}
        </text>
      `;
    };

    return `
      ${createBar(
        item.districtA,
        center - barWidth - 2,
        "#059669"
      )}

      ${createBar(
        item.districtB,
        center + 2,
        "#2563eb"
      )}

      <text
        x="${center}"
        y="${height - 35}"
        font-size="12"
        text-anchor="middle"
        fill="#333"
      >
        ${escapeHTML(item.metric)}
      </text>
    `;
  }).join("");

  return `
    <div class="chart">
      <h3>${escapeHTML(title)}</h3>

      <p class="legend">
        <span style="color:#059669">■ District A</span>
        &nbsp;&nbsp;
        <span style="color:#2563eb">■ District B</span>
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

export default function CompareDistricts() {
  const [districts, setDistricts] = useState([]);
  const [selectedYear, setSelectedYear] = useState(LATEST_YEAR);
  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const availableYears = YEARS.filter((year) => year.hasDistrict);

  // FETCH DISTRICT DATA

  useEffect(() => {
    let active = true;

    const fetchDistricts = async () => {
      try {
        setLoading(true);
        setError("");
        setDistricts([]);
        setIdA("");
        setIdB("");

        const data = await getDistricts(selectedYear);

        if (!active) return;

        const records = data || [];

        setDistricts(records);

        if (records.length > 0) {
          setIdA(String(records[0].id));
          setIdB(
            records.length > 1
              ? String(records[1].id)
              : String(records[0].id)
          );
        }
      } catch (err) {
        console.error("Failed to fetch districts:", err);

        if (active) {
          setError(
            `Unable to load district data for ${getYearLabel(selectedYear)}. Please try again.`
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDistricts();

    return () => {
      active = false;
    };
  }, [selectedYear]);

  const a = districts.find((d) => String(d.id) === idA);
  const b = districts.find((d) => String(d.id) === idB);

  // STAGE DIFFERENCE

  const difference =
    a?.stage != null && b?.stage != null
      ? Math.round((Number(a.stage) - Number(b.stage)) * 100) / 100
      : null;

  // TABLE METRICS

  const metrics = [
    {
      label: "Category",
      render: (d) =>
        d.category ? <CategoryBadge category={d.category} /> : "N/A",
    },
    {
      label: "Stage of Extraction",
      render: (d) => formatStage(d.stage),
    },
    {
      label: "Extraction",
      render: (d) => formatBCM(d.extraction_bcm),
    },
    {
      label: "Recharge",
      render: (d) => formatBCM(d.recharge_bcm),
    },
    {
      label: "Extractable Groundwater",
      render: (d) => formatBCM(d.extractable_bcm),
    },
    {
      label: "Assessment Units",
      render: (d) => d.unitsTotal ?? "N/A",
    },
  ];

  // CHART DATA

  const groundwaterChartData = a && b
    ? [
        {
          metric: "Recharge",
          districtA: getNumber(a.recharge_bcm),
          districtB: getNumber(b.recharge_bcm),
        },
        {
          metric: "Extraction",
          districtA: getNumber(a.extraction_bcm),
          districtB: getNumber(b.extraction_bcm),
        },
        {
          metric: "Extractable",
          districtA: getNumber(a.extractable_bcm),
          districtB: getNumber(b.extractable_bcm),
        },
      ]
    : [];

  const stageChartData = a && b
    ? [
        {
          metric: "Stage of Extraction",
          districtA: getNumber(a.stage),
          districtB: getNumber(b.stage),
        },
      ]
    : [];

  // CSV EXPORT

  const exportCSV = () => {
    if (!a || !b) {
      alert("Please select two districts before exporting.");
      return;
    }

    const rows = [
      [
        "Assessment Year",
        "Metric",
        "District A",
        "District A Value",
        "District B",
        "District B Value",
      ],
      [
        getYearLabel(selectedYear),
        "Category",
        a.name,
        a.category ?? "N/A",
        b.name,
        b.category ?? "N/A",
      ],
      [
        getYearLabel(selectedYear),
        "Stage of Extraction (%)",
        a.name,
        a.stage ?? "N/A",
        b.name,
        b.stage ?? "N/A",
      ],
      [
        getYearLabel(selectedYear),
        "Extraction (BCM)",
        a.name,
        a.extraction_bcm ?? "N/A",
        b.name,
        b.extraction_bcm ?? "N/A",
      ],
      [
        getYearLabel(selectedYear),
        "Recharge (BCM)",
        a.name,
        a.recharge_bcm ?? "N/A",
        b.name,
        b.recharge_bcm ?? "N/A",
      ],
      [
        getYearLabel(selectedYear),
        "Extractable Groundwater (BCM)",
        a.name,
        a.extractable_bcm ?? "N/A",
        b.name,
        b.extractable_bcm ?? "N/A",
      ],
      [
        getYearLabel(selectedYear),
        "Assessment Units",
        a.name,
        a.unitsTotal ?? "N/A",
        b.name,
        b.unitsTotal ?? "N/A",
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
    link.download = `HydroAssist_${selectedYear}_District_Comparison.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // PDF EXPORT

  const exportPDF = () => {
    if (!a || !b) {
      alert("Please select two districts before exporting.");
      return;
    }

    const rows = [
      ["Category", a.category, b.category],
      ["Stage of Extraction", formatStage(a.stage), formatStage(b.stage)],
      ["Extraction", formatBCM(a.extraction_bcm), formatBCM(b.extraction_bcm)],
      ["Recharge", formatBCM(a.recharge_bcm), formatBCM(b.recharge_bcm)],
      [
        "Extractable Groundwater",
        formatBCM(a.extractable_bcm),
        formatBCM(b.extractable_bcm),
      ],
      ["Assessment Units", a.unitsTotal ?? "N/A", b.unitsTotal ?? "N/A"],
    ];

    const tableRows = rows.map(
      ([metric, valueA, valueB]) => `
        <tr>
          <td>${escapeHTML(metric)}</td>
          <td>${escapeHTML(valueA)}</td>
          <td>${escapeHTML(valueB)}</td>
        </tr>
      `
    ).join("");

    const charts = `
      ${createPDFVerticalChart(
        "Groundwater Resource Comparison",
        groundwaterChartData,
        "BCM"
      )}

      ${createPDFVerticalChart(
        "Stage of Extraction Comparison",
        stageChartData,
        "%"
      )}
    `;

    const differenceText =
      difference !== null
        ? `${difference > 0 ? "+" : ""}${difference} percentage points`
        : "Not available";

    const report = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>HydroAssist District Comparison</title>

        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 30px;
            color: #222;
          }

          h1 {
            color: #176b55;
            margin-bottom: 5px;
          }

          h2 {
            margin-top: 25px;
          }

          .subtitle {
            color: #666;
            margin-bottom: 25px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }

          th, td {
            border: 1px solid #ddd;
            padding: 11px;
            text-align: left;
          }

          th {
            background: #e8f3ef;
          }

          .difference {
            margin-top: 25px;
            padding: 15px;
            background: #f3f6f5;
          }

          .chart {
            margin-top: 30px;
            page-break-inside: avoid;
          }

          .chart h3 {
            color: #176b55;
            margin-bottom: 10px;
          }

          .legend {
            font-size: 12px;
          }

          .source {
            margin-top: 25px;
            font-size: 12px;
            color: #666;
          }

          @page {
            size: A4;
            margin: 15mm;
          }

          @media print {
            body {
              padding: 5px;
            }

            table, .difference, .chart {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>

      <body>
        <h1>HydroAssist</h1>
        <h2>District Comparison Report</h2>

        <p class="subtitle">
          Assessment Year: ${escapeHTML(getYearLabel(selectedYear))}
        </p>

        <h3>Comparison Table</h3>

        <table>
          <thead>
            <tr>
              <th>Metric</th>
              <th>${escapeHTML(a.name)}</th>
              <th>${escapeHTML(b.name)}</th>
            </tr>
          </thead>

          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <div class="difference">
          <h3>Key Differences</h3>
          <p>Stage difference: ${escapeHTML(differenceText)}</p>
        </div>

        <h2>Visual Comparison</h2>

        ${charts}

        <p class="source">
          Source: ${escapeHTML(getYearLabel(selectedYear))} —
          Java backend assessment data.
        </p>

        <p class="source">
          Missing assessment values are displayed as N/A.
          Charts represent available backend assessment values.
        </p>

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
        title="Compare Districts"
        subtitle={`Side-by-side groundwater assessment comparison — ${getYearLabel(selectedYear)}.`}
      />

      {loading ? (
        <SectionCard title="Comparison">
          <p className="text-sm text-muted text-center py-8">
            Loading district assessment data...
          </p>
        </SectionCard>
      ) : error ? (
        <SectionCard title="Comparison">
          <p className="text-sm text-over text-center py-8">
            {error}
          </p>
        </SectionCard>
      ) : districts.length === 0 ? (
        <SectionCard title="Comparison">
          <p className="text-sm text-muted text-center py-8">
            No district assessment records available for{" "}
            {getYearLabel(selectedYear)}.
          </p>
        </SectionCard>
      ) : (
        <>
          <SectionCard title="Select Districts" className="mb-6">
            <div className="mb-4">
              <label className="label-sm">Assessment Year</label>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="input-base"
              >
                {availableYears.map((year) => (
                  <option key={year.key} value={year.key}>
                    {year.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-sm">District A</label>

                <select
                  value={idA}
                  onChange={(e) => setIdA(e.target.value)}
                  className="input-base"
                >
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-sm">District B</label>

                <select
                  value={idB}
                  onChange={(e) => setIdB(e.target.value)}
                  className="input-base"
                >
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </SectionCard>

          {a && b ? (
            <>
              {/* CHARTS ABOVE THE COMPARISON TABLE */}

              <VerticalBarChart
                title="Groundwater Resource Comparison"
                data={groundwaterChartData}
                unit="BCM"
              />

              <VerticalBarChart
                title="Stage of Extraction Comparison"
                data={stageChartData}
                unit="%"
              />

              {/* COMPARISON TABLE */}

              <SectionCard title="Comparison" className="mb-6">
                <div className="overflow-x-auto -mx-6 px-6">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-xs text-muted border-b border-border">
                        <th className="py-2 pr-4 text-left font-medium">
                          Metric
                        </th>

                        <th className="py-2 px-4 text-left font-medium">
                          {a.name}
                        </th>

                        <th className="py-2 pl-4 text-left font-medium">
                          {b.name}
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {metrics.map((m) => (
                        <tr
                          key={m.label}
                          className="border-b border-border/60"
                        >
                          <td className="py-3 pr-4 text-muted">
                            {m.label}
                          </td>

                          <td className="py-3 px-4 font-medium text-ink">
                            {m.render(a)}
                          </td>

                          <td className="py-3 pl-4 font-medium text-ink">
                            {m.render(b)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <SourceReference
                  text={`${getYearLabel(selectedYear)} — Java backend assessment data`}
                />
              </SectionCard>

              {/* KEY DIFFERENCES */}

              <SectionCard title="Key Differences" className="mb-6">
                {difference !== null ? (
                  <p className="text-sm text-ink">
                    {a.name} reports a stage of extraction of{" "}
                    <span className="font-semibold">
                      {formatStage(a.stage)}
                    </span>{" "}
                    compared with{" "}
                    <span className="font-semibold">
                      {formatStage(b.stage)}
                    </span>{" "}
                    for {b.name} — a difference of{" "}
                    <span className="font-semibold">
                      {difference > 0 ? "+" : ""}
                      {difference} percentage points
                    </span>
                    . The higher value indicates greater pressure on
                    extractable groundwater in that district.
                  </p>
                ) : (
                  <p className="text-sm text-muted">
                    Stage comparison is unavailable because one or both
                    districts have missing stage values.
                  </p>
                )}
              </SectionCard>

              {/* EXPORT BUTTONS */}

              <div className="flex flex-wrap gap-2">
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
            </>
          ) : (
            <SectionCard title="Comparison">
              <p className="text-sm text-muted">
                Select two districts to compare their assessment data.
              </p>
            </SectionCard>
          )}
        </>
      )}
    </>
  );
}
