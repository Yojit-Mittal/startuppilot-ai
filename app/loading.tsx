import { MatrixLoader } from "@/components/ui/matrix-loader";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-gray-200">
      <div className="flex flex-col items-center gap-4">
        <MatrixLoader size="lg" variant="violet" />
        <p className="text-xs uppercase tracking-widest text-gray-500 font-mono">
          Loading
        </p>
      </div>
    </div>
  );
}
