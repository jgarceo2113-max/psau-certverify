"use client";

import { Badge } from "@/components/ui/badge";
import { GripVerticalIcon } from "lucide-react";
import { memo, useCallback, useMemo } from "react";
import { useData } from "../../contexts";
import { CardWrapper, NoColumn } from "../layout";

const DraggableColumn = memo<{ column: string }>(({ column }) => {
  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      e.dataTransfer.setData("text/plain", column);
      e.dataTransfer.effectAllowed = "copy";
    },
    [column],
  );

  return (
    <Badge
      className="cursor-grab active:cursor-grabbing rounded-sm"
      draggable
      onDragStart={handleDragStart}
    >
      <GripVerticalIcon className="size-3" />
      {column}
    </Badge>
  );
});

const Columns = () => {
  const { state } = useData();

  const availableColumns = useMemo(
    () =>
      state.data.length > 0
        ? Object.keys(state.data[0]).filter((key) => key !== "id")
        : [],
    [state.data],
  );

  if (state.mode === "manual") return null;

  if (availableColumns.length === 0) {
    return (
      <CardWrapper group="column">
        <NoColumn />
      </CardWrapper>
    );
  }

  return (
    <CardWrapper group="column">
      <div className=" gap-2 flex flex-wrap">
        {availableColumns.map((column, index) => (
          <DraggableColumn key={`${column}-${index}`} column={column} />
        ))}
      </div>
    </CardWrapper>
  );
};

export { Columns };
