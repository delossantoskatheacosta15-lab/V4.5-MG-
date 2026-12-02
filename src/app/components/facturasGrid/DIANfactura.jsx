"use client";

import jsPDF from "jspdf";
import { format } from "date-fns";
import JsBarcode from "jsbarcode";
import QRCode from "qrcode";

const generarFacturaDIAN = async (
  fac,
  productos,
  totales,
  clienteDatos,
  abrirEnEstaPestana = false,
) => {
  const pdf = new jsPDF("portrait", "pt", "letter");
  // Helvetica: fuente estándar de PDF (normal y negrita, con tildes y ñ).
  // No usar "Sora": es una fuente variable que jsPDF incrusta mal y el PDF
  // se ve dañado; además no existe en negrita.
  const FUENTE = "helvetica";
  pdf.setFont(FUENTE, "normal");

  // Generar código de barras - MODIFICADO
  const generarCodigoBarras = () => {
    try {
      // Función para procesar el NIT según las condiciones
      const procesarNITParaCodigoBarras = (nitReceptor) => {
        // 1. Remover cualquier caracter que no sea número
        const soloNumeros = nitReceptor
          ? nitReceptor.toString().replace(/\D/g, "")
          : "";

        // 2. Tomar solo los primeros 12 dígitos (si hay más)
        const primeros12Digitos = soloNumeros.substring(0, 12);

        // 3. Rellenar con ceros a la izquierda hasta completar 12 caracteres
        const nitCompleto = primeros12Digitos.padStart(12, "0");

        // 4. Construir el código completo
        return `(415)7709998067837(8020)${nitCompleto}`;
      };

      const textoCodigoBarras = procesarNITParaCodigoBarras(fac.NIT_RECEPTOR);

      const canvas = document.createElement("canvas");
      JsBarcode(canvas, textoCodigoBarras, {
        format: "CODE128",
        width: 2,
        height: 50,
        displayValue: false,
        background: "#ffffff",
        lineColor: "#000000",
        margin: 5,
      });
      return {
        dataURL: canvas.toDataURL("image/png"),
        texto: textoCodigoBarras,
      };
    } catch (error) {
      console.error("Error generando código de barras:", error);
      return null;
    }
  };

  const generarQRAltaCalidad = async (datos) => {
    try {
      const canvas = document.createElement("canvas");
      const size = 400;
      canvas.width = size;
      canvas.height = size;

      await QRCode.toCanvas(canvas, datos, {
        width: size,
        margin: 4,
        errorCorrectionLevel: "M",
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      });

      return canvas.toDataURL("image/png");
    } catch (error) {
      console.error("Error generando QR de alta calidad:", error);
      return null;
    }
  };

  // Extraer información de la factura
  const numeroFactura = fac.FACTURA || "000000";
  // Cambiamos la llamada a generarCodigoBarras, ahora no recibe parámetro
  const resultadoCodigoBarras = generarCodigoBarras();
  const barcodeDataURL = resultadoCodigoBarras?.dataURL || null;
  const textoCodigoBarras =
    resultadoCodigoBarras?.texto || "(415)7709998067837(8020)000000000000";

  // Usar valores de la API
  const subtotal = parseFloat(fac.TOTAL_MERCADERIA) || 0;
  const descuento = ".0";
  const iva = parseFloat(fac.TOTAL_IMPUESTO1) || 0;
  const total = parseFloat(fac.TOTAL_FACTURA) || 0;
  const neto = subtotal;

  const width = 150;
  const originalWidth = 200;
  const originalHeight = 115;
  const ratio = originalHeight / originalWidth;
  const height = width * ratio;

  let qrCabecera = null;

  async function encabezado() {
    pdf.addImage("/logo3_factura.png", "PNG", 20, 22, 118, 118 * ratio);

    pdf.setFontSize(9);
    pdf.setFont(FUENTE, "bold");
    pdf.text("MIGUEL GOMEZ Y CIA S.A.S", 150, 30);
    pdf.setFont(FUENTE, "normal");
    pdf.setFontSize(8);
    pdf.text(`NIT: ${fac.NIT_EMISOR || "890900137"}-1`, 150, 40);
    pdf.text("Tel (4)6043380 - 3203509705", 150, 55);
    pdf.text("Calle 100 sur No. 45-345", 150, 64);
    pdf.text("Parque logístico Quality Center", 150, 73);
    pdf.text("La Estrella, Antioquia", 150, 82);
    pdf.text("www.miguelgomez.com.co", 150, 98);

    pdf.setFontSize(6.8);
    pdf.text("IVA régimen común No. 11-00-05", 300, 28);
    pdf.text("No somos grandes contribuyentes", 300, 36);
    pdf.setFont(FUENTE, "bold");
    pdf.text("Somos autorretenedores del impuesto sobre la renta", 300, 44);
    pdf.setFont(FUENTE, "normal");
    pdf.text("Resolución 010997 de 17/12/2013", 300, 52);
    pdf.text("No somos retenedores del impuesto sobre las ventas", 300, 60);

    pdf.text("Documento Oficial de Autorización Numeración de", 300, 72);
    pdf.text(`Facturación Electrónica No. ${fac.RESOLUCION || ""}`, 300, 80);
    pdf.text(
      `de ${
        fac.FECHA_RESOLUCION
          ? format(new Date(fac.FECHA_RESOLUCION), "yyyy-MM-dd HH:mm:ss")
          : ""
      }`,
      300,
      88,
    );

    pdf.text("autoriza del No. FE36001 al FE440000", 300, 96);
    pdf.text("vigencia 12 meses", 300, 104);

    // CÓDIGO QR DIAN
    try {
      const fechaExpedicion = fac.FECHA
        ? format(new Date(fac.FECHA), "yyyy-MM-dd")
        : format(new Date(), "yyyy-MM-dd");

      // FORMATO DIAN ESTÁNDAR con información real
      const datosQR = [fac.SELLOSAT].join("|");

      if (!qrCabecera) qrCabecera = await generarQRAltaCalidad(datosQR);
      const qrDataURL = qrCabecera;

      if (qrDataURL) {
        const qrSize = 100;
        const qrX = 480;
        const qrY = 10;

        pdf.setFillColor(255, 255, 255);
        pdf.rect(qrX - 2, qrY - 2, qrSize + 4, qrSize + 4, "F");
        pdf.addImage(qrDataURL, "PNG", qrX, qrY, qrSize, qrSize);
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.5);
        pdf.rect(qrX, qrY, qrSize, qrSize);
      }
    } catch (error) {
      console.error("Error generando QR:", error);
    }
  }

  // En las páginas 2, 3, ... el contenido empieza debajo de la cabecera
  // (que se repite en todas las páginas, igual que la factura de Softland).
  const Y_INICIO_CONTINUACION = 222;

  function dibujarTitulo() {
    pdf.setFont(FUENTE, "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(0, 0, 0);
    pdf.text(`FACTURA ELECTRÓNICA DE VENTA  No. ${fac.FACTURA}`, 590, 134, {
      align: "right",
    });
    pdf.setFont(FUENTE, "normal");
  }

  pdf.line(20, 120, 590, 120);
  await encabezado();
  dibujarTitulo();

  // Info cliente
  function infoCliente() {
    pdf.setFontSize(8);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.7);

    // Lineas para el recuadro de la info de cliente
    pdf.line(20, 140, 590, 140);
    pdf.line(20, 140, 20, 210);
    pdf.line(360, 140, 360, 210);
    pdf.line(20, 210, 590, 210);
    pdf.line(590, 140, 590, 210);

    const filasCliente = [
      ["Cliente:", fac.NOMBRE],
      ["Razón Social:", fac.ALIAS],
      ["Nit / Cédula:", fac.NIT_RECEPTOR],
      ["Teléfono:", fac.TEL1],
      ["Dirección:", fac.DIR_EMBAR || fac.DIR_FAC],
      ["Municipio:", fac.CIUDEPT],
    ];
    filasCliente.forEach(([etiqueta, valor], i) => {
      const y = 151 + i * 10;
      pdf.setFont(FUENTE, "bold");
      pdf.text(etiqueta, 25, y);
      pdf.setFont(FUENTE, "normal");
      const texto = pdf.splitTextToSize(String(valor || "N/D"), 270)[0];
      pdf.text(texto, 85, y);
    });
  }

  infoCliente();

  function infoFactura() {
    pdf.setFontSize(7);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.45);

    const fechaExpedicion = fac.FECHA
      ? format(new Date(fac.FECHA), "dd-MM-yyyy")
      : "N/D";

    // Calcular fecha de vencimiento basada en días neto
    let fechaVencimiento = "N/D";
    if (fac.FECHA && fac.DIAS_NETO) {
      const fechaExp = new Date(fac.FECHA);
      fechaExp.setDate(fechaExp.getDate() + parseInt(fac.DIAS_NETO));
      fechaVencimiento = format(fechaExp, "dd-MM-yyyy");
    }

    // Cada valor va justo después de su etiqueta (según el ancho real del texto)
    // y se reduce de tamaño si no cabe antes del límite indicado.
    const campo = (etiqueta, valor, x, y, limiteX) => {
      pdf.setFont(FUENTE, "normal");
      pdf.setFontSize(7);
      pdf.text(etiqueta, x, y);
      const xValor = x + pdf.getTextWidth(etiqueta) + 4;
      pdf.setFont(FUENTE, "bold");
      pdf.setFontSize(8);
      const texto = String(valor ?? "");
      const disponible = limiteX - xValor;
      const ancho = pdf.getTextWidth(texto);
      if (ancho > disponible && disponible > 0) {
        pdf.setFontSize(Math.max(5.5, (disponible / ancho) * 8));
      }
      pdf.text(texto, xValor, y);
      pdf.setFontSize(8);
    };

    campo("Fecha de Expedición:", fechaExpedicion, 365, 150, 474);
    campo("Fecha Vencimiento:", fechaVencimiento, 478, 150, 588);
    campo("Vendedor:", `${fac.VENDEDOR || ""} - ${fac.NOM_VEN || "N/D"}`, 365, 165, 518);
    campo("Plazo en días:", String(fac.DIAS_NETO || "0"), 522, 165, 585);
    campo("Facturación:", fac.CreatedBy || "N/D", 365, 180, 474);
    campo("Forma Pago:", fac.FORMA_PAGO || "", 478, 180, 588);
    campo("Pedido:", fac.PEDIDO || "N/D", 365, 195, 588);
    pdf.setFont(FUENTE, "normal");

    pdf.line(365, 155, 580, 155);
    pdf.line(365, 170, 580, 170);
    pdf.line(365, 185, 580, 185);
  }

  infoFactura();

  const columnas = [
    { nombre: "REF.", ancho: 55, alineacion: "left", posX: 20 },
    { nombre: "CANT.", ancho: 45, alineacion: "right", posX: 75 },
    { nombre: "UND", ancho: 40, alineacion: "center", posX: 120 },
    { nombre: "DESCRIPCIÓN", ancho: 190, alineacion: "left", posX: 160 },
    { nombre: "IVA", ancho: 40, alineacion: "right", posX: 350 },
    { nombre: "DCTO %", ancho: 45, alineacion: "right", posX: 390 },
    { nombre: "VALOR UNITARIO", ancho: 75, alineacion: "right", posX: 435 },
    { nombre: "VALOR TOTAL", ancho: 80, alineacion: "right", posX: 510 },
  ];

  function dibujarEncabezadosTabla(startY) {
    pdf.setFontSize(7);
    pdf.setFont(FUENTE, "bold");

    const alturaFondo = 14;

    // Fondo gris con un solo borde y separadores de columna
    pdf.setFillColor(225, 225, 225);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.75);
    pdf.rect(20, startY, 570, alturaFondo, "FD");
    pdf.setLineWidth(0.5);
    [75, 120, 160, 350, 390, 435, 510].forEach((x) => {
      pdf.line(x, startY, x, startY + alturaFondo);
    });
    pdf.setTextColor(0, 0, 0);

    columnas.forEach((col) => {
      const textY = startY + alturaFondo / 2 + 2.5;
      let textoMostrar = col.nombre;

      if (col.nombre === "VALOR UNITARIO") {
        textoMostrar = "V. UNIT.";
      } else if (col.nombre === "VALOR TOTAL") {
        textoMostrar = "V. TOTAL";
      } else if (col.nombre === "DESCRIPCIÓN") {
        textoMostrar = "DESCRIPCIÓN";
      }

      if (col.alineacion === "right") {
        const posXTexto = col.posX + col.ancho - 3;
        pdf.text(textoMostrar, posXTexto, textY, { align: "right" });
      } else if (col.alineacion === "center") {
        const textWidth = pdf.getTextWidth(textoMostrar);
        const centeredX = col.posX + (col.ancho - textWidth) / 2;
        pdf.text(textoMostrar, centeredX, textY);
      } else {
        pdf.text(textoMostrar, col.posX + 2, textY);
      }
    });

    pdf.setFont(FUENTE, "normal");
    return startY + alturaFondo;
  }

  const startYTabla = dibujarEncabezadosTabla(220);

  const formatearCantidad = (valor) => {
    const num = parseFloat(valor) || 0;
    return num.toLocaleString("es-CO", { maximumFractionDigits: 2 });
  };

  const formatearDecimal = (valor) => {
    const num = parseFloat(valor) || 0;
    return num.toLocaleString("es-CO", { maximumFractionDigits: 1 });
  };

  const formatearValor = (valor) => {
    const num = parseFloat(valor) || 0;
    return Math.round(num).toLocaleString("es-CO");
  };

  const formatearNumeroColombiano = (valor) => {
    const num = parseFloat(valor) || 0;
    return num.toLocaleString("es-CO", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  // ==============================================
  // NUEVO: SISTEMA HÍBRIDO DE ALTURA DE TABLA
  // ==============================================

  // 1. Configuración de alturas
  const ALTURA_MAXIMA_TABLA = 100; // Altura máxima deseada para la tabla (en puntos)
  const ALTURA_MINIMA_POR_FILA = 13; // Altura mínima por fila
  const INTERLINEA_DESC = 8.5; // Distancia entre líneas de la descripción

  // Alto de una fila según cuántas líneas ocupa la descripción
  const altoFila = (numLineas) =>
    Math.max(ALTURA_MINIMA_POR_FILA, numLineas * INTERLINEA_DESC + 4.5);
  // Línea base de la primera línea de descripción (bloque centrado en la fila)
  const baseDescripcion = (topeFila, alto, numLineas) =>
    topeFila + (alto - numLineas * INTERLINEA_DESC) / 2 + 6.3;
  // Línea base de las demás columnas (centradas en la fila)
  const baseColumna = (topeFila, alto) => topeFila + alto / 2 + 2.5;

  // 2. Función para calcular altura total de productos
  const calcularAlturaTotalProductos = (productos, pdf, anchoDisponible) => {
    let alturaTotal = 0;

    productos.forEach((producto) => {
      let descripcion = producto.DESCRIPCION || "";
      // Limpiar descripción igual que en el render
      descripcion = descripcion
        .replace(/[\x00-\x1F\x7F-\x9F]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      // Calcular altura de esta fila
      let lineasDescripcion = [descripcion];
      let alturaFila = ALTURA_MINIMA_POR_FILA;

      try {
        lineasDescripcion = pdf.splitTextToSize(descripcion, anchoDisponible);
        alturaFila = altoFila(lineasDescripcion.length);
      } catch (error) {
        // Si hay error, usar altura mínima
        alturaFila = ALTURA_MINIMA_POR_FILA;
      }

      alturaTotal += alturaFila;
    });

    return alturaTotal;
  };

  // Calcular ancho disponible para la descripción
  const columnaDesc = columnas[3];
  const columnaIva = columnas[4];
  const anchoDisponible = columnaIva.posX - columnaDesc.posX - 6;

  // Calcular altura total que ocuparán todos los productos
  const alturaTotalProductos = calcularAlturaTotalProductos(
    productos,
    pdf,
    anchoDisponible,
  );

  // Variable para controlar el modo
  let usarModoFijo = false;
  let alturaTablaFinal = ALTURA_MAXIMA_TABLA;

  // Decidir qué modo usar
  if (alturaTotalProductos <= ALTURA_MAXIMA_TABLA) {
    // MODO FIJO: Los productos caben en la altura máxima
    usarModoFijo = true;
    alturaTablaFinal = ALTURA_MAXIMA_TABLA; // Usar altura fija
  } else {
    // MODO DINÁMICO: Los productos no caben, usar paginación
    usarModoFijo = false;
    alturaTablaFinal = alturaTotalProductos; // Usar altura total real
  }

  let currentY = startYTabla;
  pdf.setFont(FUENTE, "normal");
  pdf.setFontSize(7);

  // Variables para calcular totales
  let sumaValorTotal = 0;
  let sumaDescuentoLinea = 0;
  let contadorArticulos = 0;

  // 3. IMPLEMENTACIÓN DEL MODO FIJO
  if (usarModoFijo) {
    // Crear un contenedor con altura fija
    const contenedorY = currentY;
    const alturaContenedor = alturaTablaFinal;

    // Contenedor de productos con borde suave y filas separadas.
    pdf.setFillColor(255, 255, 255);
    pdf.rect(20, contenedorY, 570, alturaContenedor, "F");
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.75);
    pdf.rect(20, contenedorY, 570, alturaContenedor);

    let yPosInterna = contenedorY; // Las filas empiezan justo bajo el encabezado

    // Renderizar productos dentro del contenedor
    productos.forEach((producto) => {
      const referencia = producto.ARTICULO || "";
      const cantidad = formatearCantidad(producto.CANTIDAD);

      let unidad = "UND";
      if (producto.UNIDAD_VENTA) {
        unidad = producto.UNIDAD_VENTA;
      }

      let descripcion = producto.DESCRIPCION || "";
      descripcion = descripcion
        .replace(/[\x00-\x1F\x7F-\x9F]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      const ivaValor = formatearDecimal(producto.ART_IMP_POR || "0");

      let descuentoValor = "0";
      if (
        producto.DESC_TOT_LINEA !== undefined &&
        producto.DESC_TOT_LINEA !== null &&
        producto.CANTIDAD !== undefined &&
        producto.CANTIDAD !== null &&
        producto.PRECIO_UNITARIO !== undefined &&
        producto.PRECIO_UNITARIO !== null
      ) {
        const descuentoTotalLinea = parseFloat(producto.DESC_TOT_LINEA) || 0;
        const cantidadNum = parseFloat(producto.CANTIDAD) || 0;
        const precioUnitario = parseFloat(producto.PRECIO_UNITARIO) || 0;
        const totalSinDescuento = cantidadNum * precioUnitario;

        if (totalSinDescuento > 0) {
          const porcentajeDescuento =
            (descuentoTotalLinea / totalSinDescuento) * 100;
          descuentoValor = formatearDecimal(porcentajeDescuento);
        }
      } else if (producto.PORDESC) {
        descuentoValor = formatearDecimal(producto.PORDESC);
      }

      const valorUnitario = formatearValor(producto.PRECIO_UNITARIO || 0);
      const valorTotal = formatearValor(producto.PRECIO_TOTAL || 0);

      // Calcular altura de fila
      let lineasDescripcion = [descripcion];
      let alturaFila = ALTURA_MINIMA_POR_FILA;

      try {
        lineasDescripcion = pdf.splitTextToSize(descripcion, anchoDisponible);
        alturaFila = altoFila(lineasDescripcion.length);
      } catch (error) {
        alturaFila = ALTURA_MINIMA_POR_FILA;
      }

      // Verificar si hay espacio en el contenedor
      if (yPosInterna + alturaFila <= contenedorY + alturaContenedor) {
        // Renderizar la fila
        const datos = [
          referencia,
          cantidad,
          unidad,
          "",
          ivaValor,
          descuentoValor,
          valorUnitario,
          valorTotal,
        ];

        // Mostrar cada dato
        datos.forEach((texto, colIndex) => {
          const col = columnas[colIndex];

          if (colIndex === 3) {
            // Descripción multilínea
            lineasDescripcion.forEach((linea, i) => {
              const xPos = Math.min(col.posX + 2, columnaIva.posX - 5);
              pdf.text(
                linea,
                xPos,
                baseDescripcion(yPosInterna, alturaFila, lineasDescripcion.length) +
                  i * INTERLINEA_DESC,
              );
            });
          } else {
            const textY = baseColumna(yPosInterna, alturaFila);

            if (col.alineacion === "right") {
              const textoStr = texto.toString();
              const maxX = col.posX + col.ancho - 3;
              pdf.text(textoStr, maxX, textY, { align: "right" });
            } else if (col.alineacion === "center") {
              const textoStr = texto.toString();
              const textWidth = pdf.getTextWidth(textoStr);
              const centeredX = col.posX + (col.ancho - textWidth) / 2;
              pdf.text(textoStr, centeredX, textY);
            } else {
              const textoStr = texto.toString();
              pdf.text(textoStr, col.posX + 2, textY);
            }
          }
        });

        // Actualizar posición interna
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.4);
        pdf.line(20, yPosInterna + alturaFila, 590, yPosInterna + alturaFila);
        yPosInterna += alturaFila;

        // Actualizar totales
        sumaValorTotal += parseFloat(producto.PRECIO_TOTAL) || 0;
        sumaDescuentoLinea += parseFloat(producto.DESC_TOT_LINEA) || 0;
        contadorArticulos++;
      }
    });

    // Actualizar currentY para el resto del documento
    currentY = contenedorY + alturaContenedor;
  } else {
    // 4. MODO DINÁMICO (código actual con paginación)
    productos.forEach((producto) => {
      if (currentY > 700) {
        pdf.addPage();
        currentY = dibujarEncabezadosTabla(Y_INICIO_CONTINUACION);
        pdf.setFontSize(7);
        pdf.setFont(FUENTE, "normal"); // <--- Restaurar normal
      }

      const referencia = producto.ARTICULO || "";
      const cantidad = formatearCantidad(producto.CANTIDAD);

      let unidad = "UND";
      if (producto.UNIDAD_VENTA) {
        unidad = producto.UNIDAD_VENTA;
      }

      let descripcion = producto.DESCRIPCION || "";

      descripcion = descripcion
        .replace(/[\x00-\x1F\x7F-\x9F]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      const ivaValor = formatearDecimal(producto.ART_IMP_POR || "0");

      let descuentoValor = "0";
      if (
        producto.DESC_TOT_LINEA !== undefined &&
        producto.DESC_TOT_LINEA !== null &&
        producto.CANTIDAD !== undefined &&
        producto.CANTIDAD !== null &&
        producto.PRECIO_UNITARIO !== undefined &&
        producto.PRECIO_UNITARIO !== null
      ) {
        const descuentoTotalLinea = parseFloat(producto.DESC_TOT_LINEA) || 0;
        const cantidadNum = parseFloat(producto.CANTIDAD) || 0;
        const precioUnitario = parseFloat(producto.PRECIO_UNITARIO) || 0;
        const totalSinDescuento = cantidadNum * precioUnitario;

        if (totalSinDescuento > 0) {
          const porcentajeDescuento =
            (descuentoTotalLinea / totalSinDescuento) * 100;
          descuentoValor = formatearDecimal(porcentajeDescuento);
        }
      } else if (producto.PORDESC) {
        descuentoValor = formatearDecimal(producto.PORDESC);
      }

      const valorUnitario = formatearValor(producto.PRECIO_UNITARIO || 0);
      const valorTotal = formatearValor(producto.PRECIO_TOTAL || 0);

      sumaValorTotal += parseFloat(producto.PRECIO_TOTAL) || 0;
      sumaDescuentoLinea += parseFloat(producto.DESC_TOT_LINEA) || 0;

      let lineasDescripcion = [descripcion];
      let alturaFila = ALTURA_MINIMA_POR_FILA;

      try {
        lineasDescripcion = pdf.splitTextToSize(descripcion, anchoDisponible);
        alturaFila = altoFila(lineasDescripcion.length);
      } catch (error) {
        if (descripcion.length > 50) {
          lineasDescripcion = [descripcion.substring(0, 47) + "..."];
        } else {
          lineasDescripcion = [descripcion];
        }
      }

      const datos = [
        referencia,
        cantidad,
        unidad,
        "",
        ivaValor,
        descuentoValor,
        valorUnitario,
        valorTotal,
      ];

      // Mostrar cada dato
      datos.forEach((texto, colIndex) => {
        const col = columnas[colIndex];

        if (colIndex === 3) {
          lineasDescripcion.forEach((linea, i) => {
            const xPos = Math.min(col.posX + 2, columnaIva.posX - 5);
            pdf.text(
              linea,
              xPos,
              baseDescripcion(currentY, alturaFila, lineasDescripcion.length) +
                i * INTERLINEA_DESC,
            );
          });
        } else {
          const textY = baseColumna(currentY, alturaFila);

          if (col.alineacion === "right") {
            const textoStr = texto.toString();
            const maxX = col.posX + col.ancho - 3;
            pdf.text(textoStr, maxX, textY, { align: "right" });
          } else if (col.alineacion === "center") {
            const textoStr = texto.toString();
            const textWidth = pdf.getTextWidth(textoStr);
            const centeredX = col.posX + (col.ancho - textWidth) / 2;
            pdf.text(textoStr, centeredX, textY);
          } else {
            const textoStr = texto.toString();
            pdf.text(textoStr, col.posX + 2, textY);
          }
        }
      });

      pdf.setDrawColor(0, 0, 0);
      pdf.setLineWidth(0.4);
      pdf.line(20, currentY + alturaFila, 590, currentY + alturaFila);
      currentY += alturaFila;
      contadorArticulos++;
    });
  }


  // ==============================================
  // LÓGICA MODIFICADA: VERIFICACIÓN POR SECCIÓN
  // ==============================================

  // Guardar la posición donde terminó la tabla
  let posicionActual = currentY;

  // Función para verificar si hay espacio y agregar página si es necesario
  function verificarEspacio(alturaNecesaria) {
    if (posicionActual + alturaNecesaria > 750) {
      pdf.addPage();
      posicionActual = Y_INICIO_CONTINUACION + 8;
      return true; // Se agregó nueva página
    }
    return false; // No se necesitó nueva página
  }

  // ESPACIO después de la tabla
  posicionActual += 20;

  // 1. SECCIÓN DE FIRMAS Y TOTALES (altura: ~100pt)
  verificarEspacio(100);
  const startYFirmasFijo = posicionActual;
  const alturaFirmas = 70;

  // RECUADRO DE FIRMAS Y TOTALES
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.75);
  pdf.line(20, startYFirmasFijo, 590, startYFirmasFijo);
  pdf.line(20, startYFirmasFijo, 20, startYFirmasFijo + alturaFirmas);
  pdf.line(25, startYFirmasFijo + 55, 210, startYFirmasFijo + 55);
  pdf.line(225, startYFirmasFijo + 55, 340, startYFirmasFijo + 55);
  pdf.line(220, startYFirmasFijo, 220, startYFirmasFijo + alturaFirmas);
  pdf.line(350, startYFirmasFijo, 350, startYFirmasFijo + alturaFirmas);
  pdf.line(445, startYFirmasFijo, 445, startYFirmasFijo + alturaFirmas);
  pdf.line(510, startYFirmasFijo, 510, startYFirmasFijo + alturaFirmas);
  pdf.line(590, startYFirmasFijo, 590, startYFirmasFijo + alturaFirmas);
  pdf.line(
    20,
    startYFirmasFijo + alturaFirmas,
    590,
    startYFirmasFijo + alturaFirmas,
  );
  pdf.line(445, startYFirmasFijo + 55, 590, startYFirmasFijo + 55);

  // Texto del recuadro de firmas (ajustado al ancho de cada casilla)
  pdf.setFont(FUENTE, "normal");
  pdf.setFontSize(7);
  pdf.text(
    pdf.splitTextToSize(
      "Acepto la presente factura y declaro haber recibido real y materialmente los artículos arriba descritos.",
      188,
    ),
    25,
    startYFirmasFijo + 10,
    { lineHeightFactor: 1.3 },
  );
  pdf.text("Cliente", 25, startYFirmasFijo + 40);

  pdf.setFontSize(8);
  pdf.text("Firma y sello", 25, startYFirmasFijo + 65);
  pdf.text("Firma Emisor", 225, startYFirmasFijo + 65);
  pdf.setFontSize(7.5);
  pdf.text(
    pdf.splitTextToSize(
      "Descuente el 0% cancelado antes de 10 días, fecha factura sobre el valor antes del IVA.",
      86,
    ),
    355,
    startYFirmasFijo + 14,
    { lineHeightFactor: 1.35 },
  );

  // Mostrar los totales usando valores de la API descuento real
  pdf.setFontSize(7.5);
  pdf.text("Subtotal:", 450, startYFirmasFijo + 11);
  pdf.text(
    `${formatearNumeroColombiano(subtotal)}`,
    585,
    startYFirmasFijo + 11,
    {
      align: "right",
    },
  );

  pdf.text("Descuento:", 450, startYFirmasFijo + 21);
  pdf.text(`0`, 585, startYFirmasFijo + 21, {
    align: "right",
  });

  pdf.text("Neto:", 450, startYFirmasFijo + 31);
  pdf.text(`${formatearNumeroColombiano(neto)}`, 585, startYFirmasFijo + 31, {
    align: "right",
  });

  pdf.text("IVA:", 450, startYFirmasFijo + 41);
  pdf.text(`${formatearNumeroColombiano(iva)}`, 585, startYFirmasFijo + 41, {
    align: "right",
  });

  pdf.setFontSize(6.5);
  pdf.text("Imp. al consumo:", 450, startYFirmasFijo + 50);
  pdf.text(`0`, 585, startYFirmasFijo + 50, {
    align: "right",
  });

  pdf.setFillColor(225, 225, 225);
  pdf.setLineWidth(0.75);
  pdf.rect(445, startYFirmasFijo + 55, 145, 15, "FD");
  pdf.setFont(FUENTE, "bold");
  pdf.setFontSize(9);
  pdf.text("Valor Total:", 450, startYFirmasFijo + 65.5);
  pdf.text(`${formatearNumeroColombiano(total)}`, 585, startYFirmasFijo + 65.5, {
    align: "right",
  });
  pdf.setFont(FUENTE, "normal");

  // Actualizar posición después de firmas
  posicionActual = startYFirmasFijo + alturaFirmas + 10;

  // 2. SECCIÓN DE OBSERVACIONES (texto ajustado dentro del recuadro)
  pdf.setFont(FUENTE, "normal");
  const observacionesIzq = [
    "*No practicar retención en la Fuente, Somos Autorretenedores",
    "*No se admiten reclamos después de 3 días de recibida la mercancía",
    "*La presente Factura de venta es un título valor (Ley 1231 de Jul 17/2008)",
    "*Los intereses moratorios serán a la tasa máxima certificada por la SUPERBANCARIA",
  ];
  const observacionesDer = [
    "*Autorizo expresamente para que la información suministrada sea consultada o verificada con terceras personas, bancos o bases de datos. También autorizo que por incumplimiento de la(s) obligación(es) sea reportado a FENALCO, Data Crédito o cualquier otro banco de datos.",
    "*El cliente acepta expresamente que las personas que firman la presente factura tienen autorización y la facultad para ello y por lo tanto son en este acto representantes del cliente, el cual se hace directamente responsable de la cancelación de la presente factura como lo dispone el Art. 640 del Código de Comercio.",
  ];
  pdf.setFontSize(6.8);
  const lineasIzq = observacionesIzq.flatMap((t) => pdf.splitTextToSize(t, 272));
  pdf.setFontSize(6.2);
  const lineasDer = observacionesDer.flatMap((t) => pdf.splitTextToSize(t, 272));
  const interlineado = 8;
  const alturaObservaciones =
    Math.max(lineasIzq.length + 1, lineasDer.length) * interlineado + 10;

  verificarEspacio(alturaObservaciones + 10);
  const startYObservacionesFijo = posicionActual;

  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.75);
  pdf.rect(20, startYObservacionesFijo, 570, alturaObservaciones);
  pdf.line(305, startYObservacionesFijo, 305, startYObservacionesFijo + alturaObservaciones);

  pdf.setFont(FUENTE, "bold");
  pdf.setFontSize(7);
  pdf.text("Observaciones:", 25, startYObservacionesFijo + 10);
  pdf.setFont(FUENTE, "normal");
  pdf.setFontSize(6.8);
  lineasIzq.forEach((linea, i) => {
    pdf.text(linea, 25, startYObservacionesFijo + 10 + (i + 1) * interlineado);
  });
  pdf.setFontSize(6.2);
  lineasDer.forEach((linea, i) => {
    pdf.text(linea, 311, startYObservacionesFijo + 10 + i * interlineado);
  });

  // Actualizar posición después de observaciones
  posicionActual = startYObservacionesFijo + alturaObservaciones + 10;

  // Línea punteada de corte (antes se dibujaban 190 guiones de texto)
  function dibujarLineaPunteada(yPosition) {
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);
    pdf.setLineDashPattern([3, 2], 0);
    pdf.line(20, yPosition, 590, yPosition);
    pdf.setLineDashPattern([], 0);
  }

  // 3. SECCIÓN SELLOSAT (altura variable)
  // Calcular altura aproximada del SELLOSAT
  let alturaSellosat = 0;
  if (fac.SELLOSAT) {
    // Estimar altura basada en longitud del texto
    const lineasEstimadas = Math.ceil(fac.SELLOSAT.length / 80) * 10;
    alturaSellosat = lineasEstimadas + 30; // +30 para línea de guiones
  } else {
    alturaSellosat = 40; // Solo línea de guiones si no hay SELLOSAT
  }

  verificarEspacio(alturaSellosat + 50); // +50 para código de barras

  if (fac.SELLOSAT) {
    const startY = posicionActual;
    let currentYPosition = startY;

    pdf.setFontSize(6.5);
    pdf.setFont(FUENTE, "normal");

    try {
      // 1. Procesar el SELLOSAT para formato horizontal
      const sellosatLimpio = fac.SELLOSAT.replace(/\r/g, "")
        .replace(/\t/g, " ")
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      // 2. Dividir en líneas que quepan en el ancho de página
      const anchoMaximo = 570;
      const margenIzquierdo = 20;
      const alturaLinea = 8;
      const espacioEntreLineas = 1;

      // Usar splitTextToSize de jsPDF para dividir automáticamente
      const lineas = pdf.splitTextToSize(sellosatLimpio, anchoMaximo);

      // 3. Mostrar cada línea
      lineas.forEach((linea, index) => {
        // Si estamos cerca del final de la página, agregar nueva página
        if (currentYPosition > 750) {
          pdf.addPage();
          currentYPosition = Y_INICIO_CONTINUACION + 12;
        }

        // Mostrar la línea
        pdf.text(linea, margenIzquierdo, currentYPosition);

        // Incrementar posición Y para la siguiente línea
        currentYPosition += alturaLinea + espacioEntreLineas;
      });

      // 4. Línea de guiones dinámica después del SELLOSAT
      const nuevaLineaGuionesY = currentYPosition + 5;

      function agregarLineaHorizontalGuionesConFor(yPosition) {
        dibujarLineaPunteada(yPosition);
      }

      agregarLineaHorizontalGuionesConFor(nuevaLineaGuionesY);

      // Actualizar posición para código de barras
      posicionActual = nuevaLineaGuionesY + 5;
    } catch (error) {
      console.error("Error procesando SELLOSAT:", error);
    }
  } else {
    // Si no hay SELLOSAT, solo línea de guiones
    function agregarLineaHorizontalGuionesConFor(yPosition) {
      dibujarLineaPunteada(yPosition);
    }

    agregarLineaHorizontalGuionesConFor(posicionActual);
    posicionActual += 15;
  }

  // 4. CÓDIGO DE BARRAS (altura: ~70pt)
  verificarEspacio(70);

  if (barcodeDataURL) {
    const barcodeWidth = 315;
    const barcodeHeight = 40;
    const barcodeX = 305 - barcodeWidth / 2;
    const barcodeY = posicionActual;

    // Agregar código de barras
    pdf.addImage(
      barcodeDataURL,
      "PNG",
      barcodeX,
      barcodeY,
      barcodeWidth,
      barcodeHeight,
    );

    // Texto del proveedor tecnológico a la derecha del código de barras
    const textoProveedor1 = "Proveedor Tecnológico: SOFTLAND -";
    const textoProveedor2 = " NIT: 8000909634";
    const textoX = barcodeX + barcodeWidth + 14;
    const textoY = barcodeY + barcodeHeight / 2 + 3;

    pdf.setFontSize(6.5);
    pdf.setFont(FUENTE, "normal");
    pdf.setTextColor(0, 0, 0);
    pdf.text(textoProveedor1, textoX, textoY);
    pdf.text(textoProveedor2, textoX, textoY + 7);

    // Crear un área clickeable invisible sobre el texto
    const textoWidth = pdf.getStringUnitWidth(textoProveedor1) * 6.5;
    const textoHeight = 14;

    pdf.link(textoX, textoY - textoHeight, textoWidth, textoHeight, {
      url: "http://www.softland.com/co/",
    });

    // Texto del código de barras debajo (centrado)
    pdf.setFontSize(7);
    pdf.setFont(FUENTE, "bold");
    const barcodeText = `${textoCodigoBarras}`;
    const barcodeTextY = barcodeY + barcodeHeight + 8;
    pdf.text(barcodeText, 305, barcodeTextY, { align: "center" });
    pdf.setFont(FUENTE, "normal");

    // Actualizar posición
    posicionActual = barcodeY + barcodeHeight + 14;
  }

  // 5. BLOQUE DE PAGO: la identidad del cliente ya aparece en el encabezado.
  const panelAlto = 124;
  // El bloque de pago puede llegar hasta el pie de página (límite 770)
  if (posicionActual + 22 + panelAlto > 770) {
    pdf.addPage();
    posicionActual = Y_INICIO_CONTINUACION + 8;
  }
  const tablasInferioresY = posicionActual;
  const seccionX = 20;
  const seccionAncho = 570;
  const panelY = tablasInferioresY + 22;
  const panelAncho = 278;
  const panelEfectivoX = 20;
  const panelChequeX = 312;

  pdf.setFont(FUENTE, "bold");
  pdf.setFontSize(8);
  pdf.setTextColor(25, 35, 50);
  pdf.text("INFORMACIÓN PARA EL PAGO", seccionX, tablasInferioresY + 10);
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.8);
  pdf.line(
    seccionX,
    tablasInferioresY + 14,
    seccionX + seccionAncho,
    tablasInferioresY + 14,
  );

  const dibujarPanel = (x, titulo) => {
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.85);
    pdf.rect(x, panelY, panelAncho, panelAlto, "FD");
    pdf.setFillColor(238, 241, 245);
    pdf.rect(x, panelY, panelAncho, 15, "F");
    pdf.setFont(FUENTE, "bold");
    pdf.setFontSize(8);
    pdf.setTextColor(25, 35, 50);
    pdf.text(titulo, x + 8, panelY + 10);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.55);
    pdf.line(x, panelY + 15, x + panelAncho, panelY + 15);
  };

  dibujarPanel(panelEfectivoX, "PAGO EN EFECTIVO / BANCOS");
  dibujarPanel(panelChequeX, "PAGO CON CHEQUE");

  // Bancos disponibles para pagos en efectivo.
  pdf.setFont(FUENTE, "bold");
  pdf.setFontSize(6.5);
  pdf.setTextColor(60, 70, 80);
  pdf.text("BANCO", panelEfectivoX + 8, panelY + 26);
  pdf.text("CUENTA", panelEfectivoX + 93, panelY + 26);
  pdf.text("CONVENIO", panelEfectivoX + 205, panelY + 26);
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.5);
  pdf.line(
    panelEfectivoX + 7,
    panelY + 29,
    panelEfectivoX + panelAncho - 7,
    panelY + 29,
  );

  const bancos = [
    ["Bancolombia", "CTA CTE 00103618653", "10978"],
    ["Bancolombia", "CTA AHO 00120760734", "46271"],
    ["Banco de Bogotá", "CTA CTE 250005147", "8479 EFECTY"],
    ["BBVA", "CTA CTE 567024971", "3140"],
    ["Davivienda", "CTA CTE 396169999598", "1007947"],
    ["Agrario", "CTA CTE 0-1303-060202-6", "17087"],
  ];

  pdf.setFont(FUENTE, "normal");
  pdf.setFontSize(6.5);
  bancos.forEach(([banco, cuenta, convenio], index) => {
    const y = panelY + 38 + index * 10.5;
    pdf.text(banco, panelEfectivoX + 8, y, { maxWidth: 82 });
    pdf.text(cuenta, panelEfectivoX + 93, y, { maxWidth: 108 });
    pdf.text(convenio, panelEfectivoX + 205, y, { maxWidth: 65 });
    if (index < bancos.length - 1) {
      pdf.line(
        panelEfectivoX + 7,
        y + 3,
        panelEfectivoX + panelAncho - 7,
        y + 3,
      );
    }
  });
  pdf.setFont(FUENTE, "bold");
  pdf.setFontSize(7);
  pdf.setFillColor(238, 241, 245);
  pdf.rect(panelEfectivoX + 1, panelY + 95, panelAncho - 2, 18, "F");
  pdf.text("TOTAL EFECTIVO", panelEfectivoX + 8, panelY + 107);
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.65);
  pdf.rect(panelEfectivoX + 145, panelY + 97, 124, 14);
  pdf.setFont(FUENTE, "normal");
  pdf.setFontSize(6);
  pdf.text(
    "Consulte el convenio correspondiente al banco.",
    panelEfectivoX + 8,
    panelY + 120,
  );

  // Espacios para registrar cheques; el cliente ya está identificado arriba.
  pdf.setFont(FUENTE, "bold");
  pdf.setFontSize(6.5);
  pdf.setTextColor(60, 70, 80);
  pdf.text("BANCO", panelChequeX + 8, panelY + 26);
  pdf.text("NÚMERO DE CHEQUE", panelChequeX + 92, panelY + 26);
  pdf.text("VALOR", panelChequeX + 218, panelY + 26);
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.5);
  [panelY + 29, panelY + 45, panelY + 61, panelY + 77].forEach((y) =>
    pdf.line(panelChequeX + 7, y, panelChequeX + panelAncho - 7, y),
  );
  [panelChequeX + 84, panelChequeX + 210].forEach((x) =>
    pdf.line(x, panelY + 15, x, panelY + 77),
  );
  pdf.setFont(FUENTE, "normal");
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(7);
  pdf.text("No. de cheques:", panelChequeX + 8, panelY + 90);
  pdf.line(panelChequeX + 62, panelY + 92, panelChequeX + 150, panelY + 92);
  pdf.text("Total cheques:", panelChequeX + 158, panelY + 90);
  pdf.line(
    panelChequeX + 210,
    panelY + 92,
    panelChequeX + panelAncho - 8,
    panelY + 92,
  );
  pdf.setFillColor(238, 241, 245);
  pdf.rect(panelChequeX + 1, panelY + 99, panelAncho - 2, 24, "F");
  pdf.setFont(FUENTE, "bold");
  pdf.setFontSize(8);
  pdf.text("TOTAL A PAGAR", panelChequeX + 8, panelY + 114);
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.65);
  pdf.rect(panelChequeX + 145, panelY + 103, 124, 16);

  const totalPaginas = pdf.internal.getNumberOfPages();

  // Cabecera completa en cada página adicional
  for (let pagina = 2; pagina <= totalPaginas; pagina++) {
    pdf.setPage(pagina);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.75);
    pdf.setTextColor(0, 0, 0);
    pdf.line(20, 120, 590, 120);
    await encabezado();
    dibujarTitulo();
    infoCliente();
    infoFactura();
  }

  for (let i = 1; i <= totalPaginas; i++) {
    pdf.setPage(i);
    const anchoPagina = pdf.internal.pageSize.getWidth();
    const altoPagina = pdf.internal.pageSize.getHeight();
    pdf.setFont(FUENTE, "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(90, 100, 110);
    pdf.text(
      `Página ${i} de ${totalPaginas}`,
      anchoPagina - 20,
      altoPagina - 12,
      {
        align: "right",
      },
    );
  }

  const pdfBlob = pdf.output("blob");
  const url = URL.createObjectURL(pdfBlob);
  if (abrirEnEstaPestana) {
    window.location.replace(url);
  } else {
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
};

export default generarFacturaDIAN;
