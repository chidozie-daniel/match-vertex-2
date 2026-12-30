import { TableSkeleton } from "@/components/ui/TableSkeleton";

export default function Loading() {
  return (
    <div className="section-pad">
      <div className="container-mv">
        <div className="h-3 w-24 rounded bg-elevated" />
        <div className="mt-4 h-12 w-2/3 max-w-md rounded bg-elevated" />
        <div className="mt-3 h-4 w-1/2 max-w-lg rounded bg-elevated" />
        <div className="mt-12">
          <TableSkeleton rows={4} />
        </div>
      </div>
    </div>
  );
}
