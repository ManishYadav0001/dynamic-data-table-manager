import { PayloadAction, createSlice } from "@reduxjs/toolkit";

export type TableRow = Record<string, string | number | null> & { id: string };

export type TableColumn = {
  field: string;
  headerName: string;
  type?: "string" | "number";
  visible: boolean;
};

export type TableState = {
  rows: TableRow[];
  columns: TableColumn[];
  searchQuery: string;
};

const initialState: TableState = {
  rows: [
    { id: "1", name: "Alice Johnson", email: "alice@example.com", age: 28, role: "Engineer" },
    { id: "2", name: "Bob Smith", email: "bob@example.com", age: 34, role: "Manager" },
    { id: "3", name: "Charlie Lee", email: "charlie@example.com", age: 22, role: "Intern" },
    { id: "4", name: "Diana Prince", email: "diana@example.com", age: 41, role: "Director" },
    { id: "5", name: "Ethan Hunt", email: "ethan@example.com", age: 37, role: "Agent" },
    { id: "6", name: "Fiona Glenanne", email: "fiona@example.com", age: 30, role: "Analyst" },
    { id: "7", name: "George Miller", email: "george@example.com", age: 26, role: "Engineer" },
    { id: "8", name: "Hannah Brown", email: "hannah@example.com", age: 29, role: "Designer" },
    { id: "9", name: "Ian Curtis", email: "ian@example.com", age: 33, role: "Engineer" },
    { id: "10", name: "Jenny Adams", email: "jenny@example.com", age: 25, role: "Support" },
    { id: "11", name: "Karl Urban", email: "karl@example.com", age: 39, role: "Manager" },
  ],
  columns: [
    { field: "name", headerName: "Name", type: "string", visible: true },
    { field: "email", headerName: "Email", type: "string", visible: true },
    { field: "age", headerName: "Age", type: "number", visible: true },
    { field: "role", headerName: "Role", type: "string", visible: true },
  ],
  searchQuery: "",
};

type AddColumnPayload = { field: string; headerName: string; type?: "string" | "number" };

export const tableSlice = createSlice({
  name: "table",
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    addColumn(state, action: PayloadAction<AddColumnPayload>) {
      const { field, headerName, type } = action.payload;
      const exists = state.columns.some((c) => c.field === field);
      if (!exists) {
        state.columns.push({ field, headerName, type: type ?? "string", visible: true });
        // initialize field on existing rows as empty
        state.rows = state.rows.map((r) => ({ ...r, [field]: "" }));
      }
    },
    toggleColumnVisibility(state, action: PayloadAction<{ field: string; visible: boolean }>) {
      const column = state.columns.find((c) => c.field === action.payload.field);
      if (column) {
        column.visible = action.payload.visible;
      }
    },
    setRows(state, action: PayloadAction<TableRow[]>) {
      state.rows = action.payload;
    },
    upsertRows(state, action: PayloadAction<TableRow[]>) {
      const incoming = action.payload;
      const existingById = new Map(state.rows.map((r) => [r.id, r] as const));
      incoming.forEach((row) => {
        existingById.set(row.id, { ...existingById.get(row.id), ...row });
      });
      state.rows = Array.from(existingById.values());
    },
    updateCell(state, action: PayloadAction<{ id: string; field: string; value: string | number | null }>) {
      const { id, field, value } = action.payload;
      const row = state.rows.find((r) => r.id === id);
      if (row) {
        row[field] = value;
      }
    },
  },
});

export const { setSearchQuery, addColumn, toggleColumnVisibility, setRows, upsertRows, updateCell } =
  tableSlice.actions;

export default tableSlice.reducer;


