// Registri ikon untuk menu kustom (dipilih Koordinator di Admin Studio)
import {
  LayoutGrid, ListChecks, StickyNote, Megaphone, Star, Heart, Bell, Gift, Coffee, Utensils, Bed, Map, MapPin,
  Flag, Lightbulb, Target, Trophy, Rocket, Smile, Church, BookMarked, BookOpen, Mic2, Video, Camera, Image,
  Folder, ClipboardList, HeartHandshake, Leaf, Globe, Music, Users, Bus, Calendar, Phone, Sparkles, Flame,
  ShieldCheck, Compass, Award, Presentation
} from 'lucide-react';

export const ICONS = {
  LayoutGrid, ListChecks, StickyNote, Megaphone, Star, Heart, Bell, Gift, Coffee, Utensils, Bed, Map, MapPin,
  Flag, Lightbulb, Target, Trophy, Rocket, Smile, Church, BookMarked, BookOpen, Mic2, Video, Camera, Image,
  Folder, ClipboardList, HeartHandshake, Leaf, Globe, Music, Users, Bus, Calendar, Phone, Sparkles, Flame,
  ShieldCheck, Compass, Award, Presentation
};

export const iconByName = (name) => ICONS[name] || LayoutGrid;

// Gradien warna menu kustom (kelas lengkap agar terbaca Tailwind)
export const MENU_COLORS = {
  indigo: { name: 'Indigo', gradient: 'from-indigo-500 to-violet-600' },
  emerald: { name: 'Emerald', gradient: 'from-emerald-400 to-teal-600' },
  rose: { name: 'Rose', gradient: 'from-pink-500 to-rose-600' },
  amber: { name: 'Amber', gradient: 'from-amber-400 to-orange-600' },
  sky: { name: 'Sky', gradient: 'from-sky-400 to-blue-600' },
  fuchsia: { name: 'Fuchsia', gradient: 'from-fuchsia-500 to-purple-600' },
  lime: { name: 'Lime', gradient: 'from-lime-400 to-green-600' },
  slate: { name: 'Slate', gradient: 'from-slate-500 to-slate-700' }
};

export const gradientOf = (color) => (MENU_COLORS[color] || MENU_COLORS.indigo).gradient;

// Ikon peran (login & panel akses)
import { Store, MessageSquare, UserRound } from 'lucide-react';
export const ROLE_ICONS = { ShieldCheck, Music, Users, Store, Camera, MessageSquare, UserRound, Bus };
