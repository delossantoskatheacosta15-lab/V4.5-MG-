"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo, Suspense } from "react";
import dynamic from 'next/dynamic';
import PropTypes from "prop-types";
import { Conexion } from "@/conexion";
import Grid from "@mui/material/Grid2";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/authContext";
import {
  Print as PrintIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  Add as AddIcon,
  AddToPhotosOutlined as AddToPhotosOutlinedIcon,
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  Search as SearchIcon
} from "@mui/icons-material";
import {
  Box, Tabs, Tab, Button, IconButton, Typography, Paper, 
  TextField, useMediaQuery, Accordion, AccordionSummary, 
  AccordionDetails, CircularProgress
} from "@mui/material";
import Swal from "sweetalert2";

// --- OPTIMIZACIÓN 1: Lazy Loading de componentes pesados ---
const Banner = dynamic(() => import("@/app/components/banner/Banner"));
const ProductosModal = dynamic(() => import("@/app/components/modals/ProductosModal"), { ssr: false });
const ClientesModal = dynamic(() => import("@/app/components/modals/ClientesModal"), { ssr: false });
const CarteraModal = dynamic(() => import("@/app/components/pedidos/cartera"), { ssr: false });
const TablaPed = dynamic(() => import("@/app/components/pedidos/tablaPed"), {
  loading: () => <CircularProgress />
});

// Hooks personalizados (se mantienen)
import useGenerarPDF from "@/app/hooks/useGenerarPDF";
import useCalculoSumaSaldo from "@/app/hooks/useCalculoSumaSaldo";

// Funciones de utilidad movidas fuera para evitar recreación
const decodeParams = (encoded) => {
  try { return JSON.parse(atob(encoded)); } catch (e) { return null; }
};

// --- COMPONENTE PRINCIPAL CON SUSPENSE ---
// Next.js requiere que useSearchParams esté envuelto en Suspense para evitar errores en la hidratación
export default function PedidosPage() {
  return (
    <Suspense fallback={<Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>}>
      <PedidosContent />
    </Suspense>
  );
}

const PedidosContent = () => {
  const { auth, pedido, setPedido } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // --- OPTIMIZACIÓN 2: Estados agrupados para reducir re-renders ---
  const [uiState, setUiState] = useState({
    loading: false,
    error: false,
    editMode: false,
    tabValue: 0
  });

  const [productosP, setProductosP] = useState([]);
  const [clienteP, setClienteP] = useState(pedido?.[0] || null);
  const [rowsEditados, setRowsEditados] = useState({});
  const [openM, setOpenM] = useState(false);

  // --- OPTIMIZACIÓN 3: Memorización de totales ---
  // Evita cálculos costosos en cada renderizado si los productos no cambian
  const totales = useCalculoSumaSaldo(productosP, uiState.tabValue);

  // --- OPTIMIZACIÓN 4: Carga de datos optimizada ---
  const cargarProductos = useCallback(async (idPedido) => {
    if (!idPedido) return;
    setUiState(prev => ({ ...prev, loading: true }));
    try {
      // Eliminamos timestamps aleatorios para aprovechar la caché del navegador
      const res = await fetch(`/api/pedidos/detalle_lineas/${idPedido}`, {
        cache: 'no-store' // Solo si la data cambia frecuentemente, si no usar default
      });
      const data = await res.json();
      if (Array.isArray(data)) setProductosP(data.filter(p => !p.TEMPORAL));
    } catch (error) {
      setUiState(prev => ({ ...prev, error: true }));
    } finally {
      setUiState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  // --- OPTIMIZACIÓN 5: Efecto de hidratación y recuperación ---
  useEffect(() => {
    const dataParam = searchParams.get("data");
    const pedidoId = searchParams.get("pedidoId");

    if (dataParam) {
      const decoded = decodeParams(dataParam);
      if (decoded?.pedidoId) cargarProductos(decoded.pedidoId);
    } else if (pedidoId) {
      cargarProductos(pedidoId);
    } else if (pedido?.[0]?.PEDIDO) {
      setClienteP(pedido[0]);
      cargarProductos(pedido[0].PEDIDO);
    }
  }, [searchParams, pedido, cargarProductos]);

  // --- OPTIMIZACIÓN 6: Funciones memorizadas ---
  const handleOpenProductos = useCallback(() => setOpenM(true), []);
  const handleCloseProductos = useCallback(() => setOpenM(false), []);

  if (uiState.loading && productosP.length === 0) {
    return <Box sx={{ textAlign: 'center', mt: 10 }}><CircularProgress /><Typography>Cargando pedido...</Typography></Box>;
  }

  return (
    <Box sx={{ width: '100%', pb: 5 }}>
      <Banner title={`Pedido: ${clienteP?.PEDIDO || "Seleccione un pedido"}`} />
      
      <Paper sx={{ m: 2, p: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography variant="h6">{clienteP?.NOMBRECLIENTE || "Cliente no identificado"}</Typography>
            <Typography variant="body2" color="textSecondary">NIT: {clienteP?.CLIENTE}</Typography>
          </Grid>
          
          <Grid size={{ xs: 12, md: 8 }} sx={{ textAlign: 'right' }}>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />} 
              onClick={handleOpenProductos}
              disabled={!uiState.editMode}
            >
              Agregar Productos
            </Button>
            <IconButton color="primary" onClick={() => window.print()}>
              <PrintIcon />
            </IconButton>
          </Grid>
        </Grid>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 3 }}>
          <Tabs value={uiState.tabValue} onChange={(_, v) => setUiState(p => ({...p, tabValue: v}))}>
            <Tab label="Productos" />
            <Tab label="Pendientes" />
            <Tab label="Cartera" />
          </Tabs>
        </Box>

        <Box sx={{ mt: 2 }}>
          {uiState.tabValue === 0 && (
            <TablaPed 
              rows={productosP} 
              loading={uiState.loading}
              editMode={uiState.editMode}
            />
          )}
        </Box>
      </Paper>

      {/* Modales cargados bajo demanda */}
      {openM && (
        <ProductosModal
          open={openM}
          onClose={handleCloseProductos}
          selectedArticles={productosP}
          addArticlesToOrder={(newProds) => {
            setProductosP(prev => [...prev, ...newProds]);
            handleCloseProductos();
          }}
        />
      )}
    </Box>
  );
};