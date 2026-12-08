/**
 * Solar Icons Mapping & Helper Utility
 * Maps common icon concepts to @solar-icons/react v2 (Line Duotone style)
 *
 * SOLAR ICONS V2 CONVENTION (MANDATORY):
 * - Import icons via path: @solar-icons/react/line-duotone/<kebab-case-icon-name>
 * - NEVER use barrel imports: from '@solar-icons/react'
 * - Each icon exports as: { CamelCaseName }Icon (style is in the import path, not the export name)
 *
 * @see https://docs.solaricons.com/ for icon naming reference
 * @see .agents/skills/solar-icons/SKILL.md for project conventions
 */

import * as React from 'react';

// Navigation & UI icons
import { HomeIcon } from '@solar-icons/react/line-duotone/home';
import { UserIcon } from '@solar-icons/react/line-duotone/user';
import { SettingsIcon } from '@solar-icons/react/line-duotone/settings';
import { ShieldIcon } from '@solar-icons/react/line-duotone/shield';
import { BellIcon } from '@solar-icons/react/line-duotone/bell';
import { LogoutIcon } from '@solar-icons/react/line-duotone/logout';
import { HamburgerMenuIcon } from '@solar-icons/react/line-duotone/hamburger-menu';
import { CloseIcon } from '@solar-icons/react/line-duotone/close';
import { AltArrowDownIcon } from '@solar-icons/react/line-duotone/alt-arrow-down';
import { AltArrowRightIcon } from '@solar-icons/react/line-duotone/alt-arrow-right';
import { AltArrowLeftIcon } from '@solar-icons/react/line-duotone/alt-arrow-left';
import { AltArrowUpIcon } from '@solar-icons/react/line-duotone/alt-arrow-up';
import { GlobeIcon } from '@solar-icons/react/line-duotone/globe';
import { MoonIcon } from '@solar-icons/react/line-duotone/moon';
import { SunIcon } from '@solar-icons/react/line-duotone/sun';
import { MonitorIcon } from '@solar-icons/react/line-duotone/monitor';
import { LayersIcon } from '@solar-icons/react/line-duotone/layers';
import { KeyIcon } from '@solar-icons/react/line-duotone/key';
import { LinkIcon } from '@solar-icons/react/line-duotone/link';
import { CardIcon } from '@solar-icons/react/line-duotone/card';
import { UserRoundedIcon } from '@solar-icons/react/line-duotone/user-rounded';

// Actions & Status icons
import { RefreshIcon } from '@solar-icons/react/line-duotone/refresh';
import { DangerIcon } from '@solar-icons/react/line-duotone/danger';
import { CheckIcon } from '@solar-icons/react/line-duotone/check';
import { CopyIcon } from '@solar-icons/react/line-duotone/copy';
import { DownloadIcon } from '@solar-icons/react/line-duotone/download';
import { TrashBinMinimalisticIcon } from '@solar-icons/react/line-duotone/trash-bin-minimalistic';
import { CameraIcon } from '@solar-icons/react/line-duotone/camera';
import { MagnifierIcon as SearchIcon } from '@solar-icons/react/line-duotone/magnifier';
import { EyeIcon } from '@solar-icons/react/line-duotone/eye';
import { EyeClosedIcon } from '@solar-icons/react/line-duotone/eye-closed';
import { PenIcon } from '@solar-icons/react/line-duotone/pen';
import { AddIcon } from '@solar-icons/react/line-duotone/add';
import { ArrowLeftIcon } from '@solar-icons/react/line-duotone/arrow-left';
import { ArrowRightIcon } from '@solar-icons/react/line-duotone/arrow-right';
import { InfoCircleIcon } from '@solar-icons/react/line-duotone/info-circle';
import { HelpIcon } from '@solar-icons/react/line-duotone/help';
import { CheckCircleIcon } from '@solar-icons/react/line-duotone/check-circle';
import { CloseCircleIcon } from '@solar-icons/react/line-duotone/close-circle';
import { LetterIcon as MailIcon } from '@solar-icons/react/line-duotone/letter';
import { LockIcon } from '@solar-icons/react/line-duotone/lock';
import { SmartphoneIcon } from '@solar-icons/react/line-duotone/smartphone';
import { QrCodeIcon } from '@solar-icons/react/line-duotone/qr-code';
import { FolderIcon } from '@solar-icons/react/line-duotone/folder';
import { FileTextIcon } from '@solar-icons/react/line-duotone/file-text';
import { BookmarkIcon } from '@solar-icons/react/line-duotone/bookmark';
import { StarIcon } from '@solar-icons/react/line-duotone/star';
import { HeartIcon } from '@solar-icons/react/line-duotone/heart';
import { ShareIcon } from '@solar-icons/react/line-duotone/share';
import { FilterIcon } from '@solar-icons/react/line-duotone/filter';
import { SortIcon } from '@solar-icons/react/line-duotone/sort';
import { LinkCircleIcon } from '@solar-icons/react/line-duotone/link-circle';
import { MenuDotsIcon as MoreHorizontalIcon } from '@solar-icons/react/line-duotone/menu-dots';
import { MinusIcon as MinusVerticalIcon } from '@solar-icons/react/line-duotone/minus';
import { CalendarIcon } from '@solar-icons/react/line-duotone/calendar';
import { MapPointIcon as MapPinIcon } from '@solar-icons/react/line-duotone/map-point';
import { DisketteIcon as SaveIcon } from '@solar-icons/react/line-duotone/diskette';
import { UserCheckIcon } from '@solar-icons/react/line-duotone/user-check';
import { CircleIcon } from '@solar-icons/react/line-duotone/circle';
import { PaletteIcon } from '@solar-icons/react/line-duotone/palette';
import { ClockCircleIcon as ClockIcon } from '@solar-icons/react/line-duotone/clock-circle';
import { CloseIcon as XIcon } from '@solar-icons/react/line-duotone/close';

// Third-party brand marks (Solar Icons ships no brand logos).
import { GithubIcon, ChromeIcon } from './brand';

// Additional icons for sidebar and other components
import { HamburgerMenuIcon as MenuIcon } from '@solar-icons/react/line-duotone/hamburger-menu';
import { EyeClosedIcon as EyeOffIcon } from '@solar-icons/react/line-duotone/eye-closed';

// Public surface: re-export every Solar icon this module imports so that
// consumers can use `@/core/icons` as the single icon entry point.
export {
  HomeIcon,
  UserIcon,
  SettingsIcon,
  ShieldIcon,
  BellIcon,
  LogoutIcon,
  HamburgerMenuIcon,
  CloseIcon,
  AltArrowDownIcon,
  AltArrowRightIcon,
  AltArrowLeftIcon,
  AltArrowUpIcon,
  GlobeIcon,
  MoonIcon,
  SunIcon,
  MonitorIcon,
  LayersIcon,
  KeyIcon,
  LinkIcon,
  CardIcon,
  UserRoundedIcon,
  RefreshIcon,
  DangerIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  TrashBinMinimalisticIcon,
  CameraIcon,
  SearchIcon,
  EyeIcon,
  EyeClosedIcon,
  PenIcon,
  AddIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  InfoCircleIcon,
  HelpIcon,
  CheckCircleIcon,
  CloseCircleIcon,
  MailIcon,
  LockIcon,
  SmartphoneIcon,
  QrCodeIcon,
  FolderIcon,
  FileTextIcon,
  BookmarkIcon,
  StarIcon,
  HeartIcon,
  ShareIcon,
  FilterIcon,
  SortIcon,
  LinkCircleIcon,
  MoreHorizontalIcon,
  MinusVerticalIcon,
  CalendarIcon,
  MapPinIcon,
  SaveIcon,
  UserCheckIcon,
  CircleIcon,
  PaletteIcon,
  ClockIcon,
  XIcon,
  GithubIcon,
  ChromeIcon,
  MenuIcon,
  EyeOffIcon,
};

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
  home: HomeIcon,
  dashboard: HomeIcon,
  user: UserIcon,
  settings: SettingsIcon,
  cog: SettingsIcon,
  shield: ShieldIcon,
  bell: BellIcon,
  logout: LogoutIcon,
  menu: HamburgerMenuIcon,
  close: CloseIcon,
  chevronDown: AltArrowDownIcon,
  chevronRight: AltArrowRightIcon,
  chevronLeft: AltArrowLeftIcon,
  chevronUp: AltArrowUpIcon,
  globe: GlobeIcon,
  moon: MoonIcon,
  sun: SunIcon,
  monitor: MonitorIcon,
  layers: LayersIcon,
  key: KeyIcon,
  link: LinkIcon,
  card: CardIcon,
  users: UserRoundedIcon,
  // Additional UI icons
  panelLeft: HamburgerMenuIcon, // PanelLeftIcon replacement
  chevron: AltArrowRightIcon, // ChevronRightIcon replacement
  dot: AltArrowRightIcon, // Circle (dot) icon
  dots: MoreHorizontalIcon, // MoreHorizontalIcon replacement
  minus: MinusVerticalIcon, // MinusIcon replacement
  plus: AddIcon,

  // Actions & Status
  refresh: RefreshIcon,
  alertTriangle: DangerIcon,
  check: CheckIcon,
  copy: CopyIcon,
  download: DownloadIcon,
  trash: TrashBinMinimalisticIcon,
  camera: CameraIcon,
  search: SearchIcon,
  eye: EyeIcon,
  eyeOff: EyeClosedIcon,
  edit: PenIcon,
  arrowLeft: ArrowLeftIcon,
  arrowRight: ArrowRightIcon,
  info: InfoCircleIcon,
  help: HelpIcon,
  checkCircle: CheckCircleIcon,
  closeCircle: CloseCircleIcon,
  mail: MailIcon,
  lock: LockIcon,
  smartphone: SmartphoneIcon,
  qrcode: QrCodeIcon,
  folder: FolderIcon,
  file: FileTextIcon,
  star: StarIcon,
  heart: HeartIcon,
  share: ShareIcon,
  filter: FilterIcon,
  sort: SortIcon,
  externalLink: LinkCircleIcon,

  // Additional icons
  calendar: CalendarIcon,
  mapPin: MapPinIcon,
  save: SaveIcon,
  userCheck: UserCheckIcon,
  circle: CircleIcon,
  palette: PaletteIcon,
  clock: ClockIcon,

  // Social and brand icons
  github: GithubIcon,
  chrome: ChromeIcon,

  // Close/X icon
  x: XIcon,
  closeAlternative: XIcon, // Alternative for X icon (used in dialogs, sheets)
};

export type SolarIconName = keyof typeof SolarIconMap;