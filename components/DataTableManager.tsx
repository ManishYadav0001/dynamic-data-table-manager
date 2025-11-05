"use client";

import { useMemo, useRef, useState } from "react";
import { Box, Button, Stack, TextField } from "@mui/material";
import { DataGrid, GridColDef, GridRowModel } from "@mui/x-data-grid";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DownloadIcon from "@mui/icons-material/Download";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import Papa from "papaparse";
import { useAppDispatch, useAppSelector } from "@/store";
import { setSearchQuery, updateCell, upsertRows } from "@/store/slices/tableSlice";
import ManageColumnsDialog from "@/components/ManageColumnsDialog";

function toCsv(rows: Record<string, unknown>[], headerOrder: string[]) {
  const header = headerOrder.join(",");
  const body = rows
    .map((r) =>
      headerOrder
        .map((h) => {
          const val = r[h] ?? "";
          const s = String(val);
          if (s.includes(",") || s.includes("\n") || s.includes('"')) {
            return '"' + s.replaceAll('"', '""') + '"';
          }
          return s;
        })
        .join(",")
    )
    .join("\n");
  return header + "\n" + body;
}

export default function DataTableManager() {
  const dispatch = useAppDispatch();
  const { rows, columns, searchQuery } = useAppSelector((s) => s.table);
  const [isColumnsOpen, setIsColumnsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const visibleColumns = useMemo(() => columns.filter((c) => c.visible), [columns]);
  const columnFields = useMemo(() => visibleColumns.map((c) => c.field), [visibleColumns]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      columnFields.some((f) => String(r[f] ?? "").toLowerCase().includes(q))
    );
  }, [rows, searchQuery, columnFields]);

  const gridColumns: GridColDef[] = useMemo(
    () =>
      columns.map((c) => ({
        field: c.field,
        headerName: c.headerName,
        type: c.type === "number" ? "number" : "string",
        flex: 1,
        hide: !c.visible,
        editable: true,
      })),
    [columns]
  );

  const handleExport = () => {
    const orderedFields = columns.filter((c) => c.visible).map((c) => c.field);
    const csv = toCsv(filteredRows, orderedFields);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "table-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportFile = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Record<string, string | number>[];

        // Basic validation: must contain id and at least one known column
        const headers = results.meta.fields ?? [];
        if (!headers.length) {
          alert("Invalid CSV: No headers found.");
          return;
        }

        // Normalize rows and ensure string ids
        const normalized = data
          .filter((r) => Object.keys(r).length > 0)
          .map((r, idx) => ({ id: String(r.id ?? `csv-${idx + 1}`), ...r }));

        dispatch(upsertRows(normalized as any));
      },
      error: (err) => {
        alert("Failed to parse CSV: " + err.message);
      },
    });
  };

  return (
    <Stack spacing={2} sx={{ width: "100%", height: "100%" }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <TextField
          size="small"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => dispatch(setSearchQuery(e.target.value))}
        />
        <Button startIcon={<ViewColumnIcon />} onClick={() => setIsColumnsOpen(true)}>
          Manage Columns
        </Button>
        <input
          type="file"
          accept=".csv"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleImportFile(f);
            e.currentTarget.value = "";
          }}
        />
        <Button startIcon={<UploadFileIcon />} onClick={handleImportClick}>
          Import CSV
        </Button>
        <Button startIcon={<DownloadIcon />} onClick={handleExport}>
          Export CSV
        </Button>
      </Stack>

      <Box sx={{ height: 600, width: "100%" }}>
        <DataGrid
          rows={filteredRows}
          columns={gridColumns}
          pageSizeOptions={[10]}
          initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
          disableRowSelectionOnClick
          processRowUpdate={(newRow: GridRowModel, oldRow: GridRowModel) => {
            Object.keys(newRow).forEach((k) => {
              if (newRow[k] !== oldRow[k]) {
                dispatch(
                  updateCell({ id: String(newRow.id), field: k, value: newRow[k] as any })
                );
              }
            });
            return newRow;
          }}
        />
      </Box>

      <ManageColumnsDialog open={isColumnsOpen} onClose={() => setIsColumnsOpen(false)} />
    </Stack>
  );
}


