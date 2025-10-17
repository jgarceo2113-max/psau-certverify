"use client";

import { Users } from "@/aactions/shared/types";
import { DataTable } from "@/components/shared/data-table";
import { TablePagination } from "@/components/shared/data-table-pagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatRelativeDate, getInitials } from "@/lib/utils";
import {
  ColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortDirection,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowDownWideNarrowIcon,
  ArrowUpDownIcon,
  ArrowUpWideNarrowIcon,
} from "lucide-react";
import {
  useUsersActions,
  useUsersState,
} from "../../lib/context/data-provider";
import { RowAction } from "../actions";

const getSortIcon = (isSorted: false | SortDirection) => {
  if (isSorted === "asc") {
    return <ArrowDownWideNarrowIcon className="size-4" />;
  }
  if (isSorted === "desc") {
    return <ArrowUpWideNarrowIcon className="size-4" />;
  }
  return <ArrowUpDownIcon className="opacity-30 size-4" />;
};

const UsersTableContent = () => {
  const {
    data,
    sorting,
    columnFilters,
    columnVisibility,
    rowSelection,
    total,
    page,
    pageSize,
    loading,
  } = useUsersState();

  const {
    setPage,
    setPageSize,
    setSorting,
    setColumnFilters,
    setColumnVisibility,
    setRowSelection,
    updateStatus,
    updateRole,
  } = useUsersActions();

  const columns: ColumnDef<Users>[] = [
    {
      accessorKey: "avatarId",
      id: "avatarId",
      header: "Profile",
      cell: ({ row }) => {
        const avatarId = row.getValue("avatarId") as string;
        const username = row.getValue("name") as string;
        return (
          <Avatar className="size-8">
            {avatarId ? (
              <AvatarImage
                src={`/api/avatars?fileId=${avatarId}`}
                alt={username}
              />
            ) : null}
            <AvatarFallback className="bg-foreground text-background rounded-lg">
              {getInitials(username)}
            </AvatarFallback>
          </Avatar>
        );
      },
    },
    {
      accessorKey: "$id",
      header: ({ column }) => (
        <button
          type="button"
          className="flex items-center gap-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          ID
          {getSortIcon(column.getIsSorted())}
        </button>
      ),
      cell: ({ row }) => (
        <Badge variant="secondary">{row.getValue("$id")}</Badge>
      ),
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <button
          type="button"
          className="flex items-center gap-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Recipient Name
          {getSortIcon(column.getIsSorted())}
        </button>
      ),
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-muted-foreground max-w-[200px] truncate flex items-center gap-2">
          {row.getValue("email")}
        </div>
      ),
    },
    {
      accessorKey: "isEmailVerified",
      id: "isEmailVerified",
      header: "Email Verified",
      cell: ({ row }) => {
        const isVerified = row.getValue("isEmailVerified") as boolean;
        return (
          <div className="text-muted-foreground max-w-[200px] truncate flex items-center gap-2">
            <Badge variant={isVerified ? "default" : "outline"}>
              {isVerified ? "Verified" : "Unverified"}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "role",
      header: ({ column }) => (
        <button
          type="button"
          className="flex items-center gap-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Role
          {getSortIcon(column.getIsSorted())}
        </button>
      ),
      cell: ({ row }) => (
        <div className="font-medium capitalize">{row.getValue("role")}</div>
      ),
    },
    {
      accessorKey: "isBlocked",
      id: "isBlocked",
      header: "Banned",
      cell: ({ row }) => {
        const isBlocked = row.getValue("isBlocked") as boolean;
        return <div className="font-medium">{isBlocked ? "Yes" : "No"}</div>;
      },
    },
    {
      accessorKey: "$createdAt",
      header: ({ column }) => (
        <button
          type="button"
          className="flex items-center gap-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Created At
          {getSortIcon(column.getIsSorted())}
        </button>
      ),
      cell: ({ row }) => (
        <div className="font-medium">
          {formatRelativeDate(row.getValue("$createdAt"))}
        </div>
      ),
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const id = row.getValue("$id") as string;
        const role = row.getValue("role") as string;
        const status = row.getValue("isBlocked") as boolean;

        return (
          <RowAction
            id={id}
            role={role}
            isBanned={status}
            setStatus={(s) => updateStatus(id, s)}
            setRole={(r) => updateRole(id, r)}
          />
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.$id,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination: { pageIndex: page - 1, pageSize },
    },
    manualPagination: true,
    manualSorting: true,
    pageCount: Math.ceil(total / pageSize),
  });

  return (
    <div className="space-y-2">
      <DataTable
        table={table}
        colCount={columns.length}
        loading={loading}
        loadingMessage="Loading users..."
        emptyMessage="No users registered"
      />
      <Separator />
      <TablePagination
        page={page}
        total={total}
        pageSize={pageSize}
        loading={loading}
        setPage={setPage}
        setPageSize={setPageSize}
      />
    </div>
  );
};

export { UsersTableContent };
