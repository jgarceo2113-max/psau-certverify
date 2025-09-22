import { Loader2Icon } from "lucide-react";

const Loader = () => {
  return (
    <div className="flex size-full items-center justify-center">
      <Loader2Icon className="animate-spin" />
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export { Loader };
