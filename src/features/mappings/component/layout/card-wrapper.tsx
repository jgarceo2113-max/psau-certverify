import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GroupMeta } from "../../constants";

interface CardWrapperProps {
  group: keyof typeof GroupMeta;
  children: React.ReactNode;
  className?: string;
}

const CardWrapper = (props: CardWrapperProps) => {
  const { group, children, className } = props;
  const meta = GroupMeta[group];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <meta.icon className="size-4" />
          <CardTitle>{meta.title}</CardTitle>
        </div>
        <CardDescription>{meta.description}</CardDescription>
      </CardHeader>
      <CardContent className={className}>{children}</CardContent>
    </Card>
  );
};

export { CardWrapper };
