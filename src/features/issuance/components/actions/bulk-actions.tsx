"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { CheckCircleIcon, CircleXIcon, DownloadIcon } from "lucide-react";
import {
  useCertificatesActions,
  useCertificatesState,
} from "../../lib/context/data-provider";

const BulkActions = () => {
  const { updateStatus, bulkDownload } = useCertificatesActions();
  const { rowSelection } = useCertificatesState();
  const selectedCount = Object.keys(rowSelection).length;

  if (selectedCount === 0) return null;

  return (
    <div className="sm:flex sm:justify-end">
      <div className="hidden sm:flex sm:flex-row items-center gap-x-3 gap-y-1">
        <Button
          size="sm"
          variant="ghost"
          className={cn(
            "w-full sm:w-fit",
            "text-success hover:bg-success/10 dark:hover:bg-success/20 hover:text-success *:[svg]:!text-success focus-visible:ring-success/20 dark:focus-visible:ring-success/40",
          )}
          onClick={() => updateStatus("1")}
        >
          <CheckCircleIcon />
          Mark Valid
        </Button>

        <Separator orientation="vertical" className="hidden sm:block !h-5" />

        <Button
          size="sm"
          variant="ghost"
          className={cn(
            "w-full sm:w-fit",
            "text-destructive hover:bg-destructive/10 dark:hover:bg-destructive/20 hover:text-destructive *:[svg]:!text-destructive focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
          )}
          onClick={() => updateStatus("-1")}
        >
          <CircleXIcon />
          Revoke
        </Button>

        <Separator orientation="vertical" className="hidden sm:block !h-5" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full sm:w-fit">
              <DownloadIcon />
              Download as ZIP
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width)">
            <DropdownMenuItem onClick={() => bulkDownload("jpg")}>
              JPG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => bulkDownload("pdf")}>
              PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="sm:hidden flex items-center gap-x-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 text-success hover:text-success hover:bg-success/10 dark:hover:bg-success/20 focus-visible:ring-success/20 dark:focus-visible:ring-success/40"
          onClick={() => updateStatus("1")}
        >
          <CheckCircleIcon />
          Valid
        </Button>

        <Button
          size="sm"
          variant="outline"
          className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10 dark:hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40"
          onClick={() => updateStatus("-1")}
        >
          <CircleXIcon />
          Revoke
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="flex-1">
              <DownloadIcon />
              Download
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width)">
            <DropdownMenuItem onClick={() => bulkDownload("jpg")}>
              JPG (ZIP)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => bulkDownload("pdf")}>
              PDF (ZIP)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export { BulkActions };
