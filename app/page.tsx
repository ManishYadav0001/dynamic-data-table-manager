"use client";

import { Container, Typography } from "@mui/material";
import DataTableManager from "@/components/DataTableManager";

export default function Home() {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Dynamic Data Table Manager
      </Typography>
      <DataTableManager />
    </Container>
  );
}
