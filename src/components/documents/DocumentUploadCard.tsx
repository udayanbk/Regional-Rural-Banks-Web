
"use client";

interface DocumentUploadCardProps {
  config: {
    key: string;
    label: string;
    description: string;
    mandatory: boolean;
    allowedExtensions?: string[];
  };
  index: number;
  uploaded: boolean;
  selectedFile: File | null | undefined;
  error?: string;
  isUploading: boolean;
  disabled?: boolean;
  onFileChange: (file: File | null) => void;
}

export default function DocumentUploadCard({
  config,
  index,
  uploaded,
  selectedFile,
  error,
  isUploading,
  disabled = false,
  onFileChange,
}: DocumentUploadCardProps) {
  const isDisabled = disabled || isUploading;

  return (
    <div className={`rounded-xl border p-4 sm:p-5 ${error ? "border-red-300 bg-red-50/30" : "border-gray-200"}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <label htmlFor={config.key} className="block text-sm font-semibold text-gray-800">
            {index + 1}. {config.label}
            {config.mandatory ? (
              <span className="ml-1 text-red-500">*</span>
            ) : (
              <span className="ml-2 text-xs font-normal text-gray-500">(Optional)</span>
            )}
          </label>
          <p className="mt-1 text-xs text-gray-500">{config.description}</p>
        </div>

        <span className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
          isUploading ? "bg-blue-100 text-blue-700" : uploaded ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
        }`}>
          {isUploading ? "Uploading..." : uploaded ? "Uploaded" : "Pending"}
        </span>
      </div>

      <div className="mt-4">
        <label htmlFor={config.key} className={`flex min-h-[48px] w-full items-center overflow-hidden rounded-lg border border-gray-300 bg-white text-sm ${
          isDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-gray-50"
        }`}>
          <span className="shrink-0 border-r border-gray-200 bg-gray-100 px-4 py-3 font-medium text-gray-700">
            Choose File
          </span>
          <span className="min-w-0 flex-1 truncate px-3 text-gray-700">
            {selectedFile?.name || "No file chosen"}
          </span>
        </label>

        <input
          id={config.key}
          type="file"
          accept={config.allowedExtensions?.join(",") ?? ".jpg,.jpeg,.png,.pdf"}
          disabled={isDisabled}
          onChange={(event) => {
            onFileChange(event.currentTarget.files?.[0] ?? null);
            event.currentTarget.value = "";
          }}
          className="sr-only"
        />
      </div>

      {isUploading && selectedFile && (
        <p className="mt-2 break-all text-xs text-blue-700">Uploading {selectedFile.name}...</p>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
