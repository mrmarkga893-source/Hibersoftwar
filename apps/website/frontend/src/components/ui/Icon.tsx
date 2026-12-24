import type { ComponentType } from 'react';
import {
  ArrowUp,
  BellRing,
  Bot,
  BrainCircuit,
  Briefcase,
  Building2,
  CalendarDays,
  ChartColumn,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CodeXml,
  Copy,
  CreditCard,
  Database,
  Eye,
  FileText,
  Globe,
  GraduationCap,
  HandHeart,
  Hotel,
  Image,
  Landmark,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPinned,
  Menu,
  MessageCircle,
  Package,
  Paperclip,
  Pill,
  Phone,
  QrCode,
  School,
  Send,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Target,
  Trash2,
  Truck,
  Upload,
  UserPlus,
  Users,
  UtensilsCrossed,
  Workflow,
  Wrench,
  X,
  type LucideProps,
} from 'lucide-react';

function Youtube(props: LucideProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
      className={`lucide ${props.className ?? ''}`}
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

function Facebook(props: LucideProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
      className={`lucide ${props.className ?? ''}`}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const ICONS: Record<string, ComponentType<LucideProps>> = {
  ArrowUp,
  BellRing,
  Bot,
  BrainCircuit,
  Briefcase,
  Building2,
  CalendarDays,
  ChartColumn,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CodeXml,
  Copy,
  CreditCard,
  Database,
  Eye,
  Facebook,
  FileText,
  Globe,
  GraduationCap,
  HandHeart,
  Hotel,
  Image,
  Landmark,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPinned,
  Menu,
  MessageCircle,
  Package,
  Paperclip,
  Pill,
  Phone,
  QrCode,
  School,
  Send,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Target,
  Trash2,
  Truck,
  Upload,
  UserPlus,
  Users,
  UtensilsCrossed,
  Workflow,
  Wrench,
  X,
  Youtube,
};

export function Icon({
  name,
  ...props
}: { name: string } & LucideProps) {
  const Component = ICONS[name] ?? Sparkles;
  return <Component {...props} />;
}
