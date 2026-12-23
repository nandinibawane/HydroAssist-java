import { useState, useRef } from "react";
import {
  UploadCloud,
  Play,
  Users,
  FileText,
  X,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";

export default function AdminDashboard() {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (
      file &&
      (file.name.endsWith(".csv") || file.name.endsWith(".xlsx"))
    ) {
      setSelectedFile({
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
      });
    } else if (file) {
      alert("Please upload a valid CSV or XLSX file.");
    }
  };

  // Handle drag and drop
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];

    if (
      file &&
      (file.name.endsWith(".csv") || file.name.endsWith(".xlsx"))
    ) {
      setSelectedFile({
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
      });
    } else {
      alert("Please upload a valid CSV or XLSX file.");
    }
  };

  const clearFile = () => {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <PageHeader
        title="Data Administration"
        subtitle="Manage data ingestion and processing"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Upload Section */}
        <SectionCard
          title="Upload Assessment Data"
          className="lg:col-span-2"
        >
          <input
            type="file"
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />

          {!selectedFile ? (
            <div
              className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                isDragging
                  ? "border-aqua bg-aqua/5"
                  : "border-border hover:border-muted hover:bg-subtle/30"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-12 h-12 rounded-full bg-subtle flex items-center justify-center mb-4">
                <UploadCloud className="w-6 h-6 text-teal" />
              </div>

              <h3 className="text-sm font-semibold text-ink">
                Drag & drop CSV files here, or click to browse
              </h3>

              <p className="text-xs text-muted mt-1">
                Supported formats: CSV, XLSX
              </p>

              <button
                type="button"
                className="btn-primary mt-4"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                Browse Files
              </button>
            </div>
          ) : (
            <div className="border border-border rounded-xl p-6 flex items-center justify-between bg-subtle/20">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-safe/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-safe" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-ink">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-muted mt-0.5">
                    {selectedFile.size}
                  </p>
                </div>
              </div>

              <button
                onClick={clearFile}
                className="p-2 text-muted hover:text-over hover:bg-over/10 rounded-lg transition-colors"
                title="Remove file"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          <p className="text-xs text-muted mt-3">
            File selection is available. Upload to the backend is not
            connected yet.
          </p>
        </SectionCard>

        {/* Data Processing Section */}
        <SectionCard title="Data Processing">
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-border/60">
              <span className="text-sm text-muted">Processing status</span>
              <span className="text-sm font-medium text-muted">
                Not connected
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/60">
              <span className="text-sm text-muted">Records ingested</span>
              <span className="text-sm font-semibold text-ink">—</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-border/60">
              <span className="text-sm text-muted">Last run</span>
              <span className="text-sm font-medium text-ink">—</span>
            </div>
          </div>

          <button
            className="btn-primary w-full mt-6 flex items-center justify-center gap-2 disabled:opacity-50"
            disabled
            title="Backend cleaning-job endpoint is not available yet"
          >
            <Play className="w-4 h-4" /> Run Cleaning Job
          </button>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ingestion Log */}
        <SectionCard title="Ingestion Log">
          <div className="py-8 text-center text-sm text-muted">
            No ingestion records available from the backend yet.
          </div>
        </SectionCard>

        {/* User Management */}
        <SectionCard
          title={
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-muted" />
              <span>Users</span>
            </div>
          }
        >
          <div className="py-8 text-center text-sm text-muted">
            User management API is not connected yet.
          </div>
        </SectionCard>
      </div>
    </>
  );
}