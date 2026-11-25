"use client";

import jsPDF from "jspdf";
import { format } from "date-fns";
import JsBarcode from "jsbarcode";
import QRCode from "qrcode";

const generarFacturaDIAN = async (fac, productos, totales, clienteDatos) => {
  const pdf = new jsPDF("portrait", "pt", "letter");
  pdf.setFont("Sora");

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

  async function encabezado() {
    pdf.addImage("/logo3_factura.png", "PNG", 10, 20, width, height);

    pdf.setFontSize(9);
    pdf.setFont("Sora", "bold");
    pdf.text("MIGUEL GOMEZ Y CIA S.A.S", 150, 30);
    pdf.setFont("Sora", "normal");
    pdf.text(`NIT: ${fac.NIT_EMISOR || "890900137"}-1`, 150, 40);
    pdf.text("Tel (4)6043380 - 3203509705", 150, 60);
    pdf.text("Calle 100 sur No. 45-345", 150, 68);
    pdf.text("Parque logistico Quality Center", 150, 76);
    pdf.text("La Estrella, Antioquia", 150, 84);
    pdf.text("www.miguelgomez.com.co", 150, 100);

    pdf.setFontSize(7);
    pdf.text("IVA régimen común No. 11-00-05", 300, 30);
    pdf.text("No somos grandes contribuyentes", 300, 37);
    pdf.setFont("Sora", "bold");
    pdf.text("Somos autorretenedores del impuesto sobre la renta", 300, 45);
    pdf.setFont("Sora", "normal");
    pdf.text("Resolucion 010997 de 17/12/2013", 300, 53);
    pdf.text("No somos retenedores del impuesto sobre las ventas", 300, 61);

    pdf.text("Documento Oficial de Autorizacion Numeracion de", 300, 75);
    pdf.text(`Facturacion Electronica No. ${fac.RESOLUCION || ""} `, 300, 83);
    pdf.text(
      `de ${
        fac.FECHA_RESOLUCION
          ? format(new Date(fac.FECHA_RESOLUCION), "yyyy-MM-dd HH:mm:ss")
          : ""
      }`,
      300,
      91
    );

    pdf.text("autoriza del No.FE36001 al FE440000", 300, 98);
    pdf.text("vigencia 12 meses", 300, 104);

    // CÓDIGO QR DIAN
    try {
      const fechaExpedicion = fac.FECHA
        ? format(new Date(fac.FECHA), "yyyy-MM-dd")
        : format(new Date(), "yyyy-MM-dd");

      // FORMATO DIAN ESTÁNDAR con información real
      const datosQR = [fac.SELLOSAT].join("|");

      const qrDataURL = await generarQRAltaCalidad(datosQR);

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

  pdf.line(20, 120, 590, 120);
  await encabezado();

  // Factura electronica
  pdf.setFont("Sora", "bold");
  pdf.setFontSize(12);
  const tituloTexto = "FACTURA ELECTRONICA DE VENTA ";
  const fontSize = pdf.internal.getFontSize();
  const tituloWidth = pdf.getStringUnitWidth(tituloTexto) * fontSize;
  pdf.text(tituloTexto, 295, 135);

  pdf.setFont("Sora", "bold");
  pdf.setFontSize(12);
  pdf.text(`No. ${fac.FACTURA}`, 300 + tituloWidth, 135);

  // Info cliente
  function infoCliente() {
    pdf.setFontSize(8);

    // Lineas para el recuadro de la info de cliente
    pdf.line(20, 140, 590, 140);
    pdf.line(20, 140, 20, 210);
    pdf.line(360, 140, 360, 210);
    pdf.line(20, 210, 590, 210);
    pdf.line(590, 140, 590, 210);

    pdf.text("Cliente:", 25, 150);
    pdf.text(fac.NOMBRE || "N/D", 55, 150);

    pdf.text("Razón Social:", 25, 160);
    pdf.text(fac.ALIAS || "N/D", 75, 160);

    pdf.text("Nit / Cédula:", 25, 170);
    pdf.text(fac.NIT_RECEPTOR || "N/D", 70, 170);

    pdf.text("Telefono:", 25, 180);
    pdf.text(fac.TEL1 || "N/D", 60, 180);

    pdf.text("Direccion:", 25, 190);
    pdf.text(fac.DIR_EMBAR || fac.DIR_FAC || "N/D", 62, 190);

    pdf.text("Municipio:", 25, 200);
    pdf.text(fac.CIUDEPT, 65, 200);
  }

  infoCliente();

  function infoFactura() {
    pdf.setFontSize(6);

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

    pdf.setFont("Sora", "normal");
    pdf.text("Fecha de Expedición:", 365, 150);
    pdf.text("Fecha Vencimiento:", 480, 150);
    pdf.text("Vendedor:", 365, 165);
    pdf.text("Plazo en días:", 520, 165);
    pdf.text("Facturación:", 365, 180);
    pdf.text("Forma Pago:", 480, 180);
    pdf.text("Pedido:", 365, 195);

    pdf.setFontSize(8);
    pdf.setFont("Sora", "Bold");
    pdf.text(fechaExpedicion, 420, 150);
    pdf.text(fechaVencimiento, 530, 150);
    pdf.text(`${fac.VENDEDOR || ""} - ${fac.NOM_VEN || "N/D"}`, 393, 165);
    pdf.text(String(fac.DIAS_NETO || "0"), 560, 165);
    pdf.text(fac.CreatedBy || "N/D", 400, 180);
    pdf.text(fac.FORMA_PAGO || "", 515, 180);
    pdf.text(fac.PEDIDO || "N/D", 385, 195);

    pdf.line(365, 155, 580, 155);
    pdf.line(365, 170, 580, 170);
    pdf.line(365, 185, 580, 185);
  }

  infoFactura();

  const columnas = [
    { nombre: "REF.", ancho: 35, alineacion: "left", posX: 20 },
    { nombre: "CANT.", ancho: 20, alineacion: "right", posX: 65 },
    { nombre: "UND", ancho: 35, alineacion: "center", posX: 115 },
    { nombre: "DESCRIPCIÓN", ancho: 130, alineacion: "left", posX: 150 },
    { nombre: "IVA", ancho: 30, alineacion: "right", posX: 350 },
    { nombre: "DCTO %", ancho: 45, alineacion: "right", posX: 380 },
    { nombre: "VALOR UNITARIO", ancho: 60, alineacion: "right", posX: 415 },
    { nombre: "VALOR TOTAL", ancho: 60, alineacion: "right", posX: 495 },
  ];

  function dibujarEncabezadosTabla(startY) {
    pdf.setFontSize(6);
    pdf.setFont("Sora", "bold");

    const alturaFondo = 9;

    const margenHorizontal = 1;
    const margenVertical = 1;
    const fondoX = 20 + margenHorizontal;
    const fondoY = startY + margenVertical;
    const fondoAncho = 570 - margenHorizontal * 2;
    const fondoAlto = alturaFondo - margenVertical * 2;

    pdf.setFillColor(255, 255, 255);
    pdf.rect(20, startY, 570, alturaFondo, "F");

    pdf.setFillColor(230, 230, 230);
    pdf.rect(fondoX, fondoY, fondoAncho, fondoAlto, "F");
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(0.3);

    const lineasVerticales = [
      fondoX,
      55,
      85,
      120,
      280,
      310,
      355,
      415,
      475,
      fondoX + fondoAncho,
    ];

    lineasVerticales.forEach((x) => {
      pdf.line(x, fondoY, x, fondoY + fondoAlto);
    });
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);
    pdf.line(20, startY + alturaFondo, 590, startY + alturaFondo);
    pdf.setTextColor(0, 0, 0);

    columnas.forEach((col) => {
      const textY = startY + alturaFondo / 2 + 2;
      let textoMostrar = col.nombre;

      if (col.nombre === "VALOR UNITARIO") {
        textoMostrar = "V. UNIT.";
      } else if (col.nombre === "VALOR TOTAL") {
        textoMostrar = "V. TOTAL";
      } else if (col.nombre === "DESCRIPCIÓN") {
        textoMostrar = "DESCRIPCION.";
      }

      if (col.alineacion === "right") {
        const textWidth = pdf.getStringUnitWidth(textoMostrar) * 6;
        const posXTexto = col.posX + col.ancho - 3;
        pdf.text(textoMostrar, posXTexto, textY);
      } else if (col.alineacion === "center") {
        const textWidth = pdf.getStringUnitWidth(textoMostrar) * 6;
        const centeredX = col.posX + (col.ancho - textWidth) / 2;
        pdf.text(textoMostrar, centeredX, textY);
      } else {
        pdf.text(textoMostrar, col.posX + 2, textY);
      }
    });

    pdf.setFont("Sora", "normal");
    return startY + alturaFondo + 2;
  }

  const startYTabla = dibujarEncabezadosTabla(220);

  const formatearCantidad = (valor) => {
    const num = parseFloat(valor) || 0;
    return num.toFixed(2);
  };

  const formatearDecimal = (valor) => {
    const num = parseFloat(valor) || 0;
    return num.toFixed(1);
  };

  const formatearValor = (valor) => {
    const num = parseFloat(valor) || 0;
    const parts = num.toFixed(1).split(".");
    const parteEntera = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${parteEntera}.${parts[1]}`;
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
  const ALTURA_MINIMA_POR_FILA = 12; // Altura mínima por fila

  // 2. Función para calcular altura total de productos
  const calcularAlturaTotalProductos = (productos, pdf, anchoDisponible) => {
    let alturaTotal = 0;

    productos.forEach((producto) => {
      let descripcion = producto.DESCRIPCION || "";
      // Limpiar descripción igual que en el render
      descripcion = descripcion
        .replace(/[\x00-\x1F\x7F-\x9F]/g, "")
        .replace(/[^\x20-\x7E]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      descripcion = descripcion.replace(/[^\w\s.,-]/g, "");

      // Calcular altura de esta fila
      let lineasDescripcion = [descripcion];
      let alturaFila = ALTURA_MINIMA_POR_FILA;

      try {
        lineasDescripcion = pdf.splitTextToSize(descripcion, anchoDisponible);
        alturaFila = Math.max(
          ALTURA_MINIMA_POR_FILA,
          lineasDescripcion.length * 7
        );
      } catch (error) {
        // Si hay error, usar altura mínima
        alturaFila = ALTURA_MINIMA_POR_FILA;
      }

      alturaTotal += alturaFila + 2; // +2 por espacio entre filas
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
    anchoDisponible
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
  pdf.setFont("Sora", "normal");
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

    // SOLO fondo blanco (sin borde exterior)
    pdf.setFillColor(255, 255, 255);
    pdf.rect(20, contenedorY, 570, alturaContenedor, "F");

    let yPosInterna = contenedorY + 5; // Margen interno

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
        .replace(/[^\x20-\x7E]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      descripcion = descripcion.replace(/[^\w\s.,-]/g, "");

      const ivaValor = formatearDecimal(producto.ART_IMP_POR || "0");

      let descuentoValor = "0.0";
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
        alturaFila = Math.max(
          ALTURA_MINIMA_POR_FILA,
          lineasDescripcion.length * 7
        );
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
              pdf.text(linea, xPos, yPosInterna + 5 + i * 7);
            });
          } else {
            const textY = yPosInterna + alturaFila / 2 + 2;

            if (col.alineacion === "right") {
              const textoStr = texto.toString();
              const maxX = col.posX + col.ancho - 3;
              pdf.text(textoStr, maxX, textY);
            } else if (col.alineacion === "center") {
              const textoStr = texto.toString();
              const textWidth = pdf.getStringUnitWidth(textoStr) * 6;
              const centeredX = col.posX + (col.ancho - textWidth) / 2;
              pdf.text(textoStr, centeredX, textY);
            } else {
              const textoStr = texto.toString();
              pdf.text(textoStr, col.posX + 2, textY);
            }
          }
        });

        // Actualizar posición interna
        yPosInterna += alturaFila + 2;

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
        currentY = 50;
        currentY = dibujarEncabezadosTabla(currentY);
        pdf.setFontSize(6);
        pdf.setFont("Sora", "normal"); // <--- Restaurar normal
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
        .replace(/[^\x20-\x7E]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      descripcion = descripcion.replace(/[^\w\s.,-]/g, "");

      const ivaValor = formatearDecimal(producto.ART_IMP_POR || "0");

      let descuentoValor = "0.0";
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
      let alturaFila = 10;

      try {
        lineasDescripcion = pdf.splitTextToSize(descripcion, anchoDisponible);
        alturaFila = Math.max(10, lineasDescripcion.length * 7);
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
            pdf.text(linea, xPos, currentY + 5 + i * 7);
          });
        } else {
          const textY = currentY + alturaFila / 2 + 2;

          if (col.alineacion === "right") {
            const textoStr = texto.toString();
            const maxX = col.posX + col.ancho - 3;
            pdf.text(textoStr, maxX, textY);
          } else if (col.alineacion === "center") {
            const textoStr = texto.toString();
            const textWidth = pdf.getStringUnitWidth(textoStr) * 6;
            const centeredX = col.posX + (col.ancho - textWidth) / 2;
            pdf.text(textoStr, centeredX, textY);
          } else {
            const textoStr = texto.toString();
            pdf.text(textoStr, col.posX + 2, textY);
          }
        }
      });

      currentY += alturaFila + 2;
      contadorArticulos++;
    });
  }

  // Verificar cálculos
  console.log("Suma VALOR TOTAL de productos:", sumaValorTotal);
  console.log("TOTAL_MERCADERIA de la API:", subtotal);
  console.log("Diferencia:", Math.abs(sumaValorTotal - subtotal));

  // ==============================================
  // LÓGICA MODIFICADA: VERIFICACIÓN POR SECCIÓN
  // ==============================================

  // Guardar la posición donde terminó la tabla
  let posicionActual = currentY;

  // Función para verificar si hay espacio y agregar página si es necesario
  function verificarEspacio(alturaNecesaria) {
    if (posicionActual + alturaNecesaria > 750) {
      pdf.addPage();
      posicionActual = 50;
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
    startYFirmasFijo + alturaFirmas
  );
  pdf.line(445, startYFirmasFijo + 55, 590, startYFirmasFijo + 55);

  // Texto del recuadro de firmas
  pdf.setFontSize(6);
  pdf.text(
    "Acepto la presente factura y declaro haber recibido real y materialmente los",
    25,
    startYFirmasFijo + 10
  );
  pdf.text("articulos arriba descritos", 25, startYFirmasFijo + 17);
  pdf.text("Cliente", 25, startYFirmasFijo + 40);

  pdf.setFontSize(8);
  pdf.text("Firma y sello", 25, startYFirmasFijo + 65);
  pdf.text("Firma Emisor", 225, startYFirmasFijo + 65);
  pdf.text("Descuente el 0%", 355, startYFirmasFijo + 15);
  pdf.text("cancelado antes de 10", 355, startYFirmasFijo + 22);
  pdf.text("días, fecha factura sobre el", 355, startYFirmasFijo + 30);
  pdf.text("valor antes del IVA", 355, startYFirmasFijo + 37);

  // Mostrar los totales usando valores de la API descuento real
  pdf.setFontSize(8);
  pdf.text("Subtotal:", 450, startYFirmasFijo + 10);
  pdf.text(
    `$${formatearNumeroColombiano(subtotal)}`,
    580,
    startYFirmasFijo + 10,
    {
      align: "right",
    }
  );

  pdf.text("Descuento:", 450, startYFirmasFijo + 18);
  pdf.text(`.0`, 580, startYFirmasFijo + 18, {
    align: "right",
  });

  pdf.text("Neto:", 450, startYFirmasFijo + 26);
  pdf.text(`$${formatearNumeroColombiano(neto)}`, 580, startYFirmasFijo + 26, {
    align: "right",
  });

  pdf.text("IVA:", 450, startYFirmasFijo + 34);
  pdf.text(`$${formatearNumeroColombiano(iva)}`, 580, startYFirmasFijo + 34, {
    align: "right",
  });

  pdf.setFontSize(6);
  pdf.text("Impuesto al consumo:", 450, startYFirmasFijo + 43);
  pdf.text(`.0`, 580, startYFirmasFijo + 43, {
    align: "right",
  });

  pdf.setFontSize(9);
  pdf.setFillColor(225, 225, 225);
  pdf.rect(446, startYFirmasFijo + 55, 144, 14, "F");
  pdf.text("Valor Total:", 450, startYFirmasFijo + 65);
  pdf.text(`$${formatearNumeroColombiano(total)}`, 580, startYFirmasFijo + 65, {
    align: "right",
  });

  // Actualizar posición después de firmas
  posicionActual = startYFirmasFijo + alturaFirmas + 10;

  // 2. SECCIÓN DE OBSERVACIONES (altura: ~60pt)
  verificarEspacio(60);
  const startYObservacionesFijo = posicionActual;
  const alturaObservaciones = 50;

  // SECCIÓN DE OBSERVACIONES
  pdf.line(
    20,
    startYObservacionesFijo,
    20,
    startYObservacionesFijo + alturaObservaciones
  );
  pdf.line(
    305,
    startYObservacionesFijo,
    305,
    startYObservacionesFijo + alturaObservaciones
  );
  pdf.line(
    20,
    startYObservacionesFijo + alturaObservaciones,
    590,
    startYObservacionesFijo + alturaObservaciones
  );
  pdf.line(
    590,
    startYObservacionesFijo,
    590,
    startYObservacionesFijo + alturaObservaciones
  );

  pdf.setFontSize(6);
  pdf.text("Observaciones:", 25, startYObservacionesFijo + 10);

  pdf.setFontSize(8);
  pdf.text(
    "*No practicar retencion en la Fuente, Somos Autoretenedores",
    20,
    startYObservacionesFijo + 17
  );
  pdf.text(
    "*No se admiten reclamos despues de 3 días de recibida la mercancía",
    20,
    startYObservacionesFijo + 25
  );
  pdf.text(
    "*La presente Factura de venta es un titulo valor (Ley 1231 de Jul 17/2008)",
    20,
    startYObservacionesFijo + 32
  );
  pdf.text(
    "*Los intereses moratorios serán a la tasa máxima certificada por la SUPERBANCARIA",
    20,
    startYObservacionesFijo + 40
  );

  pdf.setFontSize(6);
  pdf.text(
    "*Autorizo expresamente para que la informacion suministrada, sea consultada o verificada con terceras personas,",
    305,
    startYObservacionesFijo + 10
  );
  pdf.text(
    "bancos o bases de datos. Tambien autorizo por incumplimiento de la(s) obligación(es) sea reportado a FENALCO,",
    305,
    startYObservacionesFijo + 17
  );
  pdf.text(
    "Data Crédito o cualquier otro banco de datos.",
    305,
    startYObservacionesFijo + 25
  );
  pdf.text(
    "*El cliente acepta expresamente que las personas que firman la presente factura tienen autorizacion y la faculta",
    305,
    startYObservacionesFijo + 32
  );
  pdf.text(
    "para ello y por lo tanto son en este acto representantes del cliente, el cual se hace directamente responsable de la",
    305,
    startYObservacionesFijo + 40
  );
  pdf.text(
    "cancelacion de la cancelacion de la presente factura como lo dispone el Art. 640 del Codigo de Comercio.",
    305,
    startYObservacionesFijo + 47
  );

  // Actualizar posición después de observaciones
  posicionActual = startYObservacionesFijo + alturaObservaciones + 10;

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

    pdf.setFontSize(7);
    pdf.setFont("Sora", "normal");

    try {
      // 1. Procesar el SELLOSAT para formato horizontal
      const sellosatLimpio = fac.SELLOSAT.replace(/\r/g, "")
        .replace(/\t/g, " ")
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      // 2. Dividir en líneas que quepan en el ancho de página
      const anchoMaximo = 585;
      const margenIzquierdo = 20;
      const alturaLinea = 10;
      const espacioEntreLineas = 1;

      // Usar splitTextToSize de jsPDF para dividir automáticamente
      const lineas = pdf.splitTextToSize(sellosatLimpio, anchoMaximo);

      // 3. Mostrar cada línea
      lineas.forEach((linea, index) => {
        // Si estamos cerca del final de la página, agregar nueva página
        if (currentYPosition > 750) {
          pdf.addPage();
          currentYPosition = 20;
        }

        // Mostrar la línea
        pdf.text(linea, margenIzquierdo, currentYPosition);

        // Incrementar posición Y para la siguiente línea
        currentYPosition += alturaLinea + espacioEntreLineas;
      });

      // 4. Línea de guiones dinámica después del SELLOSAT
      const nuevaLineaGuionesY = currentYPosition + 5;

      function agregarLineaHorizontalGuionesConFor(yPosition) {
        pdf.setFontSize(8);
        const xInicial = 20;
        const cantidadGuiones = 190;
        const espaciado = 3;

        for (let i = 0; i < cantidadGuiones; i++) {
          pdf.text("-", xInicial + i * espaciado, yPosition);
        }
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
      pdf.setFontSize(8);
      const xInicial = 20;
      const cantidadGuiones = 190;
      const espaciado = 3;
      for (let i = 0; i < cantidadGuiones; i++) {
        pdf.text("-", xInicial + i * espaciado, yPosition);
      }
    }

    agregarLineaHorizontalGuionesConFor(posicionActual);
    posicionActual += 15;
  }

  // 4. CÓDIGO DE BARRAS (altura: ~70pt)
  verificarEspacio(70);

  if (barcodeDataURL) {
    const barcodeWidth = 315;
    const barcodeHeight = 40;
    const barcodeX = (590 - barcodeWidth) / 2;
    const barcodeY = posicionActual;

    // Agregar código de barras
    pdf.addImage(
      barcodeDataURL,
      "PNG",
      barcodeX,
      barcodeY,
      barcodeWidth,
      barcodeHeight
    );

    // Texto del proveedor tecnológico a la derecha del código de barras
    const textoProveedor1 = "Proveedor Tecnológico: SOFTLAND -";
    const textoProveedor2 = " NIT: 8000909634";
    const textoX = barcodeX + barcodeWidth + 30;
    const textoY = barcodeY + barcodeHeight / 2 + 3;

    pdf.setFontSize(6);
    pdf.setFont("Sora", "normal");
    pdf.setTextColor(0, 0, 0);
    pdf.text(textoProveedor1, textoX, textoY);
    pdf.text(textoProveedor2, textoX, textoY + 7);

    // Crear un área clickeable invisible sobre el texto
    const textoWidth = pdf.getStringUnitWidth(textoProveedor1) * 6;
    const textoHeight = 14;

    pdf.link(textoX, textoY - textoHeight, textoWidth, textoHeight, {
      url: "http://www.softland.com/co/",
    });

    // Texto del código de barras debajo (centrado)
    pdf.setFontSize(7);
    pdf.setFont("Sora", "bold");
    const barcodeText = `${textoCodigoBarras}`;
    const barcodeTextY = barcodeY + barcodeHeight + 8;
    const barcodeTextWidth = pdf.getStringUnitWidth(barcodeText) * 7;
    const barcodeTextX = barcodeX + (barcodeWidth - barcodeTextWidth) / 2;
    pdf.text(barcodeText, barcodeTextX, barcodeTextY);

    // Actualizar posición
    posicionActual = barcodeY + barcodeHeight + 30;
  }

  // 5. TABLAS INFERIORES (altura: ~150pt)
  verificarEspacio(150);
  const tablasInferioresY = posicionActual;

  pdf.setFont("Sora", "bold");
  pdf.setFontSize(6);
  pdf.text("MIGUEL GÓMEZ & CÍA. S.A.S.", 20, tablasInferioresY);
  pdf.text("NIT.890.900.137-1", 20, tablasInferioresY + 5);
  pdf.text("MIGUEL GÓMEZ & CÍA. S.A.S.", 320, tablasInferioresY);
  pdf.text("NIT.890.900.137-1", 320, tablasInferioresY + 5);

  pdf.setFont("Sora", "normal");
  pdf.text(`FACTURA DE VENTA No. ${fac.FACTURA}`, 190, tablasInferioresY);
  pdf.text(`RESOLUCIÓN: ${fac.RESOLUCION || ""}`, 190, tablasInferioresY + 5);
  pdf.text(`FACTURA DE VENTA No. ${fac.FACTURA}`, 490, tablasInferioresY);
  pdf.text(`RESOLUCIÓN: ${fac.RESOLUCION || ""}`, 490, tablasInferioresY + 5);

  function agregarLineaVerticalGuiones() {
    pdf.setFontSize(8);
    const x = 305;
    const yInicial = tablasInferioresY;
    const cantidadGuiones = 60;

    for (let i = 0; i < cantidadGuiones; i++) {
      pdf.text("-", x, yInicial + i * 3);
    }
  }

  agregarLineaVerticalGuiones();

  pdf.setFillColor(225, 225, 225);
  pdf.rect(20, tablasInferioresY + 14, 270, 10, "F");

  pdf.setFontSize(6);
  pdf.setFont("Sora", "normal");
  pdf.setTextColor(0, 0, 0);
  pdf.text("Cliente:", 30, tablasInferioresY + 20);
  pdf.text("Nit", 230, tablasInferioresY + 20);

  pdf.setFontSize(5);
  pdf.text(fac.NOMBRE || "N/D", 20, tablasInferioresY + 30);
  pdf.text(fac.NIT_RECEPTOR || "N/D", 220, tablasInferioresY + 30);

  pdf.line(20, tablasInferioresY + 35, 290, tablasInferioresY + 35);
  pdf.line(200, tablasInferioresY + 24, 200, tablasInferioresY + 35);

  pdf.line(20, tablasInferioresY + 40, 290, tablasInferioresY + 40);
  pdf.text("TOTAL EFECTIVO", 150, tablasInferioresY + 47);
  pdf.line(200, tablasInferioresY + 40, 200, tablasInferioresY + 50);
  pdf.line(20, tablasInferioresY + 50, 290, tablasInferioresY + 50);

  pdf.setFillColor(225, 225, 225);
  pdf.rect(20, tablasInferioresY + 50, 180, 10, "F");
  pdf.text("TOTAL A PAGAR", 150, tablasInferioresY + 57);
  pdf.line(200, tablasInferioresY + 50, 200, tablasInferioresY + 60);
  pdf.line(20, tablasInferioresY + 60, 290, tablasInferioresY + 60);

  pdf.setFontSize(8);
  pdf.setFont("Sora", "bold");
  pdf.text("BANCOS", 20, tablasInferioresY + 80);

  pdf.setFontSize(6);
  pdf.setFont("Sora", "normal");
  pdf.text("BANCOLOMBIA", 60, tablasInferioresY + 75);
  pdf.text("CTA CTE No. 00103618653", 120, tablasInferioresY + 75);
  pdf.text("CONVENIO 10978", 205, tablasInferioresY + 75);
  pdf.text("BANCOLOMBIA", 60, tablasInferioresY + 85);
  pdf.text("CTA AHO No. 00120760734", 120, tablasInferioresY + 85);
  pdf.text("CONVENIO 46271", 205, tablasInferioresY + 85);
  pdf.text("BANCO DE BOGOTA", 60, tablasInferioresY + 95);
  pdf.text("CTA CTE No. 250005147", 120, tablasInferioresY + 95);
  pdf.text("CONVENIO 8479 EFECTY", 205, tablasInferioresY + 95);
  pdf.text("BBVA", 60, tablasInferioresY + 105);
  pdf.text("CTA CTE No. 567024971", 120, tablasInferioresY + 105);
  pdf.text("CONVENIO 3140", 205, tablasInferioresY + 105);
  pdf.text("DAVIVIENDA", 60, tablasInferioresY + 115);
  pdf.text("CTA CTE No. 396169999598", 120, tablasInferioresY + 115);
  pdf.text("CONVENIO 1007947", 205, tablasInferioresY + 115);
  pdf.text("AGRARIO", 60, tablasInferioresY + 125);
  pdf.text("CTA CTE No. 0-1303-060202 -6", 120, tablasInferioresY + 125);
  pdf.text("CONVENIO 17087", 205, tablasInferioresY + 125);

  pdf.setFontSize(8);
  pdf.setFont("Sora", "bold");
  pdf.text("-BANCO(EFECTIVO)-", 190, tablasInferioresY + 145);

  pdf.setFillColor(225, 225, 225);
  pdf.rect(320, tablasInferioresY + 14, 270, 10, "F");

  pdf.setFont("Sora", "normal");
  pdf.setFontSize(6);
  pdf.text("Cliente:", 330, tablasInferioresY + 20);
  pdf.text("Nit", 530, tablasInferioresY + 20);
  pdf.setFontSize(5);
  pdf.setFont("Sora", "bold");
  pdf.text(fac.NOMBRE || "N/D", 320, tablasInferioresY + 30);
  pdf.text(fac.NIT_RECEPTOR || "N/D", 520, tablasInferioresY + 30);

  pdf.line(320, tablasInferioresY + 35, 590, tablasInferioresY + 35);
  pdf.line(500, tablasInferioresY + 25, 500, tablasInferioresY + 35);

  pdf.setFillColor(230, 230, 230);
  pdf.rect(320, tablasInferioresY + 35, 270, 18, "F");
  pdf.setFont("Sora", "normal");
  pdf.text("BANCO", 350, tablasInferioresY + 47);
  pdf.text("No. DEL CHEQUE", 430, tablasInferioresY + 47);
  pdf.text("VALOR", 530, tablasInferioresY + 47);
  pdf.line(320, tablasInferioresY + 53, 590, tablasInferioresY + 53);
  pdf.line(320, tablasInferioresY + 65, 590, tablasInferioresY + 65);
  pdf.line(320, tablasInferioresY + 75, 590, tablasInferioresY + 75);
  pdf.line(400, tablasInferioresY + 35, 400, tablasInferioresY + 75);
  pdf.line(500, tablasInferioresY + 35, 500, tablasInferioresY + 75);

  pdf.text("No. DE CHEQUES", 325, tablasInferioresY + 85);
  pdf.line(420, tablasInferioresY + 75, 420, tablasInferioresY + 90);
  pdf.text("TOTAL CHEQUES", 450, tablasInferioresY + 85);
  pdf.line(500, tablasInferioresY + 75, 500, tablasInferioresY + 100);

  pdf.setFont("Sora", "bold");
  pdf.setFillColor(225, 225, 225);
  pdf.rect(320, tablasInferioresY + 90, 180, 10, "F");
  pdf.text("TOTAL A PAGAR", 455, tablasInferioresY + 95);
  pdf.line(500, tablasInferioresY + 100, 590, tablasInferioresY + 100);
  pdf.line(500, tablasInferioresY + 90, 590, tablasInferioresY + 90);
  pdf.line(590, tablasInferioresY + 90, 590, tablasInferioresY + 100);

  pdf.text("BANCOS:", 320, tablasInferioresY + 120);

  pdf.setFontSize(5);
  pdf.text(
    "BANCOLOMBIA CTA AHO No. 00120760734 CONVENIO 46271",
    360,
    tablasInferioresY + 115
  );
  pdf.text(
    "..... Ver más bancos en Cúpon - Banco (Eféctivo)-",
    360,
    tablasInferioresY + 120
  );

  pdf.setFontSize(8);
  pdf.text("- BANCO (CHEQUE) -", 480, tablasInferioresY + 145);

  // REEMPLAZAR EL CÓDIGO ACTUAL DE PAGINACIÓN CON ESTE:

  // 1. POSICIONES DEFINIDAS (Puedes ajustar estas coordenadas)
  const POSICION_PRIMERA_PAGINA = { x: 420, y: 110 }; // Posición para página 1

  const totalPaginas = pdf.internal.getNumberOfPages();

  for (let i = 1; i <= totalPaginas; i++) {
    pdf.setPage(i);

    // Configuración de fuente y color
    pdf.setFont("Sora", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(0, 0, 0);

    // Texto de la página
    const textoPagina = `Página: ${i}/${totalPaginas}`;

    // Calcular ancho del texto
    const anchoTexto = pdf.getStringUnitWidth(textoPagina) * 8;

    let posX, posY;

    if (i === 1) {
      // PRIMERA PÁGINA: Usar posición personalizada
      posX = POSICION_PRIMERA_PAGINA.x;
      posY = POSICION_PRIMERA_PAGINA.y;
    } else {
      // PÁGINAS 2, 3, 4...: Usar posición actual o calculada
      const anchoPagina = pdf.internal.pageSize.getWidth();
      const altoPagina = pdf.internal.pageSize.getHeight();

      posX = (anchoPagina - anchoTexto) / 2 + 275;
      posY = altoPagina - 10;
    }

    // Dibujar el texto
    pdf.text(textoPagina, posX, posY);
  }

  const pdfBlob = pdf.output("blob");
  const url = URL.createObjectURL(pdfBlob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 100);
};

export default generarFacturaDIAN;
