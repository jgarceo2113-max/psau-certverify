import { v4 as uuidv4 } from "uuid";
import { Badge } from "@/components/ui/badge";

const Tags = ({ tags, maxTag = 3 }: { tags: string[]; maxTag?: number }) => {
  const visibleTags = tags.slice(0, maxTag);
  const hiddenTags = tags.length > maxTag ? tags.slice(maxTag) : [];

  return (
    <div className="flex flex-wrap gap-2">
      {visibleTags.map((tag) => (
        <Badge
          key={`${tag}-${uuidv4()}`}
          variant="secondary"
          className="block max-w-[100px] truncate"
        >
          {tag}
        </Badge>
      ))}
      {hiddenTags.length > 0 && (
        <Badge
          variant="outline"
          title={hiddenTags.join(", ")}
          className="cursor-default"
        >
          +{hiddenTags.length}
        </Badge>
      )}
    </div>
  );
};
Tags.displayName = "Tags";

export { Tags };
