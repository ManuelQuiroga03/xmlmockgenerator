import {
  generateUUID,
  getRandomElement,
  getRandomRange,
  getRandomInt,
  formatSATDate
} from "./mockData";
import { formatDecimal, roundTo } from "../utils/satMath";

export interface Pagos20Result {
  xmlFragment: string;
  totalMonto: number;
}

/**
 * Generates a valid XML fragment for the Recepción de Pagos 2.0 Complement.
 * Conforms to the http://www.sat.gob.mx/Pagos20 schema.
 */
export function generatePagos20XML(): Pagos20Result {
  // Related Invoice details
  const relatedUuid = generateUUID();
  const relatedSerie = "FAC";
  const relatedFolio = getRandomInt(1001, 9999).toString();
  
  // Payment math
  const originalAmount = roundTo(getRandomRange(5000, 80000));
  const partialityNum = getRandomInt(1, 3);
  
  let previousBalance = originalAmount;
  if (partialityNum > 1) {
    // If it's the 2nd or 3rd partiality, reduce the previous balance
    previousBalance = roundTo(originalAmount * (1 - (partialityNum - 1) * 0.3));
  }

  // Amount paid in this transaction
  const amountPaid = roundTo(previousBalance * getRandomRange(0.4, 0.9));
  const remainingBalance = roundTo(previousBalance - amountPaid);

  // IVA 16% Calculations for the related document (DoctoRelacionado)
  // BaseDR = ImpPagado / 1.16
  const baseDR = roundTo(amountPaid / 1.16);
  const taxDR = roundTo(amountPaid - baseDR); // Ensures BaseDR + TaxDR exactly matches amountPaid

  // Payment details
  const payDate = new Date();
  payDate.setMinutes(payDate.getMinutes() - getRandomInt(10, 240)); // Happened earlier today
  const payForm = getRandomElement(["03", "04", "01", "28"]); // Transfer, Credit Card, Cash, Debit Card
  const numOperation = getRandomInt(100000, 999999).toString();

  const xmlFragment = `
  <pago20:Pagos Version="2.0">
    <pago20:Totales MontoTotalPagos="${formatDecimal(amountPaid)}" TotalTrasladosBaseIVA16="${formatDecimal(baseDR)}" TotalTrasladosImpuestoIVA16="${formatDecimal(taxDR)}"/>
    <pago20:Pago FechaPago="${formatSATDate(payDate)}" FormaDePagoP="${payForm}" MonedaP="MXN" TipoCambioP="1" Monto="${formatDecimal(amountPaid)}" NumOperacion="${numOperation}">
      <pago20:DoctoRelacionado IdDocumento="${relatedUuid}" Serie="${relatedSerie}" Folio="${relatedFolio}" MonedaDR="MXN" EquivalenciaDR="1" MetodoDePagoDR="PPD" NumParcialidad="${partialityNum}" ImpSaldoAnt="${formatDecimal(previousBalance)}" ImpPagado="${formatDecimal(amountPaid)}" ImpSaldoInsoluto="${formatDecimal(remainingBalance)}" ObjetoImpDR="02">
        <pago20:ImpuestosDR>
          <pago20:TrasladosDR>
            <pago20:TrasladoDR BaseDR="${formatDecimal(baseDR)}" ImpuestoDR="002" TipoFactorDR="Tasa" TasaOCuotaDR="0.160000" ImporteDR="${formatDecimal(taxDR)}"/>
          </pago20:TrasladosDR>
        </pago20:ImpuestosDR>
      </pago20:DoctoRelacionado>
    </pago20:Pago>
  </pago20:Pagos>
  `.trim();

  return {
    xmlFragment,
    totalMonto: amountPaid
  };
}
