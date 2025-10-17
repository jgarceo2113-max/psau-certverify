import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BanIcon,
  CircleIcon,
  CopyIcon,
  KeyIcon,
  MoreHorizontalIcon,
  ShieldUserIcon,
  UserIcon,
  UserStarIcon,
} from "lucide-react";

const RowAction = ({
  id,
  role,
  isBanned,
  setStatus,
  setRole,
}: {
  id: string;
  role: string;
  isBanned: boolean;
  setStatus: (status: boolean) => void;
  setRole: (role: "admin" | "issuer" | "user") => void;
}) => {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <span className="sr-only">Open menu</span>
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(id)}>
          <CopyIcon />
          Copy User ID
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {role !== "admin" && (
          <DropdownMenuItem onClick={() => setRole("admin")}>
            <ShieldUserIcon />
            Set As Admin
          </DropdownMenuItem>
        )}
        {role !== "issuer" && (
          <DropdownMenuItem onClick={() => setRole("issuer")}>
            <UserStarIcon />
            Set As Issuer
          </DropdownMenuItem>
        )}
        {role !== "user" && (
          <DropdownMenuItem onClick={() => setRole("user")}>
            <UserIcon />
            Set As User
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />

        {isBanned ? (
          <DropdownMenuItem
            className="text-success focus:bg-success/10 dark:focus:bg-success/20 focus:text-success *:[svg]:!text-success"
            onClick={() => setStatus(true)}
          >
            <CircleIcon />
            Unban User
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setStatus(false)}
          >
            <BanIcon />
            Ban User
          </DropdownMenuItem>
        )}
        <DropdownMenuItem>
          <KeyIcon /> Reset Password
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export { RowAction };
