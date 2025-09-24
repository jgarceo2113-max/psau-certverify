"use client";

import { Button } from "@/components/ui/button";
import { useAppActions } from "../../hooks";

const ResetMappings = () => {
  const { resetMappings } = useAppActions();

  return (
    <Button onClick={resetMappings} className="w-full">
      Reset Mappings
    </Button>
  );
};

export { ResetMappings };
