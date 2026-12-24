import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Brain, Dumbbell, Apple, TrendingUp, User, LogOut, ChevronRight, Zap, Crown, Play, CheckCircle, Lock, Calendar, Target, Flame } from 'lucide-react';
import WorkoutSelector from './WorkoutSelector';
import AiWorkoutPlan from './AiWorkoutPlan';
import { getServerLang } from '@/lib/i18n-server';

const COPY = {
  fr: {
    nav: {"/dashboard": "Vue d’ensemble", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Entraînements", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progression", "/account": "Mon compte"},
    logoAlt: "RegenX — Retour à l’accueil",
    logout: "Déconnexion",
    eyebrow: "★ Programme Personnalisé",
    title: "Entraînements",
    program: "Programme",
    outdoor: "extérieur & calisthenics",
    home: "à la maison",
    homeLong: "Maison & peu de matériel",
    gym: "musculation en salle",
    week: "Semaine",
    ofProgram: "% du programme",
    perWeek: "4 séances / semaine",
    outdoorLong: "Extérieur & Corps libre",
    gymLong: "Salle de musculation",
    ofPhase: "/3 de la phase",
    exercises: "exercices",
    exercise: "Exercice",
    setsReps: "Séries×Reps",
    rest: "Repos",
    note: "Note coach",
    unlockA: "Les semaines",
    unlockB: "–12 se débloquent automatiquement au fil de votre progression.",
  },
  en: {
    nav: {"/dashboard": "Overview", "/dashboard/coach": "AI Coach", "/dashboard/workouts": "Workouts", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progress", "/account": "My account"},
    logoAlt: "RegenX — Back to home",
    logout: "Log out",
    eyebrow: "★ Personalized Program",
    title: "Workouts",
    program: "Program",
    outdoor: "outdoor & calisthenics",
    home: "at home",
    homeLong: "Home & little equipment",
    gym: "gym strength training",
    week: "Week",
    ofProgram: "% of the program",
    perWeek: "4 sessions / week",
    outdoorLong: "Outdoor & Bodyweight",
    gymLong: "Weight room",
    ofPhase: "/3 of the phase",
    exercises: "exercises",
    exercise: "Exercise",
    setsReps: "Sets×Reps",
    rest: "Rest",
    note: "Coach note",
    unlockA: "Weeks",
    unlockB: "–12 unlock automatically as you progress.",
  },
  it: {
    nav: {"/dashboard": "Panoramica", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Allenamenti", "/dashboard/nutrition": "Nutrizione", "/dashboard/progress": "Progressi", "/account": "Il mio account"},
    logoAlt: "RegenX — Torna alla home",
    logout: "Esci",
    eyebrow: "★ Programma personalizzato",
    title: "Allenamenti",
    program: "Programma",
    outdoor: "all’aperto e calisthenics",
    home: "a casa",
    homeLong: "Casa e poca attrezzatura",
    gym: "pesi in palestra",
    week: "Settimana",
    ofProgram: "% del programma",
    perWeek: "4 sedute / settimana",
    outdoorLong: "All’aperto e corpo libero",
    gymLong: "Sala pesi",
    ofPhase: "/3 della fase",
    exercises: "esercizi",
    exercise: "Esercizio",
    setsReps: "Serie×Rip.",
    rest: "Recupero",
    note: "Nota del coach",
    unlockA: "Le settimane",
    unlockB: "–12 si sbloccano automaticamente man mano che progredisci.",
  },
};

const GOLD = '#C8922A';
const GOLD_LIGHT = '#E8B84B';

const navItems = [
  { href: '/dashboard', label: 'Vue d\'ensemble', icon: Zap },
  { href: '/dashboard/coach', label: 'Coach IA', icon: Brain },
  { href: '/dashboard/workouts', label: 'Entraînements', icon: Dumbbell },
  { href: '/dashboard/nutrition', label: 'Nutrition', icon: Apple },
  { href: '/dashboard/progress', label: 'Progression', icon: TrendingUp },
  { href: '/account', label: 'Mon compte', icon: User },
];

type Exercice = { nom: string; series: string; repos: string; note?: string };
type Seance = { jour: string; nom: string; exercices: Exercice[] };
type PhaseProg = { titre: string; type: 'salle' | 'exterieur'; seances: Seance[] };

const programme: Record<number, PhaseProg> = {
  1: {
    titre: 'Fondations',
    type: 'salle',
    seances: [
      { jour: 'Lundi', nom: 'Push — Poitrine & Épaules', exercices: [
        { nom: 'Développé couché barre', series: '4×8', repos: '90s', note: 'Charge modérée, focus technique' },
        { nom: 'Développé incliné haltères', series: '3×10', repos: '75s' },
        { nom: 'Élévations latérales', series: '3×15', repos: '60s' },
        { nom: 'Pompes larges', series: '3×12', repos: '60s' },
        { nom: 'Face pulls câble', series: '3×15', repos: '60s', note: 'Haute poulie' },
      ]},
      { jour: 'Mardi', nom: 'Pull — Dos & Biceps', exercices: [
        { nom: 'Tractions pronation', series: '4×6', repos: '90s', note: 'Assistées si besoin' },
        { nom: 'Rowing barre', series: '4×8', repos: '90s' },
        { nom: 'Tirage poitrine câble', series: '3×12', repos: '60s' },
        { nom: 'Curl barre', series: '3×10', repos: '60s' },
        { nom: 'Curl marteau', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Jeudi', nom: 'Jambes — Quadriceps & Fessiers', exercices: [
        { nom: 'Squat barre', series: '5×5', repos: '120s', note: '70% du max' },
        { nom: 'Presse à cuisses', series: '4×10', repos: '90s' },
        { nom: 'Fentes marchées', series: '3×12', repos: '75s' },
        { nom: 'Extension quadriceps', series: '3×15', repos: '60s' },
        { nom: 'Mollets debout', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Vendredi', nom: 'Full Body — Force & Gainage', exercices: [
        { nom: 'Soulevé de terre', series: '4×5', repos: '120s', note: 'Priorité à la forme' },
        { nom: 'Développé militaire', series: '3×8', repos: '90s' },
        { nom: 'Rowing unilatéral haltère', series: '3×10', repos: '75s' },
        { nom: 'Gainage planche', series: '3×45s', repos: '45s' },
        { nom: 'Russian twist', series: '3×20', repos: '45s' },
      ]},
    ],
  },
  2: {
    titre: 'Progression',
    type: 'salle',
    seances: [
      { jour: 'Lundi', nom: 'Push — Volume +10%', exercices: [
        { nom: 'Développé couché barre', series: '4×10', repos: '90s', note: '+2.5kg vs S1' },
        { nom: 'Développé incliné haltères', series: '4×10', repos: '75s' },
        { nom: 'Élévations latérales', series: '4×15', repos: '60s' },
        { nom: 'Dips lestés', series: '3×8', repos: '90s' },
        { nom: 'Écartés câble', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Mardi', nom: 'Pull — Volume +10%', exercices: [
        { nom: 'Tractions pronation', series: '4×8', repos: '90s' },
        { nom: 'Rowing barre', series: '4×10', repos: '90s', note: '+2.5kg vs S1' },
        { nom: 'Tirage poitrine câble', series: '4×12', repos: '60s' },
        { nom: 'Curl barre', series: '4×10', repos: '60s' },
        { nom: 'Curl concentré', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Jeudi', nom: 'Jambes — Volume +10%', exercices: [
        { nom: 'Squat barre', series: '5×6', repos: '120s', note: '+5kg vs S1' },
        { nom: 'Presse à cuisses', series: '4×12', repos: '90s' },
        { nom: 'Fentes bulgares', series: '3×10', repos: '75s' },
        { nom: 'Leg curl couché', series: '3×15', repos: '60s' },
        { nom: 'Mollets assis', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Vendredi', nom: 'Full Body — Intensité', exercices: [
        { nom: 'Soulevé de terre', series: '4×6', repos: '120s', note: '+5kg vs S1' },
        { nom: 'Développé militaire', series: '3×10', repos: '90s' },
        { nom: 'Pull-over câble', series: '3×12', repos: '75s' },
        { nom: 'Gainage latéral', series: '3×40s', repos: '45s' },
        { nom: 'Ab wheel', series: '3×12', repos: '60s' },
      ]},
    ],
  },
  3: {
    titre: 'Intensification',
    type: 'salle',
    seances: [
      { jour: 'Lundi', nom: 'Push — Lourd', exercices: [
        { nom: 'Développé couché barre', series: '5×5', repos: '120s', note: '80% du max' },
        { nom: 'Développé incliné barre', series: '4×8', repos: '90s' },
        { nom: 'Dips lestés', series: '4×8', repos: '90s' },
        { nom: 'Élévations lat + frontales', series: '3×12', repos: '60s' },
        { nom: 'Triceps corde', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Mardi', nom: 'Pull — Lourd', exercices: [
        { nom: 'Tractions supination lestées', series: '4×6', repos: '90s' },
        { nom: 'Rowing barre penché', series: '5×5', repos: '120s', note: '80% du max' },
        { nom: 'Rowing câble', series: '3×12', repos: '75s' },
        { nom: 'Curl barre EZ', series: '4×8', repos: '75s' },
        { nom: 'Curl incliné haltères', series: '3×10', repos: '60s' },
      ]},
      { jour: 'Jeudi', nom: 'Jambes — Lourd', exercices: [
        { nom: 'Squat barre', series: '5×5', repos: '150s', note: '85% du max' },
        { nom: 'Soulevé de terre jambes tendues', series: '4×8', repos: '90s' },
        { nom: 'Hack squat', series: '3×10', repos: '90s' },
        { nom: 'Leg press pieds hauts', series: '3×12', repos: '75s' },
        { nom: 'Mollets à la machine', series: '5×20', repos: '45s' },
      ]},
      { jour: 'Vendredi', nom: 'Full Body — Puissance', exercices: [
        { nom: 'Soulevé de terre compétition', series: '3×3', repos: '180s', note: '90% du max' },
        { nom: 'Développé militaire', series: '4×6', repos: '120s' },
        { nom: 'Tractions', series: '3×max', repos: '90s' },
        { nom: 'Planche chargée', series: '3×60s', repos: '60s' },
        { nom: 'Gainage dynamique', series: '3×20', repos: '45s' },
      ]},
    ],
  },
};

const programmeExt: Record<number, PhaseProg> = {
  1: {
    titre: 'Fondations Corps Libre',
    type: 'exterieur',
    seances: [
      { jour: 'Lundi', nom: 'Haut du corps — Push', exercices: [
        { nom: 'Pompes classiques', series: '4×12', repos: '60s', note: 'Serrer les omoplates' },
        { nom: 'Pompes diamant', series: '3×10', repos: '75s' },
        { nom: 'Pompes déclinées (pieds surélevés)', series: '3×10', repos: '75s' },
        { nom: 'Dips sur banc', series: '3×12', repos: '60s' },
        { nom: 'Pike push-ups', series: '3×10', repos: '60s' },
      ]},
      { jour: 'Mardi', nom: 'Haut du corps — Pull', exercices: [
        { nom: 'Tractions (barre parc ou porte)', series: '4×6', repos: '90s', note: 'Assistées si besoin' },
        { nom: 'Rowing avec serviette', series: '4×10', repos: '75s' },
        { nom: 'Superman dorsal', series: '3×15', repos: '60s' },
        { nom: 'Curl avec sac lesté', series: '3×12', repos: '60s' },
        { nom: 'Rétraction scapulaire', series: '3×20', repos: '45s' },
      ]},
      { jour: 'Jeudi', nom: 'Bas du corps', exercices: [
        { nom: 'Squat poids de corps', series: '5×20', repos: '60s' },
        { nom: 'Fentes marchées', series: '3×12', repos: '60s' },
        { nom: 'Pont fessier', series: '4×20', repos: '45s' },
        { nom: 'Step-ups sur banc', series: '3×12', repos: '60s' },
        { nom: 'Mollets unipodaux', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Samedi', nom: 'HIIT & Core', exercices: [
        { nom: 'Burpees', series: '5×10', repos: '60s' },
        { nom: 'Mountain climbers', series: '3×30s', repos: '45s' },
        { nom: 'Jump squats', series: '3×15', repos: '60s' },
        { nom: 'Planche', series: '4×45s', repos: '45s' },
        { nom: 'Crunchs vélo', series: '3×20', repos: '45s' },
      ]},
    ],
  },
  2: {
    titre: 'Progression Corps Libre',
    type: 'exterieur',
    seances: [
      { jour: 'Lundi', nom: 'Push Avancé', exercices: [
        { nom: 'Pompes archer', series: '4×8', repos: '75s', note: 'Vers objectif pompe unibras' },
        { nom: 'Pompes avec pause basse', series: '3×8', repos: '75s' },
        { nom: 'Dips sur barre basse', series: '4×10', repos: '75s' },
        { nom: 'Pompes pliométriques', series: '3×8', repos: '90s' },
        { nom: 'Pompes déclinées 45°', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Mardi', nom: 'Pull Avancé', exercices: [
        { nom: 'Tractions pronation', series: '4×8', repos: '90s' },
        { nom: 'Tractions australiennes', series: '4×12', repos: '75s' },
        { nom: 'L-sit row (basse barre)', series: '3×10', repos: '75s' },
        { nom: 'Curl isométrique (serviette)', series: '3×45s', repos: '60s' },
        { nom: 'Face pull élastique', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Jeudi', nom: 'Jambes Puissance', exercices: [
        { nom: 'Pistol squat assisté', series: '4×8', repos: '75s', note: 'Main sur barre pour équilibre' },
        { nom: 'Jump squats', series: '4×12', repos: '75s' },
        { nom: 'Nordic curl (si partenaire)', series: '3×5', repos: '90s' },
        { nom: 'Fentes sautées', series: '3×10', repos: '75s' },
        { nom: 'Mollets sautés', series: '3×20', repos: '45s' },
      ]},
      { jour: 'Samedi', nom: 'Circuit Endurance', exercices: [
        { nom: 'Sprint 30m', series: '6×30m', repos: '60s' },
        { nom: 'Burpee pull-up', series: '4×8', repos: '90s' },
        { nom: 'Mountain climbers rapides', series: '4×30s', repos: '45s' },
        { nom: 'Planche à roulette', series: '3×10', repos: '60s' },
        { nom: 'Dragon flag (progression)', series: '3×6', repos: '75s' },
      ]},
    ],
  },
  3: {
    titre: 'Maîtrise Calisthenics',
    type: 'exterieur',
    seances: [
      { jour: 'Lundi', nom: 'Push Elite', exercices: [
        { nom: 'Pompes unibras assistées', series: '4×5', repos: '90s' },
        { nom: 'Pseudo-planche push-ups', series: '3×8', repos: '90s' },
        { nom: 'Dips basse barre lestés', series: '4×8', repos: '90s' },
        { nom: 'Handstand wall hold', series: '3×30s', repos: '60s' },
        { nom: 'Pompes plio avec clap', series: '3×8', repos: '90s' },
      ]},
      { jour: 'Mardi', nom: 'Pull Elite', exercices: [
        { nom: 'Tractions lestées', series: '5×5', repos: '90s' },
        { nom: 'Muscle-up négatifs', series: '4×4', repos: '120s' },
        { nom: 'Front lever progressif', series: '4×20s', repos: '90s' },
        { nom: 'Tractions supination lentes', series: '3×6', repos: '75s' },
        { nom: 'L-sit tenu', series: '3×20s', repos: '60s' },
      ]},
      { jour: 'Jeudi', nom: 'Jambes Elite', exercices: [
        { nom: 'Pistol squat complet', series: '4×6', repos: '75s' },
        { nom: 'Box jump haut', series: '4×6', repos: '90s' },
        { nom: 'Nordic curl complet', series: '3×6', repos: '120s' },
        { nom: 'Fentes sautées lestées', series: '3×12', repos: '75s' },
        { nom: 'Mollets unipodaux lestés', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Samedi', nom: 'Skill & Cardio', exercices: [
        { nom: 'Handstand (équilibre libre)', series: '5×tentatives', repos: '60s' },
        { nom: 'Muscle-up pratique', series: '5×3', repos: '120s' },
        { nom: 'Sprint côte 60m', series: '6×60m', repos: '90s' },
        { nom: 'Human flag progressif', series: '3×15s', repos: '90s' },
        { nom: 'Planche avancée', series: '3×60s', repos: '60s' },
      ]},
    ],
  },
};

const programmeEn: Record<number, PhaseProg> = {
  1: {
    titre: 'Foundations',
    type: 'salle',
    seances: [
      { jour: 'Monday', nom: 'Push — Chest & Shoulders', exercices: [
        { nom: 'Barbell bench press', series: '4×8', repos: '90s', note: 'Moderate load, focus on technique' },
        { nom: 'Incline dumbbell press', series: '3×10', repos: '75s' },
        { nom: 'Lateral raises', series: '3×15', repos: '60s' },
        { nom: 'Wide push-ups', series: '3×12', repos: '60s' },
        { nom: 'Cable face pulls', series: '3×15', repos: '60s', note: 'High pulley' },
      ]},
      { jour: 'Tuesday', nom: 'Pull — Back & Biceps', exercices: [
        { nom: 'Overhand pull-ups', series: '4×6', repos: '90s', note: 'Assisted if needed' },
        { nom: 'Barbell row', series: '4×8', repos: '90s' },
        { nom: 'Cable lat pulldown', series: '3×12', repos: '60s' },
        { nom: 'Barbell curl', series: '3×10', repos: '60s' },
        { nom: 'Hammer curl', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Thursday', nom: 'Legs — Quads & Glutes', exercices: [
        { nom: 'Barbell squat', series: '5×5', repos: '120s', note: '70% of max' },
        { nom: 'Leg press', series: '4×10', repos: '90s' },
        { nom: 'Walking lunges', series: '3×12', repos: '75s' },
        { nom: 'Leg extension', series: '3×15', repos: '60s' },
        { nom: 'Standing calf raises', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Friday', nom: 'Full Body — Strength & Core', exercices: [
        { nom: 'Deadlift', series: '4×5', repos: '120s', note: 'Form comes first' },
        { nom: 'Overhead press', series: '3×8', repos: '90s' },
        { nom: 'Single-arm dumbbell row', series: '3×10', repos: '75s' },
        { nom: 'Plank', series: '3×45s', repos: '45s' },
        { nom: 'Russian twist', series: '3×20', repos: '45s' },
      ]},
    ],
  },
  2: {
    titre: 'Progression',
    type: 'salle',
    seances: [
      { jour: 'Monday', nom: 'Push — Volume +10%', exercices: [
        { nom: 'Barbell bench press', series: '4×10', repos: '90s', note: '+2.5kg vs W1' },
        { nom: 'Incline dumbbell press', series: '4×10', repos: '75s' },
        { nom: 'Lateral raises', series: '4×15', repos: '60s' },
        { nom: 'Weighted dips', series: '3×8', repos: '90s' },
        { nom: 'Cable flyes', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Tuesday', nom: 'Pull — Volume +10%', exercices: [
        { nom: 'Overhand pull-ups', series: '4×8', repos: '90s' },
        { nom: 'Barbell row', series: '4×10', repos: '90s', note: '+2.5kg vs W1' },
        { nom: 'Cable lat pulldown', series: '4×12', repos: '60s' },
        { nom: 'Barbell curl', series: '4×10', repos: '60s' },
        { nom: 'Concentration curl', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Thursday', nom: 'Legs — Volume +10%', exercices: [
        { nom: 'Barbell squat', series: '5×6', repos: '120s', note: '+5kg vs W1' },
        { nom: 'Leg press', series: '4×12', repos: '90s' },
        { nom: 'Bulgarian split squats', series: '3×10', repos: '75s' },
        { nom: 'Lying leg curl', series: '3×15', repos: '60s' },
        { nom: 'Seated calf raises', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Friday', nom: 'Full Body — Intensity', exercices: [
        { nom: 'Deadlift', series: '4×6', repos: '120s', note: '+5kg vs W1' },
        { nom: 'Overhead press', series: '3×10', repos: '90s' },
        { nom: 'Cable pullover', series: '3×12', repos: '75s' },
        { nom: 'Side plank', series: '3×40s', repos: '45s' },
        { nom: 'Ab wheel', series: '3×12', repos: '60s' },
      ]},
    ],
  },
  3: {
    titre: 'Intensification',
    type: 'salle',
    seances: [
      { jour: 'Monday', nom: 'Push — Heavy', exercices: [
        { nom: 'Barbell bench press', series: '5×5', repos: '120s', note: '80% of max' },
        { nom: 'Incline barbell press', series: '4×8', repos: '90s' },
        { nom: 'Weighted dips', series: '4×8', repos: '90s' },
        { nom: 'Lateral + front raises', series: '3×12', repos: '60s' },
        { nom: 'Rope triceps pushdown', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Tuesday', nom: 'Pull — Heavy', exercices: [
        { nom: 'Weighted chin-ups', series: '4×6', repos: '90s' },
        { nom: 'Bent-over barbell row', series: '5×5', repos: '120s', note: '80% of max' },
        { nom: 'Cable row', series: '3×12', repos: '75s' },
        { nom: 'EZ-bar curl', series: '4×8', repos: '75s' },
        { nom: 'Incline dumbbell curl', series: '3×10', repos: '60s' },
      ]},
      { jour: 'Thursday', nom: 'Legs — Heavy', exercices: [
        { nom: 'Barbell squat', series: '5×5', repos: '150s', note: '85% of max' },
        { nom: 'Stiff-leg deadlift', series: '4×8', repos: '90s' },
        { nom: 'Hack squat', series: '3×10', repos: '90s' },
        { nom: 'Leg press, feet high', series: '3×12', repos: '75s' },
        { nom: 'Machine calf raises', series: '5×20', repos: '45s' },
      ]},
      { jour: 'Friday', nom: 'Full Body — Power', exercices: [
        { nom: 'Competition deadlift', series: '3×3', repos: '180s', note: '90% of max' },
        { nom: 'Overhead press', series: '4×6', repos: '120s' },
        { nom: 'Pull-ups', series: '3×max', repos: '90s' },
        { nom: 'Weighted plank', series: '3×60s', repos: '60s' },
        { nom: 'Dynamic core work', series: '3×20', repos: '45s' },
      ]},
    ],
  },
};

const programmeIt: Record<number, PhaseProg> = {
  1: {
    titre: 'Fondamenta',
    type: 'salle',
    seances: [
      { jour: 'Lunedì', nom: 'Push — Petto e spalle', exercices: [
        { nom: 'Panca piana con bilanciere', series: '4×8', repos: '90s', note: 'Carico moderato, priorità alla tecnica' },
        { nom: 'Panca inclinata con manubri', series: '3×10', repos: '75s' },
        { nom: 'Alzate laterali', series: '3×15', repos: '60s' },
        { nom: 'Piegamenti a presa larga', series: '3×12', repos: '60s' },
        { nom: 'Face pull ai cavi', series: '3×15', repos: '60s', note: 'Cavo alto' },
      ]},
      { jour: 'Martedì', nom: 'Pull — Schiena e bicipiti', exercices: [
        { nom: 'Trazioni a presa prona', series: '4×6', repos: '90s', note: 'Assistite se necessario' },
        { nom: 'Rematore con bilanciere', series: '4×8', repos: '90s' },
        { nom: 'Lat machine', series: '3×12', repos: '60s' },
        { nom: 'Curl con bilanciere', series: '3×10', repos: '60s' },
        { nom: 'Curl a martello', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Giovedì', nom: 'Gambe — Quadricipiti e glutei', exercices: [
        { nom: 'Squat con bilanciere', series: '5×5', repos: '120s', note: '70% del massimale' },
        { nom: 'Leg press', series: '4×10', repos: '90s' },
        { nom: 'Affondi in camminata', series: '3×12', repos: '75s' },
        { nom: 'Leg extension', series: '3×15', repos: '60s' },
        { nom: 'Calf raise in piedi', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Venerdì', nom: 'Full Body — Forza e core', exercices: [
        { nom: 'Stacco da terra', series: '4×5', repos: '120s', note: 'La tecnica prima di tutto' },
        { nom: 'Military press', series: '3×8', repos: '90s' },
        { nom: 'Rematore con manubrio a un braccio', series: '3×10', repos: '75s' },
        { nom: 'Plank', series: '3×45s', repos: '45s' },
        { nom: 'Russian twist', series: '3×20', repos: '45s' },
      ]},
    ],
  },
  2: {
    titre: 'Progressione',
    type: 'salle',
    seances: [
      { jour: 'Lunedì', nom: 'Push — Volume +10%', exercices: [
        { nom: 'Panca piana con bilanciere', series: '4×10', repos: '90s', note: '+2,5 kg rispetto alla S1' },
        { nom: 'Panca inclinata con manubri', series: '4×10', repos: '75s' },
        { nom: 'Alzate laterali', series: '4×15', repos: '60s' },
        { nom: 'Dip zavorrati', series: '3×8', repos: '90s' },
        { nom: 'Croci ai cavi', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Martedì', nom: 'Pull — Volume +10%', exercices: [
        { nom: 'Trazioni a presa prona', series: '4×8', repos: '90s' },
        { nom: 'Rematore con bilanciere', series: '4×10', repos: '90s', note: '+2,5 kg rispetto alla S1' },
        { nom: 'Lat machine', series: '4×12', repos: '60s' },
        { nom: 'Curl con bilanciere', series: '4×10', repos: '60s' },
        { nom: 'Curl di concentrazione', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Giovedì', nom: 'Gambe — Volume +10%', exercices: [
        { nom: 'Squat con bilanciere', series: '5×6', repos: '120s', note: '+5 kg rispetto alla S1' },
        { nom: 'Leg press', series: '4×12', repos: '90s' },
        { nom: 'Squat bulgaro', series: '3×10', repos: '75s' },
        { nom: 'Leg curl sdraiato', series: '3×15', repos: '60s' },
        { nom: 'Calf raise da seduto', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Venerdì', nom: 'Full Body — Intensità', exercices: [
        { nom: 'Stacco da terra', series: '4×6', repos: '120s', note: '+5 kg rispetto alla S1' },
        { nom: 'Military press', series: '3×10', repos: '90s' },
        { nom: 'Pullover ai cavi', series: '3×12', repos: '75s' },
        { nom: 'Plank laterale', series: '3×40s', repos: '45s' },
        { nom: 'Ruota per addominali', series: '3×12', repos: '60s' },
      ]},
    ],
  },
  3: {
    titre: 'Intensificazione',
    type: 'salle',
    seances: [
      { jour: 'Lunedì', nom: 'Push — Pesante', exercices: [
        { nom: 'Panca piana con bilanciere', series: '5×5', repos: '120s', note: '80% del massimale' },
        { nom: 'Panca inclinata con bilanciere', series: '4×8', repos: '90s' },
        { nom: 'Dip zavorrati', series: '4×8', repos: '90s' },
        { nom: 'Alzate laterali + frontali', series: '3×12', repos: '60s' },
        { nom: 'Push down tricipiti con corda', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Martedì', nom: 'Pull — Pesante', exercices: [
        { nom: 'Trazioni a presa supina zavorrate', series: '4×6', repos: '90s' },
        { nom: 'Rematore con bilanciere a busto flesso', series: '5×5', repos: '120s', note: '80% del massimale' },
        { nom: 'Rematore ai cavi', series: '3×12', repos: '75s' },
        { nom: 'Curl con bilanciere EZ', series: '4×8', repos: '75s' },
        { nom: 'Curl con manubri su panca inclinata', series: '3×10', repos: '60s' },
      ]},
      { jour: 'Giovedì', nom: 'Gambe — Pesante', exercices: [
        { nom: 'Squat con bilanciere', series: '5×5', repos: '150s', note: '85% del massimale' },
        { nom: 'Stacco a gambe tese', series: '4×8', repos: '90s' },
        { nom: 'Hack squat', series: '3×10', repos: '90s' },
        { nom: 'Leg press, piedi in alto', series: '3×12', repos: '75s' },
        { nom: 'Calf raise alla macchina', series: '5×20', repos: '45s' },
      ]},
      { jour: 'Venerdì', nom: 'Full Body — Potenza', exercices: [
        { nom: 'Stacco da gara', series: '3×3', repos: '180s', note: '90% del massimale' },
        { nom: 'Military press', series: '4×6', repos: '120s' },
        { nom: 'Trazioni', series: '3×max', repos: '90s' },
        { nom: 'Plank zavorrato', series: '3×60s', repos: '60s' },
        { nom: 'Core dinamico', series: '3×20', repos: '45s' },
      ]},
    ],
  },
};

const programmeExtEn: Record<number, PhaseProg> = {
  1: {
    titre: 'Bodyweight Foundations',
    type: 'exterieur',
    seances: [
      { jour: 'Monday', nom: 'Upper body — Push', exercices: [
        { nom: 'Standard push-ups', series: '4×12', repos: '60s', note: 'Squeeze your shoulder blades' },
        { nom: 'Diamond push-ups', series: '3×10', repos: '75s' },
        { nom: 'Decline push-ups (feet raised)', series: '3×10', repos: '75s' },
        { nom: 'Bench dips', series: '3×12', repos: '60s' },
        { nom: 'Pike push-ups', series: '3×10', repos: '60s' },
      ]},
      { jour: 'Tuesday', nom: 'Upper body — Pull', exercices: [
        { nom: 'Pull-ups (park bar or door bar)', series: '4×6', repos: '90s', note: 'Assisted if needed' },
        { nom: 'Towel row', series: '4×10', repos: '75s' },
        { nom: 'Superman back extension', series: '3×15', repos: '60s' },
        { nom: 'Weighted bag curl', series: '3×12', repos: '60s' },
        { nom: 'Scapular retraction', series: '3×20', repos: '45s' },
      ]},
      { jour: 'Thursday', nom: 'Lower body', exercices: [
        { nom: 'Bodyweight squat', series: '5×20', repos: '60s' },
        { nom: 'Walking lunges', series: '3×12', repos: '60s' },
        { nom: 'Glute bridge', series: '4×20', repos: '45s' },
        { nom: 'Bench step-ups', series: '3×12', repos: '60s' },
        { nom: 'Single-leg calf raises', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Saturday', nom: 'HIIT & Core', exercices: [
        { nom: 'Burpees', series: '5×10', repos: '60s' },
        { nom: 'Mountain climbers', series: '3×30s', repos: '45s' },
        { nom: 'Jump squats', series: '3×15', repos: '60s' },
        { nom: 'Plank', series: '4×45s', repos: '45s' },
        { nom: 'Bicycle crunches', series: '3×20', repos: '45s' },
      ]},
    ],
  },
  2: {
    titre: 'Bodyweight Progression',
    type: 'exterieur',
    seances: [
      { jour: 'Monday', nom: 'Advanced Push', exercices: [
        { nom: 'Archer push-ups', series: '4×8', repos: '75s', note: 'Working toward one-arm push-up' },
        { nom: 'Push-ups with bottom pause', series: '3×8', repos: '75s' },
        { nom: 'Low bar dips', series: '4×10', repos: '75s' },
        { nom: 'Plyometric push-ups', series: '3×8', repos: '90s' },
        { nom: '45° decline push-ups', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Tuesday', nom: 'Advanced Pull', exercices: [
        { nom: 'Overhand pull-ups', series: '4×8', repos: '90s' },
        { nom: 'Australian pull-ups', series: '4×12', repos: '75s' },
        { nom: 'L-sit row (low bar)', series: '3×10', repos: '75s' },
        { nom: 'Isometric towel curl', series: '3×45s', repos: '60s' },
        { nom: 'Band face pull', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Thursday', nom: 'Leg Power', exercices: [
        { nom: 'Assisted pistol squat', series: '4×8', repos: '75s', note: 'Hand on bar for balance' },
        { nom: 'Jump squats', series: '4×12', repos: '75s' },
        { nom: 'Nordic curl (with a partner)', series: '3×5', repos: '90s' },
        { nom: 'Jumping lunges', series: '3×10', repos: '75s' },
        { nom: 'Jumping calf raises', series: '3×20', repos: '45s' },
      ]},
      { jour: 'Saturday', nom: 'Endurance Circuit', exercices: [
        { nom: '30m sprint', series: '6×30m', repos: '60s' },
        { nom: 'Burpee pull-up', series: '4×8', repos: '90s' },
        { nom: 'Fast mountain climbers', series: '4×30s', repos: '45s' },
        { nom: 'Ab wheel rollout', series: '3×10', repos: '60s' },
        { nom: 'Dragon flag (progression)', series: '3×6', repos: '75s' },
      ]},
    ],
  },
  3: {
    titre: 'Calisthenics Mastery',
    type: 'exterieur',
    seances: [
      { jour: 'Monday', nom: 'Elite Push', exercices: [
        { nom: 'Assisted one-arm push-ups', series: '4×5', repos: '90s' },
        { nom: 'Pseudo planche push-ups', series: '3×8', repos: '90s' },
        { nom: 'Weighted low bar dips', series: '4×8', repos: '90s' },
        { nom: 'Handstand wall hold', series: '3×30s', repos: '60s' },
        { nom: 'Clap push-ups', series: '3×8', repos: '90s' },
      ]},
      { jour: 'Tuesday', nom: 'Elite Pull', exercices: [
        { nom: 'Weighted pull-ups', series: '5×5', repos: '90s' },
        { nom: 'Negative muscle-ups', series: '4×4', repos: '120s' },
        { nom: 'Front lever progression', series: '4×20s', repos: '90s' },
        { nom: 'Slow chin-ups', series: '3×6', repos: '75s' },
        { nom: 'L-sit hold', series: '3×20s', repos: '60s' },
      ]},
      { jour: 'Thursday', nom: 'Elite Legs', exercices: [
        { nom: 'Full pistol squat', series: '4×6', repos: '75s' },
        { nom: 'High box jump', series: '4×6', repos: '90s' },
        { nom: 'Full Nordic curl', series: '3×6', repos: '120s' },
        { nom: 'Weighted jumping lunges', series: '3×12', repos: '75s' },
        { nom: 'Weighted single-leg calf raises', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Saturday', nom: 'Skill & Cardio', exercices: [
        { nom: 'Freestanding handstand', series: '5×attempts', repos: '60s' },
        { nom: 'Muscle-up practice', series: '5×3', repos: '120s' },
        { nom: '60m hill sprint', series: '6×60m', repos: '90s' },
        { nom: 'Human flag progression', series: '3×15s', repos: '90s' },
        { nom: 'Advanced planche', series: '3×60s', repos: '60s' },
      ]},
    ],
  },
};

const programmeExtIt: Record<number, PhaseProg> = {
  1: {
    titre: 'Fondamenta a corpo libero',
    type: 'exterieur',
    seances: [
      { jour: 'Lunedì', nom: 'Parte superiore — Push', exercices: [
        { nom: 'Piegamenti classici', series: '4×12', repos: '60s', note: 'Stringi le scapole' },
        { nom: 'Piegamenti a diamante', series: '3×10', repos: '75s' },
        { nom: 'Piegamenti declinati (piedi rialzati)', series: '3×10', repos: '75s' },
        { nom: 'Dip su panca', series: '3×12', repos: '60s' },
        { nom: 'Pike push-up', series: '3×10', repos: '60s' },
      ]},
      { jour: 'Martedì', nom: 'Parte superiore — Pull', exercices: [
        { nom: 'Trazioni (sbarra al parco o da porta)', series: '4×6', repos: '90s', note: 'Assistite se necessario' },
        { nom: 'Rematore con asciugamano', series: '4×10', repos: '75s' },
        { nom: 'Estensioni lombari Superman', series: '3×15', repos: '60s' },
        { nom: 'Curl con borsa zavorrata', series: '3×12', repos: '60s' },
        { nom: 'Retrazione scapolare', series: '3×20', repos: '45s' },
      ]},
      { jour: 'Giovedì', nom: 'Parte inferiore', exercices: [
        { nom: 'Squat a corpo libero', series: '5×20', repos: '60s' },
        { nom: 'Affondi in camminata', series: '3×12', repos: '60s' },
        { nom: 'Ponte per glutei', series: '4×20', repos: '45s' },
        { nom: 'Step-up su panca', series: '3×12', repos: '60s' },
        { nom: 'Calf raise su una gamba', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Sabato', nom: 'HIIT e core', exercices: [
        { nom: 'Burpee', series: '5×10', repos: '60s' },
        { nom: 'Mountain climber', series: '3×30s', repos: '45s' },
        { nom: 'Squat con salto', series: '3×15', repos: '60s' },
        { nom: 'Plank', series: '4×45s', repos: '45s' },
        { nom: 'Crunch bicicletta', series: '3×20', repos: '45s' },
      ]},
    ],
  },
  2: {
    titre: 'Progressione a corpo libero',
    type: 'exterieur',
    seances: [
      { jour: 'Lunedì', nom: 'Push avanzato', exercices: [
        { nom: 'Piegamenti dell’arciere', series: '4×8', repos: '75s', note: 'Progressione verso il piegamento a un braccio' },
        { nom: 'Piegamenti con pausa in basso', series: '3×8', repos: '75s' },
        { nom: 'Dip alla sbarra bassa', series: '4×10', repos: '75s' },
        { nom: 'Piegamenti pliometrici', series: '3×8', repos: '90s' },
        { nom: 'Piegamenti declinati a 45°', series: '3×12', repos: '60s' },
      ]},
      { jour: 'Martedì', nom: 'Pull avanzato', exercices: [
        { nom: 'Trazioni a presa prona', series: '4×8', repos: '90s' },
        { nom: 'Trazioni australiane', series: '4×12', repos: '75s' },
        { nom: 'Rematore in L-sit (sbarra bassa)', series: '3×10', repos: '75s' },
        { nom: 'Curl isometrico con asciugamano', series: '3×45s', repos: '60s' },
        { nom: 'Face pull con elastico', series: '3×15', repos: '60s' },
      ]},
      { jour: 'Giovedì', nom: 'Potenza gambe', exercices: [
        { nom: 'Pistol squat assistito', series: '4×8', repos: '75s', note: 'Mano sulla sbarra per l’equilibrio' },
        { nom: 'Squat con salto', series: '4×12', repos: '75s' },
        { nom: 'Nordic curl (con un compagno)', series: '3×5', repos: '90s' },
        { nom: 'Affondi con salto', series: '3×10', repos: '75s' },
        { nom: 'Calf raise con salto', series: '3×20', repos: '45s' },
      ]},
      { jour: 'Sabato', nom: 'Circuito di resistenza', exercices: [
        { nom: 'Sprint 30 m', series: '6×30m', repos: '60s' },
        { nom: 'Burpee con trazione', series: '4×8', repos: '90s' },
        { nom: 'Mountain climber veloci', series: '4×30s', repos: '45s' },
        { nom: 'Rollout con ruota per addominali', series: '3×10', repos: '60s' },
        { nom: 'Dragon flag (progressione)', series: '3×6', repos: '75s' },
      ]},
    ],
  },
  3: {
    titre: 'Padronanza del calisthenics',
    type: 'exterieur',
    seances: [
      { jour: 'Lunedì', nom: 'Push élite', exercices: [
        { nom: 'Piegamenti a un braccio assistiti', series: '4×5', repos: '90s' },
        { nom: 'Pseudo planche push-up', series: '3×8', repos: '90s' },
        { nom: 'Dip alla sbarra bassa zavorrati', series: '4×8', repos: '90s' },
        { nom: 'Verticale al muro', series: '3×30s', repos: '60s' },
        { nom: 'Piegamenti con battuta di mani', series: '3×8', repos: '90s' },
      ]},
      { jour: 'Martedì', nom: 'Pull élite', exercices: [
        { nom: 'Trazioni zavorrate', series: '5×5', repos: '90s' },
        { nom: 'Muscle-up negativi', series: '4×4', repos: '120s' },
        { nom: 'Progressione front lever', series: '4×20s', repos: '90s' },
        { nom: 'Trazioni lente a presa supina', series: '3×6', repos: '75s' },
        { nom: 'Tenuta L-sit', series: '3×20s', repos: '60s' },
      ]},
      { jour: 'Giovedì', nom: 'Gambe élite', exercices: [
        { nom: 'Pistol squat completo', series: '4×6', repos: '75s' },
        { nom: 'Box jump alto', series: '4×6', repos: '90s' },
        { nom: 'Nordic curl completo', series: '3×6', repos: '120s' },
        { nom: 'Affondi con salto zavorrati', series: '3×12', repos: '75s' },
        { nom: 'Calf raise su una gamba zavorrati', series: '4×20', repos: '45s' },
      ]},
      { jour: 'Sabato', nom: 'Skill e cardio', exercices: [
        { nom: 'Verticale libera', series: '5×tentativi', repos: '60s' },
        { nom: 'Pratica del muscle-up', series: '5×3', repos: '120s' },
        { nom: 'Sprint in salita 60 m', series: '6×60m', repos: '90s' },
        { nom: 'Progressione human flag', series: '3×15s', repos: '90s' },
        { nom: 'Plank avanzato', series: '3×60s', repos: '60s' },
      ]},
    ],
  },
};

export default async function WorkoutsPage() {
  const lang = await getServerLang();
  const c = COPY[lang];
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const createdAt = new Date(user.created_at);
  const now = new Date();
  const diffMs = now.getTime() - createdAt.getTime();
  const diffWeeks = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 7));
  const currentWeek = Math.min(Math.max(diffWeeks + 1, 1), 12);
  const level = (user.user_metadata?.level as string) || 'debutant';
  const levelToPhase: Record<string, 1 | 2 | 3> = { debutant: 1, intermediaire: 2, avance: 3 };
  const phase = (levelToPhase[level] || 1) as 1 | 2 | 3;
  const weekInPhase = ((currentWeek - 1) % 3) + 1;

  const planType = user.user_metadata?.plan_type || 'salle';
  const isMaison = planType === 'maison';
  const isExterieur = planType === 'exterieur' || planType === 'outdoor' || isMaison;
  const programmes = { fr: [programme, programmeExt], en: [programmeEn, programmeExtEn], it: [programmeIt, programmeExtIt] }[lang];
  const currentProg = programmes[isExterieur ? 1 : 0][phase];
  const progressPct = Math.round((currentWeek / 12) * 100);

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#0a0a0a', backgroundImage: "linear-gradient(rgba(10,10,10,0.92), rgba(10,10,10,0.94)), url('/Regenx-lieu.webp')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed', backgroundRepeat: 'no-repeat', color: '#fff' }}>
      <aside className="rx-sidebar" style={{ width: '250px', flexShrink: 0, position: 'fixed', top: 0, left: 0, height: '100vh', borderRight: '1px solid rgba(200,146,42,0.18)', display: 'flex', flexDirection: 'column', zIndex: 40 }}>
<div style={{ padding: '1.75rem 1.5rem', borderBottom: '1px solid rgba(200,146,42,0.12)' }}>
<Link href="/dashboard" style={{ display: 'flex', alignItems: 'center' }}><Image src="/logo RengenX.webp" alt={c.logoAlt} width={88} height={88} style={{ objectFit: 'contain' }} /></Link>
</div>
<nav style={{ flex: 1, padding: '1.25rem 0.85rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
{navItems.map(item => (
<Link key={item.href} href={item.href} className={'rx-nav-link' + (item.href === '/dashboard/workouts' ? ' active' : '')}>
<item.icon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
{(c.nav as Record<string, string>)[item.href] ?? item.label}
</Link>
))}
</nav>
<div style={{ padding: '1rem 0.85rem', borderTop: '1px solid rgba(200,146,42,0.12)' }}>
<form action="/api/auth/logout" method="POST">
<button type="submit" className="rx-nav-link" style={{ width: '100%', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
<LogOut style={{ width: '16px', height: '16px' }} />
{c.logout}
</button>
</form>
</div>
</aside>

<main style={{ marginLeft: '250px', flex: 1, padding: '3rem 2.5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', color: GOLD, marginBottom: '0.5rem' }}>{c.eyebrow}</div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>{c.title}</h1>
          <p style={{ color: 'rgba(255,255,255,0.68)', fontSize: '0.85rem' }}>{c.program} {isMaison ? c.home : isExterieur ? c.outdoor : c.gym} — {c.week} {currentWeek}/12</p>
        </div>

        <WorkoutSelector initialPlanType={isMaison ? 'maison' : isExterieur ? 'exterieur' : 'salle'} initialLevel={(level === 'intermediaire' || level === 'avance') ? level : 'debutant'} />

        <div style={{ backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '1.25rem 1.5rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar style={{ width: '16px', height: '16px', color: GOLD }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: GOLD }}>{c.week} {currentWeek} — {lang === 'it' ? 'Fase' : 'Phase'} {phase} : {currentProg.titre}</span>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.72)' }}>{progressPct}{c.ofProgram}</span>
          </div>
          <div style={{ height: '4px', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '2px' }}>
            <div style={{ height: '100%', width: progressPct + '%', background: 'linear-gradient(90deg, ' + GOLD + ', ' + GOLD_LIGHT + ')', borderRadius: '2px' }} />
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Flame style={{ width: '14px', height: '14px', color: GOLD }} />
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.78)' }}>{c.perWeek}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target style={{ width: '14px', height: '14px', color: GOLD }} />
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.78)' }}>{isMaison ? c.homeLong : isExterieur ? c.outdoorLong : c.gymLong}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Crown style={{ width: '14px', height: '14px', color: GOLD }} />
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.78)' }}>{c.week} {weekInPhase}{c.ofPhase}</span>
            </div>
          </div>
        </div>

        <AiWorkoutPlan planKey={`${planType}|${level}`} fallbackPlan={{ titre: currentProg.titre, seances: currentProg.seances }} />

        {currentWeek < 12 && (
          <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.5rem', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px' }}>
            <Lock style={{ width: '16px', height: '16px', color: 'rgba(255,255,255,0.55)' }} />
            <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.62)' }}>{c.unlockA} {currentWeek + 1}{c.unlockB}</span>
          </div>
        )}
      </main>
    </div>
  );
}
