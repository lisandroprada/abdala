export enum Condition {
  NEW = 'Nuevo / Excelente',
  GOOD = 'Bueno',
  REGULAR = 'Regular / A reparar',
  BAD = 'Malo / A reemplazar',
  PENDING = 'Pendiente / En Obra',
  MISSING = 'Faltante',
}

export enum Category {
  DOCUMENTATION = 'Documentación y Títulos',
  STRUCTURE = 'Estructura y Cubiertas',
  EXTERIOR = 'Exterior y Fachada',
  INTERIOR = 'Terminaciones Interiores',
  OPENINGS = 'Aberturas (Puertas/Ventanas)',
  HVAC = 'Climatización y Calefacción',
  PLUMBING = 'Sanitarios y Agua',
  ELECTRICITY = 'Electricidad e Iluminación',
  FURNITURE = 'Mobiliario Fijo',
}

export interface ChecklistItem {
  id: string;
  category: Category;
  item: string;
  technicalDetail: string; // Brand, model, thermal calc, etc.
  statusCurrent: Condition;
  statusExpected: Condition;
  notes: string;
}

export interface Photo {
  id: string;
  url: string;
  title: string;
  room: string;
  comment: string;
  date: string;
}

export interface PdfDocument {
  id: string;
  url: string;
  name: string;
  description: string;
  date: string;
}

export interface ProjectInfo {
  title: string;
  subtitle: string;
  reference: string;
  location: string;
  coverImage?: string;
  kmzUrl?: string;
}

export interface PropertyMetrics {
  totalArea: number;
  coveredArea: number;
  fos: number; // Percentage
  fot: number; // Ratio
}
