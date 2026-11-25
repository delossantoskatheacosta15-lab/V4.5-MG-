"use client";

import { useState, useEffect } from "react";

const useCalculoSumaSaldo = (productosP, value) => {
  const [sumaSaldoTotal, setSumaSaldoTotal] = useState(0);
  const [sumaSaldoTotalDESC, setSumaSaldoTotalDESC] = useState(0);
  const [subTotalAFacturar, setSubTotalAFacturar] = useState(0);
  const [totalAFacturar, setTotalAFacturar] = useState(0);
  const [iva19, setIva19] = useState(0);
  const [iva5, setIva5] = useState(0);

  // Valores formateados para mostrar en UI
  const [formattedValues, setFormattedValues] = useState({
    sumaSaldoTotal: "0",
    sumaSaldoTotalDESC: "0",
    subTotalAFacturar: "0",
    totalAFacturar: "0",
    iva19: "0",
    iva5: "0",
  });

  useEffect(() => {
    if (Array.isArray(productosP) && productosP.length > 0) {
      // Calcular valores numéricos puros (sin formatear)
      const sumaSaldo = productosP.reduce((sum, producto) => {
        return sum + producto.CPed * producto.PRECIO;
      }, 0);

      const sumaSaldoDESC = productosP.reduce((sum, producto) => {
        const precioConDescuento =
          producto.PRECIO * (1 - producto.PORC_DCTO / 100);
        const precioConIVA =
          precioConDescuento * (1 + producto.PORC_IMPUESTO / 100);
        return sum + producto.CPed * precioConIVA;
      }, 0);

      let sumaSubTotalAFact = 0;
      let sumaTotalAFact = 0;
      let sumaIVA19 = 0;
      let sumaIVA5 = 0;

      productosP.forEach((producto) => {
        const cantidadAFacturar =
          parseFloat(
            producto.AFACT ||
              producto.CANTIDAD_A_FACTURA ||
              producto.cantafact ||
              0,
          ) || 0;
        const precioUnitario = parseFloat(producto.PRECIO) || 0;
        const descuento = parseFloat(producto.PORC_DCTO) / 100 || 0;
        const iva = parseFloat(producto.PORC_IMPUESTO) / 100 || 0;

        if (cantidadAFacturar > 0 && precioUnitario > 0) {
          const subtotal = precioUnitario * cantidadAFacturar;
          sumaSubTotalAFact += subtotal;

          const baseImponible = subtotal * (1 - descuento);
          const valorIVA = baseImponible * iva;
          const totalConIva = baseImponible + valorIVA;

          sumaTotalAFact += totalConIva;

          if (Math.abs(iva - 0.19) < 0.001) {
            sumaIVA19 += valorIVA;
          } else if (Math.abs(iva - 0.05) < 0.001) {
            sumaIVA5 += valorIVA;
          }
        }
      });

      // Guardar valores numéricos puros (para enviar al backend)
      setSumaSaldoTotal(sumaSaldo);
      setSumaSaldoTotalDESC(sumaSaldoDESC);
      setSubTotalAFacturar(sumaSubTotalAFact);
      setTotalAFacturar(sumaTotalAFact);
      setIva19(sumaIVA19);
      setIva5(sumaIVA5);

      // Formatear para mostrar en UI (con toLocaleString)
      setFormattedValues({
        sumaSaldoTotal: Math.round(sumaSaldo).toLocaleString("es-CO"),
        sumaSaldoTotalDESC: Math.round(sumaSaldoDESC).toLocaleString("es-CO"),
        subTotalAFacturar:
          Math.round(sumaSubTotalAFact).toLocaleString("es-CO"),
        totalAFacturar: Math.round(sumaTotalAFact).toLocaleString("es-CO"),
        iva19: Math.round(sumaIVA19).toLocaleString("es-CO"),
        iva5: Math.round(sumaIVA5).toLocaleString("es-CO"),
      });
    }
  }, [productosP]);

  return {
    // Valores numéricos (para enviar al backend)
    numericSumaSaldoTotal: sumaSaldoTotal,
    numericSumaSaldoTotalDESC: sumaSaldoTotalDESC,
    numericSubTotalAFacturar: subTotalAFacturar,
    numericTotalAFacturar: totalAFacturar,
    numericIva19: iva19,
    numericIva5: iva5,

    // Valores formateados (para mostrar en UI)
    sumaSaldoTotal: formattedValues.sumaSaldoTotal,
    sumaSaldoTotalDESC: formattedValues.sumaSaldoTotalDESC,
    subTotalAFacturar: formattedValues.subTotalAFacturar,
    totalAFacturar: formattedValues.totalAFacturar,
    iva19: formattedValues.iva19,
    iva5: formattedValues.iva5,
  };
};

export default useCalculoSumaSaldo;
