"use client";

import { memo, useMemo } from "react";
import { useData } from "../../contexts";
import { NoColumn, PlaceholderDropZone } from "../layout";
import { CardWrapper } from "../layout/card-wrapper";

// Main component with selective state subscription
const PlaceholderMappings = memo(() => {
  const { state, placeholders } = useData();

  const availableColumns = useMemo(
    () =>
      state.data.length > 0
        ? Object.keys(state.data[0]).filter((key) => key !== "id")
        : [],
    [state.data],
  );

  const mappingLookup = useMemo(
    () =>
      state.placeholderMappings.reduce(
        (acc, mapping) => {
          acc[mapping.placeholderKey] = mapping;
          return acc;
        },
        {} as Record<string, any>,
      ),
    [state.placeholderMappings],
  );

  if (state.mode === "manual") return null;

  if (availableColumns.length === 0) {
    return (
      <CardWrapper group="fieldMapping">
        <NoColumn />
      </CardWrapper>
    );
  }

  return (
    <CardWrapper group="fieldMapping" className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {placeholders.map(
          (p) =>
            p.mappable &&
            !p.isMeta && (
              <PlaceholderDropZone
                key={p.key}
                placeholderKey={p.key}
                label={p.label}
                mappedColumns={mappingLookup[p.key]?.columns || []}
                separator={mappingLookup[p.key]?.separator || " "}
                mapping={mappingLookup[p.key]}
                data={state.data}
                mode={state.mode}
              />
            ),
        )}
      </div>
    </CardWrapper>
  );
});

PlaceholderMappings.displayName = "FieldMapping";
export { PlaceholderMappings };
