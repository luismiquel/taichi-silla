import {
  Flame,
  Footprints,
  Hand,
  LucideIcon,
  MoveVertical,
  PersonStanding,
  RefreshCw,
  UserRound,
  Wind,
} from 'lucide-react';
import { Category } from '../data/types';

export interface CategoryMeta {
  id: Category;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  accent?: 'sage' | 'terracotta';
}

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    id: 'respiracion',
    label: 'Respiración y Energía Interna',
    shortLabel: 'Respiración',
    description: 'Respiración abdominal, calma mental y circulación suave de energía.',
    icon: Wind,
  },
  {
    id: 'cuelloHombros',
    label: 'Cuello y Hombros',
    shortLabel: 'Cuello y Hombros',
    description: 'Alivio de tensión cervical, apertura torácica y soltura en hombros.',
    icon: UserRound,
  },
  {
    id: 'brazosManos',
    label: 'Brazos, Muñecas y Manos',
    shortLabel: 'Brazos y Manos',
    description: 'Movilidad fina de dedos, muñecas, antebrazos y fuerza suave.',
    icon: Hand,
  },
  {
    id: 'espaldaPostura',
    label: 'Espalda y Postura',
    shortLabel: 'Espalda y Postura',
    description: 'Alineación vertebral, elongación lateral y estabilidad sentado.',
    icon: MoveVertical,
  },
  {
    id: 'coreCintura',
    label: 'Core, Abdomen y Cintura',
    shortLabel: 'Core y Cintura',
    description: 'Giros suaves de tronco, lubricación lumbar y fortalecimiento central.',
    icon: RefreshCw,
  },
  {
    id: 'caderaPiernas',
    label: 'Cadera y Piernas',
    shortLabel: 'Cadera y Piernas',
    description: 'Apertura de cadera, fuerza en muslos y estabilidad de rodillas.',
    icon: PersonStanding,
  },
  {
    id: 'piesCirculacion',
    label: 'Pies, Tobillos y Circulación',
    shortLabel: 'Pies y Circulación',
    description: 'Bomba circulatoria, movilidad de tobillos y enraizamiento plantar.',
    icon: Footprints,
  },
  {
    id: 'cardioMetabolismo',
    label: 'Cardio Suave y Metabolismo',
    shortLabel: 'Cardio y Metabolismo',
    description: 'Flujo continuo de bajo impacto para elevar pulsaciones y energía.',
    icon: Flame,
    accent: 'terracotta',
  },
];

export const CATEGORY_META_MAP: Record<Category, CategoryMeta> = CATEGORY_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<Category, CategoryMeta>
);

export const VALID_CATEGORY_IDS = new Set<string>(CATEGORY_LIST.map((c) => c.id));
