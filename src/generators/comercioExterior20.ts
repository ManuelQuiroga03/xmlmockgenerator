import { getRandomInt } from "./mockData";
import { formatDecimal, roundTo } from "../utils/satMath";

/**
 * Generates a valid XML fragment for the Comercio Exterior 2.0 Complement.
 * Conforms to the http://www.sat.gob.mx/ComercioExterior20 schema.
 */
export function generateComercioExterior20XML(concepts: any[]): string {
  // Mock foreign address details (commonly USA for Mexican exports)
  const states = ["TX", "CA", "NY", "FL", "IL"];
  const cities = ["Houston", "Los Angeles", "New York", "Miami", "Chicago"];
  const zipCodes = ["77001", "90001", "10001", "33101", "60601"];
  
  const randIndex = getRandomInt(0, states.length - 1);
  const state = states[randIndex];
  const city = cities[randIndex];
  const zip = zipCodes[randIndex];
  const street = `Industrial Blvd Suite ${getRandomInt(100, 999)}`;

  // Total value in USD of the exported goods
  let totalValueUSD = 0;
  let mercanciasNodes = "";

  concepts.forEach((concept, index) => {
    // Convert MXN concept price to USD (Simulate exchange rate of 20.00 MXN = 1 USD)
    const qty = concept.qty;
    const unitPriceUSD = roundTo(concept.unitPrice / 20.0, 2);
    const amountUSD = roundTo(qty * unitPriceUSD, 2);
    totalValueUSD = roundTo(totalValueUSD + amountUSD, 2);

    // Common harmonized system tariff codes (Fracción Arancelaria)
    const tariffCodes = ["39269099", "85171800", "61091001", "10059099"];
    const tariff = tariffCodes[index % tariffCodes.length];

    mercanciasNodes += `
      <cce20:Mercancia NoIdentificacion="EXP-PROD-${concept.product.code}" FraccionArancelaria="${tariff}" CantidadAduana="${formatDecimal(qty, 3)}" UnidadAduana="06" ValorUnitarioAduana="${formatDecimal(unitPriceUSD)}" ValorDolares="${formatDecimal(amountUSD)}"/>`;
  });

  return `
  <cce20:ComercioExterior Version="2.0" TipoOperacion="2" ClaveDePedimento="A1" CertificadoOrigen="0" Subdivision="0" TotalDolares="${formatDecimal(totalValueUSD)}">
    <cce20:Receptor>
      <cce20:Domicilio Calle="${street}" NumeroExterior="${getRandomInt(10, 999)}" Colonia="Industrial" Localidad="${city}" Municipio="${city}" Estado="${state}" Pais="USA" CodigoPostal="${zip}"/>
    </cce20:Receptor>
    <cce20:Mercancias>
      ${mercanciasNodes.trim()}
    </cce20:Mercancias>
  </cce20:ComercioExterior>
  `.trim();
}
