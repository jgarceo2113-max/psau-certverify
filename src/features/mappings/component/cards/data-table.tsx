"use client";

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  type Row,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeftIcon, ChevronRightIcon, Trash2Icon } from "lucide-react";
import type React from "react";
import { memo, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow as TTableRow,
} from "@/components/ui/table";
import { type DataRow, useData } from "../../contexts";
import { useAppActions, useTableColumns } from "../../hooks";
import { CardWrapper } from "../layout/card-wrapper";

// Memoized table row to prevent rerenders when other rows change
const TableRow = memo<{
  row: Row<DataRow>;
  isActive: boolean;
  onRowClick: (id: string) => void;
  onRowDelete: (id: string, e: React.MouseEvent) => void;
}>(({ row, isActive, onRowClick, onRowDelete }) => {
  const handleClick = useCallback(() => {
    onRowClick(row.original.id);
  }, [onRowClick, row.original.id]);

  const handleDelete = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      onRowDelete(row.original.id, e);
    },
    [onRowDelete, row.original.id],
  );

  return (
    <TTableRow
      data-state={isActive ? "selected" : undefined}
      className="cursor-pointer hover:bg-muted/50"
      onClick={handleClick}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="py-2">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
      <TableCell className="py-2 text-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDelete}
          className="size-8 p-0 text-destructive hover:text-destructive"
        >
          <Trash2Icon className="size-4" />
        </Button>
      </TableCell>
    </TTableRow>
  );
});

// Memoized pagination component to prevent unnecessary rerenders
const PaginationControls = memo<{
  table: any;
  paginationInfo: {
    start: number;
    end: number;
    total: number;
    pageIndex: number;
    pageCount: number;
  };
}>(({ table, paginationInfo }) => (
  <div className="flex flex-col sm:flex-row gap-2 items-center sm:justify-between">
    <div className="text-sm text-muted-foreground">
      Showing {paginationInfo.start} to {paginationInfo.end} of{" "}
      {paginationInfo.total} entries
    </div>
    <div className="flex items-center space-x-2 order-first sm:order-last">
      <Button
        variant="outline"
        size="icon"
        onClick={() => table.previousPage()}
        disabled={!table.getCanPreviousPage()}
      >
        <ChevronLeftIcon />
      </Button>
      <div className="flex items-center space-x-1">
        <span className="text-sm">Page</span>
        <span className="text-sm font-medium">
          {paginationInfo.pageIndex + 1} of {paginationInfo.pageCount}
        </span>
      </div>
      <Button
        variant="outline"
        size="icon"
        onClick={() => table.nextPage()}
        disabled={!table.getCanNextPage()}
      >
        <ChevronRightIcon />
      </Button>
    </div>
  </div>
));

// Memoized table header to prevent rerenders
const TableHeaderComponent = memo<{ table: any }>(({ table }) => (
  <TableHeader>
    {table.getHeaderGroups().map((headerGroup: any) => (
      <TTableRow key={headerGroup.id}>
        {headerGroup.headers.map((header: any) => (
          <TableHead key={header.id} className="font-medium">
            {header.isPlaceholder
              ? null
              : flexRender(header.column.columnDef.header, header.getContext())}
          </TableHead>
        ))}
        <TableHead className="w-12">Actions</TableHead>
      </TTableRow>
    ))}
  </TableHeader>
));

const DataTable = memo(() => {
  const { state, placeholders } = useData();
  const { setActiveRow, deleteRow } = useAppActions();

  const placeholderMap = useMemo(() => {
    return placeholders.reduce<Record<string, string>>((acc, ph) => {
      acc[ph.key] = ph.label;
      return acc;
    }, {});
  }, [placeholders]);

  const columns = useTableColumns(state.data, placeholderMap);

  const table = useReactTable<DataRow>({
    data: state.data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 10 },
    },
  });

  // Stable callbacks that won't cause row rerenders
  const handleRowClick = useCallback(
    (rowId: string) => setActiveRow(rowId),
    [setActiveRow],
  );

  const handleRowDelete = useCallback(
    (rowId: string, event: React.MouseEvent) => {
      event.stopPropagation();
      deleteRow(rowId);
    },
    [deleteRow],
  );

  const paginationInfo = useMemo(() => {
    const { pageIndex, pageSize } = table.getState().pagination;
    return {
      start: pageIndex * pageSize + 1,
      end: Math.min((pageIndex + 1) * pageSize, state.data.length),
      total: state.data.length,
      pageIndex,
      pageCount: table.getPageCount(),
    };
  }, [state.data.length, table.getState().pagination, table.getPageCount()]);

  const rows = table.getRowModel().rows;
  const hasData = rows.length > 0;

  return (
    <div className="space-y-2">
      <div className="rounded-md border">
        {hasData ? (
          <Table>
            <TableHeaderComponent table={table} />
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row.original.id}
                  row={row}
                  isActive={state.activeRowId === row.original.id}
                  onRowClick={handleRowClick}
                  onRowDelete={handleRowDelete}
                />
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="p-10 block">
            <p className="text-sm text-muted-foreground text-center">
              No data to display. To get started, please upload a file or add
              your first row.
            </p>
          </div>
        )}
      </div>

      {hasData && (
        <PaginationControls table={table} paginationInfo={paginationInfo} />
      )}
    </div>
  );
});

const DataTableWrapper = memo(() => (
  <CardWrapper group="dataPreview">
    <DataTable />
  </CardWrapper>
));

export { DataTableWrapper as DataTable };
