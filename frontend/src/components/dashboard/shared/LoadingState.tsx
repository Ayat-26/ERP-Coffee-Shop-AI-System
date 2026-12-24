
interface LoadingStateProps {
  message?: string;
  fullPage?: boolean;
  size?: "sm" | "md" | "lg";
}

const spinnerSizes = {
  sm: "h-5 w-5 border-2",
  md: "h-8 w-8 border-[3px]",
  lg: "h-11 w-11 border-4",
};

export default function LoadingState({
  message = "جارٍ تحميل البيانات...",
  fullPage = false,
  size = "md",
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 ${
        fullPage ? "min-h-[60vh]" : "min-h-[220px] py-10"
      }`}
    >
      <span
        className={`${spinnerSizes[size]} animate-spin rounded-full border-primary/20 border-t-primary`}
      />

      <p className="text-sm font-medium text-text-secondary">
        {message}
      </p>

      <span className="sr-only">جارٍ التحميل</span>
    </div>
  );
}
