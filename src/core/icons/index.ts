/**
 * Solar Icons Mapping & Helper Utility
 * Maps common icon concepts from Lucide React to @solar-icons/react (Line Duotone)
 */

import * as React from 'react';
import {
  // Navigation & UI
  Home,
  User,
  Settings,
  Shield,
  Bell,
  Logout,
  HamburgerMenu,
  Close,
  AltArrowDown,
  AltArrowRight,
  AltArrowLeft,
  AltArrowUp,
  Globe,
  Moon,
  Sun,
  Monitor,
  Layers,
  Key,
  Link,
  Card,
  Users,
  // Actions & Status
  Refresh,
  Danger,
  Check,
  Copy,
  Download,
  TrashBin,
  Camera,
  Search,
  Eye,
  EyeClosed,
  Pen,
  Plus,
  ArrowLeft,
  ArrowRight,
  InfoCircle,
  Help,
  CheckCircle,
  CloseCircle,
  Mail,
  Lock,
  Smartphone,
  QrCode,
  Folder,
  FileText,
  Bookmark,
  Star,
  Heart,
  Share,
  Filter,
  Sort,
  ExternalLink,
} from '@solar-icons/react';

// Icon mapping helper component with fallback support
export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  weight?: string;
  color?: string;
  className?: string;
}

/**
 * Universal Icon mapper mapping standard names or direct components
 */
export const SolarIconMap = {
  // Navigation & Layout
  home: Home,
  dashboard: Home,
  user: User,
  settings: Settings,
  cog: Settings,
  shield: Shield,
  bell: Bell,
  logout: Logout,
  menu: HamburgerMenu,
  close: Close,
  chevronDown: AltArrowDown,
  chevronRight: AltArrowRight,
  chevronLeft: AltArrowLeft,
  chevronUp: AltArrowUp,
  globe: Globe,
  moon: Moon,
  sun: Sun,
  monitor: Monitor,
  layers: Layers,
  key: Key,
  link: Link,
  card: Card,
  users: Users,

  // Actions & Status
  refresh: Refresh,
  alertTriangle: Danger,
  check: Check,
  copy: Copy,
  download: Download,
  trash: TrashBin,
  camera: Camera,
  search: Search,
  eye: Eye,
  eyeOff: EyeClosed,
  edit: Pen,
  plus: Plus,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  info: InfoCircle,
  help: Help,
  checkCircle: CheckCircle,
  closeCircle: CloseCircle,
  mail: Mail,
  lock: Lock,
  smartphone: Smartphone,
  qrcode: QrCode,
  folder: Folder,
  file: FileText,
  star: Star,
  heart: Heart,
  share: Share,
  filter: Filter,
  sort: Sort,
  externalLink: ExternalLink,
};

export type SolarIconName = keyof typeof SolarIconMap;