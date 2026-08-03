import {
  CARTA_PORTE_LOCATIONS,
  TRUCK_CONFIGS,
  DRIVER_CATALOG,
  getRandomElement,
  getRandomRange,
  getRandomInt,
  formatSATDate
} from "./mockData";
import { formatDecimal } from "../utils/satMath";

/**
 * Generates the mandatory IdCCP (Identificador Carta Porte) for version 3.1.
 * Format: CCC + UUID-like structure (total 36 characters with hyphens at 11, 16, 21, and 26).
 */
export function generateIdCCP(): string {
  const chars = '0123456789abcdef';
  const getHex = (len: number) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * 16)]).join('');
  
  // CCC + 5 hex + '-' + 4 hex + '-' + 4 hex + '-' + 4 hex + '-' + 12 hex = 3 + 5 + 1 + 4 + 1 + 4 + 1 + 4 + 1 + 12 = 36 chars
  return `CCC${getHex(5)}-${getHex(4)}-${getHex(4)}-${getHex(4)}-${getHex(12)}`.toLowerCase();
}

/**
 * Generates a valid XML fragment for the Carta Porte 3.1 Complement.
 * Conforms to the http://www.sat.gob.mx/CartaPorte31 schema.
 */
export function generateCartaPorte31XML(emisorRfc: string, receptorRfc: string): string {
  // Select random coordinates
  const origin = getRandomElement(CARTA_PORTE_LOCATIONS);
  let destination = getRandomElement(CARTA_PORTE_LOCATIONS);
  while (destination.zip === origin.zip) {
    destination = getRandomElement(CARTA_PORTE_LOCATIONS);
  }

  // Setup travel details
  const distance = getRandomInt(80, 650);
  const totalWeight = getRandomRange(500, 18000);
  const netWeight = totalWeight * 0.95;
  const numGoods = getRandomInt(1, 3);
  
  // Date setup
  const now = new Date();
  const exitDate = new Date(now.getTime() + 1000 * 60 * 60 * 2);
  const arrivalDate = new Date(exitDate.getTime() + 1000 * 60 * 60 * (distance / 60));

  // Truck and Driver details
  const truck = getRandomElement(TRUCK_CONFIGS);
  const driver = getRandomElement(DRIVER_CATALOG);
  const idCCP = generateIdCCP();

  // Generate merchandise nodes dynamically
  let merchandiseNodes = "";
  for (let i = 1; i <= numGoods; i++) {
    const itemWeight = totalWeight / numGoods;
    const itemNet = itemWeight * 0.95;
    const itemQuantity = getRandomInt(5, 500);

    const mockGoods = [
      { code: "10101502", desc: "Alimento balanceado para mascotas en sacos" },
      { code: "50192100", desc: "Botanas elaboradas de papa y maíz" },
      { code: "24112403", desc: "Cajas plegadizas de cartón corrugado" }
    ];
    const goodsItem = mockGoods[i % mockGoods.length];

    merchandiseNodes += `
      <cartaporte31:Mercancia ClaveProdServCP="${goodsItem.code}" Descripcion="${goodsItem.desc}" Cantidad="${formatDecimal(itemQuantity)}" ClaveUnidad="H87" Unidad="Pieza" PesoEnKgs="${formatDecimal(itemWeight)}">
        <cartaporte31:DetalleMercancia UnidadPesoMerc="KGM" PesoBruto="${formatDecimal(itemWeight)}" PesoNeto="${formatDecimal(itemNet)}" PesoTara="${formatDecimal(itemWeight - itemNet)}"/>
      </cartaporte31:Mercancia>`;
  }

  // Build the complete CartaPorte 3.1 tag block
  return `
  <cartaporte31:CartaPorte Version="3.1" TranspInternac="No" TotalDistRec="${formatDecimal(distance)}" IdCCP="${idCCP}">
    <cartaporte31:Ubicaciones>
      <cartaporte31:Ubicacion TipoUbicacion="Origen" IDUbicacion="OR000001" RFCRemitenteDestinatario="${emisorRfc}" FechaHoraSalidaLlegada="${formatSATDate(exitDate)}" DistanciaRecorrida="0.00">
        <cartaporte31:Domicilio Calle="${origin.address}" Municipio="${origin.city}" Estado="${origin.state}" Pais="MEX" CodigoPostal="${origin.zip}"/>
      </cartaporte31:Ubicacion>
      <cartaporte31:Ubicacion TipoUbicacion="Destino" IDUbicacion="DE000001" RFCRemitenteDestinatario="${receptorRfc}" FechaHoraSalidaLlegada="${formatSATDate(arrivalDate)}" DistanciaRecorrida="${formatDecimal(distance)}">
        <cartaporte31:Domicilio Calle="${destination.address}" Municipio="${destination.city}" Estado="${destination.state}" Pais="MEX" CodigoPostal="${destination.zip}"/>
      </cartaporte31:Ubicacion>
    </cartaporte31:Ubicaciones>
    <cartaporte31:Mercancias NumTotalMercancias="${numGoods}" PesoBrutoTotal="${formatDecimal(totalWeight)}" UnidadPeso="KGM" PesoNetoTotal="${formatDecimal(netWeight)}">
      ${merchandiseNodes}
      <cartaporte31:Autotransporte PermSCT="TPAF01" NumPermisoSCT="SCT-TX-${getRandomInt(10000, 99999)}-MEX">
        <cartaporte31:IdentificacionVehicular ConfigVehicular="${truck.config}" PlacaVM="${truck.plate}" AnioModeloVM="${getRandomInt(2018, 2026)}"/>
        <cartaporte31:Seguros AseguraRespCivil="Aseguradora ATLAS S.A." PolizaRespCivil="ATLAS-RC-${getRandomInt(100000, 999999)}"/>
      </cartaporte31:Autotransporte>
    </cartaporte31:Mercancias>
    <cartaporte31:FiguraTransporte>
      <cartaporte31:TiposFigura TipoFigura="01" RFCFigura="${driver.rfc}" NumLicencia="${driver.license}" NombreFigura="${driver.name}">
        <cartaporte31:Domicilio Calle="Calle Primera de Mayo 12" Municipio="Toluca" Estado="MEX" Pais="MEX" CodigoPostal="50000"/>
      </cartaporte31:TiposFigura>
    </cartaporte31:FiguraTransporte>
  </cartaporte31:CartaPorte>
  `.trim();
}
