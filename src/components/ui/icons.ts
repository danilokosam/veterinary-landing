import {
  ArrowRight,
  ArrowUp,
  CircleCheck,
  Clock,
  HeartPulse,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  PawPrint,
  Phone,
  Search,
  ShieldCheck,
  Siren,
  Sparkles,
  Star,
  Stethoscope,
  X,
  type IconNode,
} from 'lucide';
import { siFacebook, siInstagram, siTiktok, siWhatsapp } from 'simple-icons';

/** Iconos de trazo (Lucide, ISC). Se incrustan como SVG estático en build: 0 JS. */
export const ICONS = {
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  check: CircleCheck,
  clock: Clock,
  heart: HeartPulse,
  mail: Mail,
  'map-pin': MapPin,
  menu: Menu,
  chat: MessageCircle,
  paw: PawPrint,
  phone: Phone,
  search: Search,
  shield: ShieldCheck,
  siren: Siren,
  sparkles: Sparkles,
  star: Star,
  stethoscope: Stethoscope,
  close: X,
} satisfies Record<string, IconNode>;

/** Iconos de marca rellenos (Simple Icons, CC0), viewBox 24×24. */
export const BRAND_ICONS = {
  whatsapp: siWhatsapp.path,
  instagram: siInstagram.path,
  facebook: siFacebook.path,
  tiktok: siTiktok.path,
} as const;

export type IconName = keyof typeof ICONS;
export type BrandIconName = keyof typeof BRAND_ICONS;

export const isBrandIcon = (name: string): name is BrandIconName => name in BRAND_ICONS;
