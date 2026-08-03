import { getRandomInt, getRandomRange, formatSATDate } from "./mockData";
import { formatDecimal, roundTo } from "../utils/satMath";

export interface Nomina12Result {
  xmlFragment: string;
  subTotal: number; // Sum of perceptions
  discount: number; // Sum of deductions
  total: number; // Net paid
}

/**
 * Generates a valid XML fragment for the Nómina 1.2 Complement.
 * Conforms to the http://www.sat.gob.mx/nomina12 schema.
 */
export function generateNomina12XML(): Nomina12Result {

  // Random CURP & NSS
  const birthYear = getRandomInt(70, 99).toString();
  const curp = `PEPJ${birthYear}0101HDFRRN0${getRandomInt(1, 9)}`;
  const nss = `12${getRandomInt(100000000, 999999999)}`;
  
  // Payment dates
  const now = new Date();
  const payDate = formatSATDate(now).substring(0, 10); // YYYY-MM-DD
  
  const initialDate = new Date();
  initialDate.setDate(now.getDate() - 15);
  const payInitialDate = formatSATDate(initialDate).substring(0, 10);
  
  const finalDate = new Date();
  finalDate.setDate(now.getDate() - 1);
  const payFinalDate = formatSATDate(finalDate).substring(0, 10);

  // Salary math (Bi-weekly)
  const salaryDaily = roundTo(getRandomRange(250, 1200), 2);
  const salaryBase = roundTo(salaryDaily * 15, 2);
  
  // Deductions
  const isr = roundTo(salaryBase * 0.12, 2); // 12% ISR
  const imss = roundTo(salaryBase * 0.03, 2); // 3% IMSS
  const totalDeductions = roundTo(isr + imss, 2);
  const netPay = roundTo(salaryBase - totalDeductions, 2);

  const xmlFragment = `
  <nomina12:Nomina Version="1.2" TipoNomina="O" FechaPago="${payDate}" FechaInicialPago="${payInitialDate}" FechaFinalPago="${payFinalDate}" NumDiasPagados="15.000" TotalPercepciones="${formatDecimal(salaryBase)}" TotalDeducciones="${formatDecimal(totalDeductions)}" TotalOtrosPagos="0.00">
    <nomina12:Emisor RegistroPatronal="Y68${getRandomInt(10000000, 99999999)}"/>
    <nomina12:Receptor Curp="${curp}" NumSeguridadSocial="${nss}" FechaInicioRelLaboral="2020-03-01" Antiguedad="P6Y" TipoContrato="01" TipoJornada="01" Sindicalizado="No" TipoRegimen="02" NumEmpleado="EMP-${getRandomInt(100, 999)}" Departamento="TI" Puesto="Desarrollador" RiesgoPuesto="1" PeriodicidadPago="04" Banco="012" Cuenta="123456789012345678" SalarioBaseCotApor="${formatDecimal(salaryDaily)}" SalarioDiarioIntegrado="${formatDecimal(salaryDaily * 1.05)}"/>
    <nomina12:Percepciones TotalSueldos="${formatDecimal(salaryBase)}" TotalGravado="${formatDecimal(salaryBase)}" TotalExento="0.00">
      <nomina12:Percepcion TipoPercepcion="001" Clave="P-001" Concepto="Sueldo Ordinario" ImporteGravado="${formatDecimal(salaryBase)}" ImporteExento="0.00"/>
    </nomina12:Percepciones>
    <nomina12:Deducciones TotalOtrasDeducciones="0.00" TotalImpuestosRetenidos="${formatDecimal(totalDeductions)}">
      <nomina12:Deduccion TipoDeduccion="002" Clave="D-002" Concepto="Retención de ISR" Importe="${formatDecimal(isr)}"/>
      <nomina12:Deduccion TipoDeduccion="001" Clave="D-001" Concepto="Seguridad Social IMSS" Importe="${formatDecimal(imss)}"/>
    </nomina12:Deducciones>
  </nomina12:Nomina>
  `.trim();

  return {
    xmlFragment,
    subTotal: salaryBase,
    discount: totalDeductions,
    total: netPay
  };
}
