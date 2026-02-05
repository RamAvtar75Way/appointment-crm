import { Button, Typography } from "@mui/material";

export type PaginationControlsProps = {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
};

export const PaginationControls = ({
  page,
  totalPages,
  onPageChange,
  className
}: PaginationControlsProps) => {
  const handlePrev = () => onPageChange(Math.max(1, page - 1));
  const handleNext = () => onPageChange(Math.min(totalPages, page + 1));

  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`.trim()}>
      <Button variant="outlined" disabled={page <= 1} onClick={handlePrev}>
        Prev
      </Button>
      <Typography className="text-sm text-slate-600">
        Page {page} of {totalPages}
      </Typography>
      <Button variant="outlined" disabled={page >= totalPages} onClick={handleNext}>
        Next
      </Button>
    </div>
  );
};
