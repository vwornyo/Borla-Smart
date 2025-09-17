import React from "react";
import { cn } from "@/lib/utils";

type StatusType =
  | "completed"
  | "cancelled"
  | "failed"
  | "pending"
  | "in-progress"
  | "scheduled";

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const variants: Record<StatusType, string> = {
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-gray-100 text-gray-800",
    failed: "bg-red-100 text-red-800",
    pending: "bg-yellow-100 text-yellow-800",
    "in-progress": "bg-blue-100 text-blue-800",
    scheduled: "bg-purple-100 text-purple-800",
  };

  return (
    <span
      className={cn(
        "px-2 py-1 rounded-full text-xs font-medium",
        variants[status],
        className,
      )}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default StatusBadge;
