import {ChecklistItem, Category, Condition, Photo, PdfDocument, ProjectInfo} from './types';

export const INITIAL_PROJECT_INFO: ProjectInfo = {
  title: 'Vivienda Unifamiliar "Abdala"',
  subtitle: 'Informe de Avance de Obra',
  reference: 'Ref: 2025-ABD',
  location: 'Trelew, Chubut',
};

export const INITIAL_DOCUMENTS: PdfDocument[] = [];

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  {
    id: '1',
    category: Category.STRUCTURE,
    item: 'Impermeabilización de Techos',
    technicalDetail: 'Membrana asfáltica 4mm',
    statusCurrent: Condition.BAD,
    statusExpected: Condition.GOOD,
    notes: 'Filtraciones activas visibles en losa y cielorraso.',
  },
  {
    id: '2',
    category: Category.STRUCTURE,
    item: 'Estructura de Hormigón',
    technicalDetail: 'Losa H21',
    statusCurrent: Condition.REGULAR,
    statusExpected: Condition.GOOD,
    notes: 'Microfisuras con calcificación.',
  },
  {
    id: '3',
    category: Category.HVAC,
    item: 'Calefacción Central',
    technicalDetail: 'Radiadores Peisa Tropical 500',
    statusCurrent: Condition.PENDING,
    statusExpected: Condition.GOOD,
    notes: 'Falta instalación de elementos y prueba hidráulica.',
  },
  {
    id: '4',
    category: Category.HVAC,
    item: 'Caldera',
    technicalDetail: 'Marca y Modelo a definir',
    statusCurrent: Condition.MISSING,
    statusExpected: Condition.NEW,
    notes: 'Dimensionamiento pendiente según balance térmico.',
  },
  {
    id: '5',
    category: Category.OPENINGS,
    item: 'Aberturas Exteriores',
    technicalDetail: 'Aluminio A30 New c/ DVH',
    statusCurrent: Condition.GOOD,
    statusExpected: Condition.GOOD,
    notes: 'Vidrios colocados, faltan ajustes de cierre.',
  },
  {
    id: '6',
    category: Category.DOCUMENTATION,
    item: 'Planos Conforme a Obra',
    technicalDetail: 'Expediente Municipal 2010',
    statusCurrent: Condition.REGULAR,
    statusExpected: Condition.GOOD,
    notes: 'Requiere actualización por ampliación no declarada.',
  },
  {
    id: '7',
    category: Category.INTERIOR,
    item: 'Pintura Interior',
    technicalDetail: 'Látex Lavable',
    statusCurrent: Condition.PENDING,
    statusExpected: Condition.NEW,
    notes: 'Falta enduido y mano de terminación en estar.',
  },
];

export const INITIAL_PHOTOS: Photo[] = [];
