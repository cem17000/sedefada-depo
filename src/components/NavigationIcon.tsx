import {
  Landmark, BookOpen, Heart, Leaf, Video, Snowflake, Ship, Globe, Phone,
  CloudSun, Ruler, MoonStar,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { RouteId } from '../lib/routes';

const icons: Partial<Record<RouteId, LucideIcon>> = {
  sedefada_tarihi: Landmark,
  guncel_gelismeler: BookOpen,
  anilar: Heart,
  ekoloji: Leaf,
  videolar: Video,
  kis_baskadir: Snowflake,
  ulasim_tarife: Ship,
  web: Globe,
  iletisim_bilgileri: Phone,
  meteorolojik_tahmin: CloudSun,
  ulasim_deniz_mesafeleri: Ruler,
  ay_dongusu_tarim: MoonStar,
};

export function NavigationIcon({ id, className }: { id: RouteId | undefined; className?: string }) {
  const Icon = id ? icons[id] : undefined;
  return Icon ? <Icon className={className} aria-hidden="true" /> : null;
}
