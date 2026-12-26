import React from "react";

interface IconProps {
  className?: string;
}

const SvgIcon = ({
  d,
  className = "h-4 w-4",
}: {
  d: string;
  className?: string;
}) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d={d}
    />
  </svg>
);

export const ChevronLeft = ({ className }: IconProps) => (
  <SvgIcon d="M15 19l-7-7 7-7" className={className} />
);

export const ChevronRight = ({ className }: IconProps) => (
  <SvgIcon d="M9 5l7 7-7 7" className={className} />
);

export const RefreshIcon = ({ className }: IconProps) => (
  <SvgIcon
    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    className={className}
  />
);

export const SaveIcon = ({ className }: IconProps) => (
  <SvgIcon
    d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
    className={className}
  />
);

export const EditIcon = ({ className }: IconProps) => (
  <SvgIcon
    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
    className={className}
  />
);

export const CalendarIcon = ({ className }: IconProps) => (
  <SvgIcon
    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    className={className}
  />
);

export const CopyIcon = ({ className }: IconProps) => (
  <SvgIcon
    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
    className={className}
  />
);
