import {
  Award,
  BarChart3,
  BatteryCharging,
  Bell,
  Blocks,
  FileText,
  Gift,
  GraduationCap,
  History,
  IdCard,
  LayoutDashboard,
  LineChart,
  Megaphone,
  Network,
  Package,
  Plane,
  Rocket,
  Settings,
  ShieldCheck,
  Store,
  Target,
  Users,
} from 'lucide-react';

const ICON_MAP = {
  LayoutDashboard,
  Users,
  Store,
  Award,
  Rocket,
  Plane,
  GraduationCap,
  Package,
  BarChart3,
  BatteryCharging,
  Megaphone,
  Bell,
  FileText,
  LineChart,
  Target,
  Network,
  Blocks,
  IdCard,
  Gift,
  ShieldCheck,
  History,
  Settings,
} as const;

export function NavIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? LayoutDashboard;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
