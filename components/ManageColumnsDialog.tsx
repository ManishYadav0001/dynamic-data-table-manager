"use client";

import { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  TextField,
} from "@mui/material";
import { useAppDispatch, useAppSelector } from "@/store";
import { addColumn, toggleColumnVisibility } from "@/store/slices/tableSlice";

export default function ManageColumnsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { columns } = useAppSelector((s) => s.table);

  const [newField, setNewField] = useState("");
  const [newHeader, setNewHeader] = useState("");
  const [newType, setNewType] = useState<"string" | "number">("string");

  const sortedColumns = useMemo(() => {
    return [...columns].sort((a, b) => a.headerName.localeCompare(b.headerName));
  }, [columns]);

  const handleAdd = () => {
    const field = newField.trim();
    const header = newHeader.trim() || newField.trim();
    if (!field) return;
    dispatch(addColumn({ field, headerName: header, type: newType }));
    setNewField("");
    setNewHeader("");
    setNewType("string");
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Stack direction="row" spacing={1}>
            <TextField
              label="Field key (e.g. department)"
              size="small"
              value={newField}
              onChange={(e) => setNewField(e.target.value)}
            />
            <TextField
              label="Header name"
              size="small"
              value={newHeader}
              onChange={(e) => setNewHeader(e.target.value)}
            />
            <TextField
              label="Type"
              size="small"
              value={newType}
              onChange={(e) => setNewType(e.target.value as any)}
              placeholder="string|number"
            />
            <Button variant="contained" onClick={handleAdd}>
              Add
            </Button>
          </Stack>

          {sortedColumns.map((c) => (
            <FormControlLabel
              key={c.field}
              control={
                <Checkbox
                  checked={c.visible}
                  onChange={(e) =>
                    dispatch(
                      toggleColumnVisibility({ field: c.field, visible: e.target.checked })
                    )
                  }
                />
              }
              label={c.headerName}
            />
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}


