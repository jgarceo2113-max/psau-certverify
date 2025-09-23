import { Brand } from "@/components/shared/branding";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUser } from "@/contexts";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { saveCanvas } from "../../utils";

const FileDropdown = () => {
  const { user } = useUser();
  const router = useRouter();

  const handleTemplateSave = useCallback(() => {
    // if (!user) return;
    // saveCanvas(user);

    saveCanvas();
  }, [user]);

  const handleSaveAndExit = useCallback(async () => {
    if (!user) return;
    await saveCanvas(user);
    router.push("/app/dashboard");
  }, [router, user]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Brand variant="icon-only" size="xs" roundness="sm" boxed />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onClick={handleTemplateSave}>
          Save Template
        </DropdownMenuItem>
        <DropdownMenuItem>Use Template</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSaveAndExit}>
          Save and Exit
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export { FileDropdown };
