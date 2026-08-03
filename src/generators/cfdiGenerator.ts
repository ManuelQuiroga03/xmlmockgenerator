import {
  EMISOR_CATALOG,
  RECEPTOR_CATALOG,
  PRODUCT_CATALOG,
  getRandomElement,
  getRandomRange,
  getRandomInt,
  generateUUID,
  formatSATDate
} from "./mockData";
import { generateCartaPorte31XML } from "./cartaPorte31";
import { generatePagos20XML } from "./pagos20";
import { generateComercioExterior20XML } from "./comercioExterior20";
import { generateNomina12XML } from "./nomina12";
import { formatDecimal, roundTo } from "../utils/satMath";
import { formatXML } from "../utils/xmlFormat";

export type ComprobanteType = "I" | "E" | "T" | "P" | "N";
export type ComplementType = "none" | "cartaporte" | "pagos" | "comercioexterior" | "nomina";

export interface CFDIConfig {
  tipo: ComprobanteType;
  complement: ComplementType;
  serie?: string;
  folio?: string;
  fecha?: Date;
  emisorIndex?: number;
  receptorIndex?: number;
}

export interface GeneratedCFDI {
  filename: string;
  xml: string;
  uuid: string;
  tipoLabel: string;
  total: number;
}

// Authentic-looking base64 certificate and signature strings for simulation
const MOCK_CERTIFICADO = "MIIFuzCCA1OgAwIBAgIUMDAwMDEwMDAwMDA1MDAwMDAwMDUwDQYJKoZIhvcNAQELBQAwggGEMSAwHgYDVQQDDBdBVVRPUklEQUQgQ0VSVElGSUNBRE9SQTEuMCwGA1UECgwlU0VSVklDSU8gREUgQURNSU5JU1RSQUNJT04gVFJJQlVUQVJJQTEaMBgGA1UECwwRU0FULUlFUyBBdXRob3JpdHkxKjAoBgkqhkiG9w0BCQEWG2NvbnRhY3RvLnRjbmljb0BzYXQuZ29iLm14MSswKQYDVQQJDCJBVi4gSElEQUxHTyA3NywgQ09MLiBHVUVSUkVSTzEOMAwGA1UEEQwFMDYzMDAxCzAJBgNVBAYTAk1YMRkwFwYDVQQIDBBESVNUUklUTyBGRURFUkFMMREwDwYDVQQHDAhDQUxURU1PQzEVMBMGA1UELRMMU0FUOTcwNzAxTk4zMRUwEwYDVQQFEwxSATk3MDcwMU5OM0hERkdSMDAxDzANBgNVBAsTBk9GQ0lOQTAeFw0yMTAxMDExMjAwMDBaFw0yNTAxMDExMjAwMDBhMIGRMSAwHgYDVQQDDBdFU0NVRUxBIEtFTVBFUiBVUkdBVEUgU0ExSDBGBgNVBAoMP0VTQ1VFTEEgS0VNUEVSIFVSR0FURSBTRSBERSBDRSBERSBDViBERSBERSBDViBERSBERSBDViBERSBERSBDVjElMCMGA1UELRMcRUtVOTAwMzE3M0M5IC8gSE9FRzcwMDkwMUtBOTEOMAwGA1UEBRMFMDEwMTBwggEiMA0GCSqGSIb3DQEBAQUAA4IBDwAwggEKAoIBAQDKF6rL9K7u+1G+N...";
const MOCK_SELLO_CFD = "MIIFvTCCAKWgAwIBAgIUMDAwMDEwMDAwMDA1MDc1ODUxODQwDQYJKoZIhvcNAQELBQAwggGEMSAwHgYDVQQDDBdBVVRPUklEQUQgQ0VSVElGSUNBRE9SQTEuMCwGA1UECgwlU0VSVklDSU8gREUgQURNSU5JU1RSQUNJT04gVFJJQlVUQVJJQTEaMBgGA1UECwwRU0FULUlFUyBBdXRob3JpdHkxKjAoBgkqhkiG9w0BCQEWG2NvbnRhY3RvLnRjbmljb0BzYXQuZ29iLm14MSswKQYDVQQJDCJBVi4gSElEQUxHTyA3NywgQ09MLiBHVUVSUkVSTzEOMAwGA1UEEQwFMDYzMDAxCzAJBgNVBAYTAk1YMRkwFwYDVQQIDBBESVNUUklUTyBGRURFUkFMMREwDwYDVQQHDAhDQUxURU1PQzEVMBMGA1UELRMMU0FUOTcwNzAxTk4zMRUwEwYDVQQFEwxSATk3MDcwMU5OM0hERkdSMDAxDzANBgNVBAsTBk9GQ0lOQTAeFw0yMTAxMDExMjAwMDBaFw0yNTAxMDExMjAwMDBaMIGRMSAwHgYDVQQDDBdFU0NVRUxBIEtFTVBFUiBVUkdBVEUgU0ExSDBGBgNVBAoMP0VTQ1VFTEEgS0VNUEVSIFVSR0FURSBTRSBERSBDRSBERSBDViBERSBERSBDViBERSBERSBDViBERSBERSBDVjElMCMGA1UELRMcRUtVOTAwMzE3M0M5IC8gSE9FRzcwMDkwMUtBOTEOMAwGA1UEBRMFMDEwMTBwggEiMA0GCSqGSIb3DQEBAQUAA4IBDwAwggEKAoIBAQDKF6rL9K7u...";
const MOCK_SELLO_SAT = "g3F7aK+72B0Z9FjUvB8sKwjG9y6p3n8wX0eJ0yZq78wA8F3J2lF9YmKwHw9lKmZ0fK3JmBwXzKqFw8J2LpKwHg6pKmLpKwF8yJmKwZ2LpKjG7p3F7aKmZq78wX0eJ2lF9YmKjG7p3F7aKmZq78wX0eJ0yZq78wA8F3J2lF9YmKwHw9lKmZ0fK3JmBwXzKqFw8J2LpKwHg6pKmLpKwF8yJmKwZ2LpKjG7p3F7aKmZq78wX0eJ2lF9YmKjG7p3F7aKmZq78wX0eJ0yZq78wA8F3J2lF9YmKwHw9lKmZ0fK3JmBwXzKqFw8J2LpKwHg6pKmLpKwF8yJmKwZ2LpKj==...";

/**
 * Helper to generate a realistic Timbre Fiscal Digital (TFD 1.1) complement block.
 */
function generateTFD(uuid: string, fechaStr: string): string {
  return `
  <tfd:TimbreFiscalDigital xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital" xsi:schemaLocation="http://www.sat.gob.mx/TimbreFiscalDigital http://www.sat.gob.mx/sitio_internet/cfd/TimbreFiscalDigital/TimbreFiscalDigitalv11.xsd" Version="1.1" UUID="${uuid}" FechaTimbrado="${fechaStr}" RfcProvCertif="SAD110722MQA" SelloCFD="${MOCK_SELLO_CFD.substring(0, 100)}..." SelloSAT="${MOCK_SELLO_SAT.substring(0, 100)}..." NoCertificadoSAT="00001000000504204441"/>
  `.trim();
}

/**
 * Generates a complete XML CFDI 4.0 document based on configuration.
 */
export function generateCFDI40(config: CFDIConfig): GeneratedCFDI {
  const uuid = generateUUID();
  const dateObj = config.fecha || new Date();
  const dateStr = formatSATDate(dateObj);
  
  // Force specific indices based on document requirements
  let emisorIndex = config.emisorIndex;
  let receptorIndex = config.receptorIndex;
  
  const tipo = config.tipo;
  let complement = config.complement;
  
  // Overrides to force complement logic
  if (tipo === "P") complement = "pagos";
  if (tipo === "N") complement = "nomina";
  if (complement === "comercioexterior") {
    // Comercio Exterior requires foreign recipient XEXX010101000
    receptorIndex = RECEPTOR_CATALOG.findIndex(r => r.rfc === "XEXX010101000");
  }

  // Select Emisor and Receptor
  const emisor = emisorIndex !== undefined ? EMISOR_CATALOG[emisorIndex] : getRandomElement(EMISOR_CATALOG);
  const receptor = receptorIndex !== undefined && receptorIndex !== -1 ? RECEPTOR_CATALOG[receptorIndex] : getRandomElement(RECEPTOR_CATALOG);
  
  const serie = config.serie || "MOCK";
  const folio = config.folio || getRandomInt(100, 9999).toString();
  
  let xml = `<?xml version="1.0" encoding="utf-8"?>`;
  
  // Namespaces (TFD is always present)
  let namespaces = `xmlns:cfdi="http://www.sat.gob.mx/cfd/4" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital"`;
  let schemaLoc = `http://www.sat.gob.mx/cfd/4 http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd http://www.sat.gob.mx/TimbreFiscalDigital http://www.sat.gob.mx/sitio_internet/cfd/TimbreFiscalDigital/TimbreFiscalDigitalv11.xsd`;
  
  if (complement === "cartaporte") {
    namespaces += ` xmlns:cartaporte31="http://www.sat.gob.mx/CartaPorte31"`;
    schemaLoc += ` http://www.sat.gob.mx/CartaPorte31 http://www.sat.gob.mx/sitio_internet/cfd/CartaPorte/CartaPorte31.xsd`;
  } else if (complement === "pagos") {
    namespaces += ` xmlns:pago20="http://www.sat.gob.mx/Pagos20"`;
    schemaLoc += ` http://www.sat.gob.mx/Pagos20 http://www.sat.gob.mx/sitio_internet/cfd/Pagos/Pagos20.xsd`;
  } else if (complement === "comercioexterior") {
    namespaces += ` xmlns:cce20="http://www.sat.gob.mx/ComercioExterior20"`;
    schemaLoc += ` http://www.sat.gob.mx/ComercioExterior20 http://www.sat.gob.mx/sitio_internet/cfd/ComercioExterior20/ComercioExterior20.xsd`;
  } else if (complement === "nomina") {
    namespaces += ` xmlns:nomina12="http://www.sat.gob.mx/nomina12"`;
    schemaLoc += ` http://www.sat.gob.mx/nomina12 http://www.sat.gob.mx/sitio_internet/cfd/nomina/nomina12.xsd`;
  }

  // -------------------------------------------------------------
  // BRANCH A: RECEPCIÓN DE PAGOS 2.0 (TipoDeComprobante = "P")
  // -------------------------------------------------------------
  if (tipo === "P") {
    const pagosRes = generatePagos20XML();
    const tfdXml = generateTFD(uuid, dateStr);
    
    xml += `
<cfdi:Comprobante ${namespaces} xsi:schemaLocation="${schemaLoc}" Version="4.0" Serie="${serie}" Folio="${folio}" Fecha="${dateStr}" Sello="${MOCK_SELLO_CFD}" NoCertificado="00001000000507585184" Certificado="${MOCK_CERTIFICADO}" SubTotal="0" Moneda="XXX" Total="0" TipoDeComprobante="P" Exportacion="01" LugarExpedicion="${emisor.zipCode}">
  <cfdi:Emisor Rfc="${emisor.rfc}" Nombre="${emisor.name}" RegimenFiscal="${emisor.regimen}"/>
  <cfdi:Receptor Rfc="${receptor.rfc}" Nombre="${receptor.name}" DomicilioFiscalReceptor="${receptor.zipCode}" RegimenFiscalReceptor="${receptor.regimen === "616" ? "616" : receptor.regimen}" UsoCFDI="CP01"/>
  <cfdi:Conceptos>
    <cfdi:Concepto ClaveProdServ="84111506" Cantidad="1" ClaveUnidad="ACT" Descripcion="Pago" ValorUnitario="0" Importe="0" ObjetoImp="01"/>
  </cfdi:Conceptos>
  <cfdi:Complemento>
    ${pagosRes.xmlFragment}
    ${tfdXml}
  </cfdi:Complemento>
</cfdi:Comprobante>
    `.trim();
    
    return {
      filename: `${emisor.rfc}_${receptor.rfc}_P_${folio}.xml`,
      xml: formatXML(xml),
      uuid,
      tipoLabel: "Pago (P)",
      total: pagosRes.totalMonto
    };
  }

  // -------------------------------------------------------------
  // BRANCH B: NÓMINA 1.2 (TipoDeComprobante = "N")
  // -------------------------------------------------------------
  if (tipo === "N") {
    const nominaRes = generateNomina12XML();
    const tfdXml = generateTFD(uuid, dateStr);
    
    xml += `
<cfdi:Comprobante ${namespaces} xsi:schemaLocation="${schemaLoc}" Version="4.0" Serie="${serie}" Folio="${folio}" Fecha="${dateStr}" Sello="${MOCK_SELLO_CFD}" NoCertificado="00001000000507585184" Certificado="${MOCK_CERTIFICADO}" SubTotal="${formatDecimal(nominaRes.subTotal)}" Descuento="${formatDecimal(nominaRes.discount)}" Moneda="MXN" Total="${formatDecimal(nominaRes.total)}" TipoDeComprobante="N" Exportacion="01" LugarExpedicion="${emisor.zipCode}">
  <cfdi:Emisor Rfc="${emisor.rfc}" Nombre="${emisor.name}" RegimenFiscal="${emisor.regimen}"/>
  <cfdi:Receptor Rfc="${receptor.rfc}" Nombre="${receptor.name}" DomicilioFiscalReceptor="${receptor.zipCode}" RegimenFiscalReceptor="${receptor.regimen}" UsoCFDI="CN01"/>
  <cfdi:Conceptos>
    <cfdi:Concepto ClaveProdServ="84111505" Cantidad="1" ClaveUnidad="ACT" Descripcion="Pago de nómina" ValorUnitario="${formatDecimal(nominaRes.subTotal)}" Importe="${formatDecimal(nominaRes.subTotal)}" Descuento="${formatDecimal(nominaRes.discount)}" ObjetoImp="01"/>
  </cfdi:Conceptos>
  <cfdi:Complemento>
    ${nominaRes.xmlFragment}
    ${tfdXml}
  </cfdi:Complemento>
</cfdi:Comprobante>
    `.trim();

    return {
      filename: `${emisor.rfc}_${receptor.rfc}_N_${folio}.xml`,
      xml: formatXML(xml),
      uuid,
      tipoLabel: "Nómina (N)",
      total: nominaRes.total
    };
  }

  // -------------------------------------------------------------
  // BRANCH C: TRASLADO (TipoDeComprobante = "T")
  // -------------------------------------------------------------
  if (tipo === "T") {
    const tfdXml = generateTFD(uuid, dateStr);
    
    xml += `
<cfdi:Comprobante ${namespaces} xsi:schemaLocation="${schemaLoc}" Version="4.0" Serie="${serie}" Folio="${folio}" Fecha="${dateStr}" Sello="${MOCK_SELLO_CFD}" NoCertificado="00001000000507585184" Certificado="${MOCK_CERTIFICADO}" SubTotal="0" Moneda="MXN" Total="0" TipoDeComprobante="T" Exportacion="01" LugarExpedicion="${emisor.zipCode}">
  <cfdi:Emisor Rfc="${emisor.rfc}" Nombre="${emisor.name}" RegimenFiscal="${emisor.regimen}"/>
  <cfdi:Receptor Rfc="${receptor.rfc}" Nombre="${receptor.name}" DomicilioFiscalReceptor="${receptor.zipCode}" RegimenFiscalReceptor="${receptor.regimen}" UsoCFDI="S01"/>
  <cfdi:Conceptos>
    <cfdi:Concepto ClaveProdServ="78101802" Cantidad="1" ClaveUnidad="E48" Descripcion="Servicio de traslado de mercancías" ValorUnitario="0" Importe="0" ObjetoImp="01"/>
  </cfdi:Conceptos>
  <cfdi:Complemento>
    ${complement === "cartaporte" ? generateCartaPorte31XML(emisor.rfc, receptor.rfc) : ""}
    ${tfdXml}
  </cfdi:Complemento>
</cfdi:Comprobante>
    `.trim();

    return {
      filename: `${emisor.rfc}_${receptor.rfc}_T_${folio}_CP.xml`,
      xml: formatXML(xml),
      uuid,
      tipoLabel: "Traslado (T)",
      total: 0
    };
  }

  // -------------------------------------------------------------
  // BRANCH D: INGRESO ("I") / EGRESO ("E")
  // -------------------------------------------------------------
  const numConcepts = getRandomInt(1, 3);
  const concepts: any[] = [];
  
  let subTotal = 0;
  let totalDiscount = 0;
  let totalTaxBase = 0;
  let totalTaxAmount = 0;
  
  // FX Currency calculation if Comercio Exterior is selected (Prices mapped in USD)
  const currency = complement === "comercioexterior" ? "USD" : "MXN";
  const fxRate = complement === "comercioexterior" ? 20.15 : 1.0;
  
  for (let i = 0; i < numConcepts; i++) {
    let product = getRandomElement(PRODUCT_CATALOG);
    if (complement === "cartaporte" && i === 0) {
      product = PRODUCT_CATALOG.find(p => p.code === "78101802") || product;
    }
    
    const qty = getRandomInt(1, 5);
    // Base unit price in MXN or USD
    const unitPrice = roundTo((product.approxUnitPrice / (currency === "USD" ? 20.0 : 1.0)) * getRandomRange(0.85, 1.15));
    const amount = roundTo(qty * unitPrice);
    
    // Apply discount occasionally
    const discount = getRandomInt(1, 10) > 8 ? roundTo(amount * 0.05) : 0;
    const base = roundTo(amount - discount);
    const taxAmount = roundTo(base * 0.16); // 16% IVA
    
    concepts.push({
      product,
      qty,
      unitPrice,
      amount,
      discount,
      base,
      taxAmount
    });
    
    subTotal = roundTo(subTotal + amount);
    totalDiscount = roundTo(totalDiscount + discount);
    totalTaxBase = roundTo(totalTaxBase + base);
    totalTaxAmount = roundTo(totalTaxAmount + taxAmount);
  }
  
  const total = roundTo(subTotal - totalDiscount + totalTaxAmount);
  const formaPago = getRandomElement(["01", "03", "04", "99"]);
  const metodoPago = formaPago === "99" ? "PPD" : "PUE";
  
  const relatedUuid = generateUUID();
  const tfdXml = generateTFD(uuid, dateStr);
  const exportType = complement === "comercioexterior" ? "02" : "01";
  
  // Build header Comprobante tag
  let comprobanteAttrs = `${namespaces} xsi:schemaLocation="${schemaLoc}" Version="4.0" Serie="${serie}" Folio="${folio}" Fecha="${dateStr}" Sello="${MOCK_SELLO_CFD}" `;
  
  if (formaPago) comprobanteAttrs += `FormaPago="${formaPago}" `;
  comprobanteAttrs += `NoCertificado="00001000000507585184" Certificado="${MOCK_CERTIFICADO}" SubTotal="${formatDecimal(subTotal)}" `;
  if (totalDiscount > 0) comprobanteAttrs += `Descuento="${formatDecimal(totalDiscount)}" `;
  comprobanteAttrs += `Moneda="${currency}" `;
  if (currency === "USD") comprobanteAttrs += `TipoCambio="${formatDecimal(fxRate, 4)}" `;
  comprobanteAttrs += `Total="${formatDecimal(total)}" TipoDeComprobante="${tipo}" Exportacion="${exportType}" MetodoPago="${metodoPago}" LugarExpedicion="${emisor.zipCode}"`;

  xml += `
<cfdi:Comprobante ${comprobanteAttrs}>`;

  // Add CfdiRelacionados if it is a Credit Note (Egreso)
  if (tipo === "E") {
    xml += `
  <cfdi:CfdiRelacionados TipoRelacion="01">
    <cfdi:CfdiRelacionado UUID="${relatedUuid}"/>
  </cfdi:CfdiRelacionados>`;
  }

  xml += `
  <cfdi:Emisor Rfc="${emisor.rfc}" Nombre="${emisor.name}" RegimenFiscal="${emisor.regimen}"/>`;
  
  // Custom foreign Receptor parameters for Comercio Exterior
  if (complement === "comercioexterior") {
    xml += `
  <cfdi:Receptor Rfc="${receptor.rfc}" Nombre="${receptor.name}" DomicilioFiscalReceptor="${emisor.zipCode}" RegimenFiscalReceptor="616" UsoCFDI="S01" ResidenciaFiscal="USA" NumRegIdTrib="USA-EXP-${getRandomInt(100000, 999999)}"/>`;
  } else {
    xml += `
  <cfdi:Receptor Rfc="${receptor.rfc}" Nombre="${receptor.name}" DomicilioFiscalReceptor="${receptor.zipCode}" RegimenFiscalReceptor="${receptor.regimen}" UsoCFDI="${tipo === "E" ? "G02" : (receptor.rfc === "XAXX010101000" ? "S01" : "G03")}"/>`;
  }

  xml += `
  <cfdi:Conceptos>`;
  
  concepts.forEach(c => {
    xml += `
    <cfdi:Concepto ClaveProdServ="${c.product.code}" Cantidad="${formatDecimal(c.qty)}" ClaveUnidad="${c.product.unitCode}" Unidad="${c.product.unitName}" Descripcion="${c.product.description}" ValorUnitario="${formatDecimal(c.unitPrice)}" Importe="${formatDecimal(c.amount)}" Descuento="${formatDecimal(c.discount)}" ObjetoImp="02">
      <cfdi:Impuestos>
        <cfdi:Traslados>
          <cfdi:Traslado Base="${formatDecimal(c.base)}" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="${formatDecimal(c.taxAmount)}"/>
        </cfdi:Traslados>
      </cfdi:Impuestos>
    </cfdi:Concepto>`;
  });
  
  xml += `
  </cfdi:Conceptos>
  <cfdi:Impuestos TotalImpuestosTrasladados="${formatDecimal(totalTaxAmount)}">
    <cfdi:Traslados>
      <cfdi:Traslado Base="${formatDecimal(totalTaxBase)}" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="${formatDecimal(totalTaxAmount)}"/>
    </cfdi:Traslados>
  </cfdi:Impuestos>
  <cfdi:Complemento>
    ${complement === "cartaporte" ? generateCartaPorte31XML(emisor.rfc, receptor.rfc) : ""}
    ${complement === "comercioexterior" ? generateComercioExterior20XML(concepts) : ""}
    ${tfdXml}
  </cfdi:Complemento>
</cfdi:Comprobante>`;
  
  const filename = `${emisor.rfc}_${receptor.rfc}_${tipo}_${folio}${complement === "cartaporte" ? "_CP" : (complement === "comercioexterior" ? "_CCE" : "")}.xml`;
  
  let tipoLabel = tipo === "I" ? "Ingreso (I)" : "Egreso (E)";
  if (complement === "cartaporte") tipoLabel += " c/ Carta Porte 3.1";
  if (complement === "comercioexterior") tipoLabel += " c/ Comercio Exterior 2.0";

  return {
    filename,
    xml: formatXML(xml),
    uuid,
    tipoLabel,
    total: roundTo(total * (currency === "USD" ? fxRate : 1.0)) // Report totals in MXN equivalent for logging
  };
}
export default generateCFDI40;
