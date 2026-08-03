/**
 * Catalogs and random data generator helpers for CFDI 4.0 mock records.
 * Uses official test RFCs and standard values conforming to SAT rules.
 */

export interface RFCInfo {
  rfc: string;
  name: string;
  regimen: string;
  zipCode: string;
}

// Official SAT test RFCs and names (Valid for Staging & PAC validation)
export const EMISOR_CATALOG: RFCInfo[] = [
  { rfc: "EKU9003173C9", name: "ESCUELA KEMPER URGATE", regimen: "601", zipCode: "01219" },
  { rfc: "AAA010101AAA", name: "ACCESORIOS AUTOMOTRICES DE ANTEQUERA", regimen: "601", zipCode: "68000" },
  { rfc: "FHO1210057E9", name: "FARMACIAS DE HUERTA Y OCAMPO", regimen: "601", zipCode: "03100" },
  { rfc: "RSO991122DY8", name: "RESTAURANTE EL SINALOENSE", regimen: "626", zipCode: "80000" }
];

export const RECEPTOR_CATALOG: RFCInfo[] = [
  { rfc: "URE180429BY4", name: "UNIVERSIDAD DE REHABILITACION", regimen: "603", zipCode: "04300" },
  { rfc: "SOHM7509187Q8", name: "MANUEL SOTO HERRERA", regimen: "605", zipCode: "03100" },
  { rfc: "PEPJ8001019N2", name: "JUAN PEREZ PEREZ", regimen: "612", zipCode: "44100" },
  { rfc: "HEGR7601014V1", name: "RAMIRO HERNANDEZ GOMEZ", regimen: "612", zipCode: "64000" },
  { rfc: "COSC8001017A3", name: "CLARA COUTO SANCHEZ", regimen: "606", zipCode: "06300" },
  { rfc: "VACE800101I45", name: "ELVIA VAZQUEZ CASTRO", regimen: "612", zipCode: "50000" },
  { rfc: "XAXX010101000", name: "PUBLICO EN GENERAL", regimen: "616", zipCode: "01219" }, // General Public
  { rfc: "XEXX010101000", name: "RESIDENTES EN EL EXTRANJERO", regimen: "616", zipCode: "01219" } // Foreigners
];

// Product / Service Claves with their descriptions and default units
export interface ProductCatalogItem {
  code: string;
  description: string;
  unitCode: string;
  unitName: string;
  approxUnitPrice: number;
}

export const PRODUCT_CATALOG: ProductCatalogItem[] = [
  { code: "84111506", description: "Servicios de facturación", unitCode: "E48", unitName: "Servicio", approxUnitPrice: 1500.00 },
  { code: "43231500", description: "Software de soporte", unitCode: "E48", unitName: "Servicio", approxUnitPrice: 4800.00 },
  { code: "81111508", description: "Desarrollo de sistemas", unitCode: "E48", unitName: "Servicio", approxUnitPrice: 25000.00 },
  { code: "10101502", description: "Alimento para mascotas premium", unitCode: "H87", unitName: "Pieza", approxUnitPrice: 380.00 },
  { code: "50192100", description: "Botanas de maíz mixtas", unitCode: "H87", unitName: "Pieza", approxUnitPrice: 45.00 },
  { code: "78101802", description: "Servicios de transporte de carga por carretera", unitCode: "E48", unitName: "Servicio", approxUnitPrice: 12000.00 },
  { code: "24112403", description: "Cajas de cartón para embalaje", unitCode: "H87", unitName: "Pieza", approxUnitPrice: 18.50 },
  { code: "46181504", description: "Guantes de seguridad de carnaza", unitCode: "PR", unitName: "Par", approxUnitPrice: 85.00 }
];

// Carta Porte specific catalog for weight and locations
export const CARTA_PORTE_LOCATIONS = [
  { state: "MEX", city: "Toluca", zip: "50000", address: "Av. Industrial 400" },
  { state: "NLE", city: "Monterrey", zip: "64000", address: "Carr. Miguel Alemán Km 15" },
  { state: "JAL", city: "Guadalajara", zip: "44100", address: "Calz. Del Federalismo 1020" },
  { state: "QUE", city: "Querétaro", zip: "76000", address: "Av. Cinco de Febrero 850" },
  { state: "VER", city: "Veracruz", zip: "91700", address: "Av. Marina Mercante 50" },
  { state: "CDMX", city: "Ciudad de México", zip: "02300", address: "Calz. Vallejo 180" }
];

export const TRUCK_CONFIGS = [
  { config: "C3", description: "Camión Unitario (3 llantas en eje motriz)", plate: "43-AB-8A" },
  { config: "T3S2", description: "Tractocamión Articulado (3 ejes, 2 semirremolque)", plate: "22-XY-4Z" },
  { config: "C2", description: "Camión Unitario (2 ejes)", plate: "89-CD-3E" }
];

export const DRIVER_CATALOG = [
  { name: "CARLOS MENDEZ GOMEZ", rfc: "MEGC8002157A8", license: "FED1234567-A" },
  { name: "ROBERTO SANCHEZ REYES", rfc: "SARR7211059Z3", license: "FED9876543-B" },
  { name: "LUIS MORALES FLORES", rfc: "MOFL8803108T1", license: "FED4561239-C" }
];

/**
 * Returns a random element from an array.
 */
export function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Returns a random number between min and max (inclusive).
 */
export function getRandomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/**
 * Returns a random integer between min and max (inclusive).
 */
export function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a valid version 4 GUID/UUID for standard XML Comprobante Folios.
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16).toUpperCase();
  });
}

/**
 * Formats a Date object to SAT compliant format (YYYY-MM-DDThh:mm:ss).
 */
export function formatSATDate(date: Date): string {
  const pad = (num: number) => num.toString().padStart(2, '0');
  
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  
  return `${yyyy}-${mm}-${dd}T${hh}:${min}:${ss}`;
}
