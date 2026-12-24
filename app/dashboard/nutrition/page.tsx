import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Brain, Dumbbell, Apple, TrendingUp, User, LogOut, Zap, Crown, Flame, Droplets, Fish, Leaf, Clock, ChevronRight } from 'lucide-react';
import { getServerLang } from '@/lib/i18n-server';
import AiNutritionPlan from './AiNutritionPlan';

const COPY = {
  fr: {
    nav: {"/dashboard": "Vue d’ensemble", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Entraînements", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progression", "/account": "Mon compte"},
    logout: "Déconnexion",
    eyebrow: "★ Plan Nutritionnel",
    week: "Semaine",
    calories: "Calories",
    protein: "Protéines",
    carbs: "Glucides",
    fat: "Lipides",
    phaseGoal: "Objectif Phase",
    ingredients: "Ingrédients",
    prot: "prot.",
    prep: "Préparation",
  },
  en: {
    nav: {"/dashboard": "Overview", "/dashboard/coach": "AI Coach", "/dashboard/workouts": "Workouts", "/dashboard/nutrition": "Nutrition", "/dashboard/progress": "Progress", "/account": "My account"},
    logout: "Log out",
    eyebrow: "★ Nutrition Plan",
    week: "Week",
    calories: "Calories",
    protein: "Protein",
    carbs: "Carbs",
    fat: "Fat",
    phaseGoal: "Phase goal",
    ingredients: "Ingredients",
    prot: "prot.",
    prep: "Prep time",
  },
  it: {
    nav: {"/dashboard": "Panoramica", "/dashboard/coach": "Coach IA", "/dashboard/workouts": "Allenamenti", "/dashboard/nutrition": "Nutrizione", "/dashboard/progress": "Progressi", "/account": "Il mio account"},
    logout: "Esci",
    eyebrow: "★ Piano nutrizionale",
    week: "Settimana",
    calories: "Calorie",
    protein: "Proteine",
    carbs: "Carboidrati",
    fat: "Grassi",
    phaseGoal: "Obiettivo fase",
    ingredients: "Ingredienti",
    prot: "prot.",
    prep: "Preparazione",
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

type Repas = {
  moment: string;
  nom: string;
  description: string;
  ingredients: string[];
  macros: { kcal: number; proteines: number; glucides: number; lipides: number };
  prep: string;
  tag?: string;
};

type PlanSemaine = {
  phase: string;
  objectif: string;
  calories: number;
  jours: { nom: string; repas: Repas[] }[];
};

const planNutrition: Record<number, PlanSemaine> = {
  1: {
    phase: 'Fondations Nutritionnelles',
    objectif: 'Établir de bonnes habitudes, apport protéique suffisant',
    calories: 2400,
    jours: [
      {
        nom: 'Lundi — Jour de training Push',
        repas: [
          {
            moment: 'Petit-déjeuner 7h30',
            nom: 'Porridge protéiné & fruits rouges',
            description: 'Base d\'avoine complète pour l\'énergie durable, enrichie en protéines de lactosérum.',
            ingredients: ['80g flocons d\'avoine', '1 scoop whey vanille (25g)', '200ml lait demi-écrémé', '100g fruits rouges congelés', '1 c.s. graines de chia', '5g miel'],
            macros: { kcal: 520, proteines: 38, glucides: 62, lipides: 9 },
            prep: '5 min',
            tag: 'Pré-entraînement idéal',
          },
          {
            moment: 'Déjeuner 12h30',
            nom: 'Bowl poulet grillé & quinoa',
            description: 'Protéines complètes et glucides complexes pour soutenir la récupération musculaire.',
            ingredients: ['180g filet poulet grillé', '100g quinoa cuit', '80g épinards frais', '1/2 avocat', '10 tomates cerises', '1 c.s. huile d\'olive', 'jus de citron, sel, poivre'],
            macros: { kcal: 680, proteines: 52, glucides: 48, lipides: 22 },
            prep: '15 min',
          },
          {
            moment: 'Collation 16h',
            nom: 'Skyr & amandes',
            description: 'Protéines lentes et graisses saines pour tenir jusqu\'au dîner.',
            ingredients: ['200g skyr nature', '20g amandes entières', '1 c.c. miel', '1/2 pomme'],
            macros: { kcal: 280, proteines: 22, glucides: 24, lipides: 10 },
            prep: '2 min',
          },
          {
            moment: 'Dîner 19h30',
            nom: 'Saumon rôti & patate douce',
            description: 'Oméga-3 anti-inflammatoires et glucides à index glycémique modéré pour la récupération nocturne.',
            ingredients: ['200g pavé de saumon', '200g patate douce', '150g brocolis', '1 c.s. huile de coco', 'ail, citron, aneth', 'sel, poivre'],
            macros: { kcal: 620, proteines: 42, glucides: 45, lipides: 28 },
            prep: '25 min',
            tag: 'Anti-inflammatoire ✓',
          },
          {
            moment: 'Avant coucher 22h',
            nom: 'Caséine & noix',
            description: 'Protéines à digestion lente pour maintenir la synthèse protéique pendant le sommeil.',
            ingredients: ['200ml lait chaud', '1 scoop caséine chocolat', '15g noix de cajou'],
            macros: { kcal: 290, proteines: 28, glucides: 18, lipides: 11 },
            prep: '2 min',
            tag: 'Récupération nocturne',
          },
        ],
      },
      {
        nom: 'Mardi — Jour de training Pull',
        repas: [
          {
            moment: 'Petit-déjeuner 7h30',
            nom: 'Oeufs brouillés & pain complet',
            description: 'Protéines complètes avec acides aminés essentiels pour démarrer la journée.',
            ingredients: ['3 oeufs entiers', '2 tranches pain complet', '1/2 avocat', '30g fromage blanc 0%', 'ciboulette, sel, poivre'],
            macros: { kcal: 490, proteines: 30, glucides: 38, lipides: 22 },
            prep: '8 min',
          },
          {
            moment: 'Déjeuner 12h30',
            nom: 'Steak haché & riz basmati',
            description: 'Fer, zinc et créatine naturelle du bœuf pour les performances en salle.',
            ingredients: ['180g steak haché 5% MG', '100g riz basmati cuit', '200g haricots verts', '1/2 oignon rouge', '1 c.s. sauce tomate maison', 'herbes de Provence'],
            macros: { kcal: 640, proteines: 48, glucides: 54, lipides: 16 },
            prep: '20 min',
          },
          {
            moment: 'Collation 16h',
            nom: 'Shake récup post-training',
            description: 'Fenêtre anabolique : glucides rapides + protéines pour la reconstruction musculaire.',
            ingredients: ['1 scoop whey chocolat', '1 banane', '250ml lait d\'avoine', '5g créatine monohydrate'],
            macros: { kcal: 380, proteines: 32, glucides: 48, lipides: 6 },
            prep: '2 min',
            tag: 'Post-training obligatoire',
          },
          {
            moment: 'Dîner 19h30',
            nom: 'Blanc de dinde & légumes rôtis',
            description: 'Protéines maigres et légumes riches en micronutriments pour la récupération.',
            ingredients: ['200g blanc de dinde', '150g courgettes', '100g poivrons', '80g champignons', '1 c.s. huile d\'olive', 'thym, romarin, ail'],
            macros: { kcal: 420, proteines: 45, glucides: 20, lipides: 16 },
            prep: '25 min',
          },
        ],
      },
    ],
  },
  2: {
    phase: 'Optimisation Métabolique',
    objectif: 'Augmenter l\'apport calorique +200kcal, optimiser le timing nutritionnel',
    calories: 2600,
    jours: [
      {
        nom: 'Lundi — Jour Push + Force',
        repas: [
          {
            moment: 'Petit-déjeuner 7h',
            nom: 'Pancakes protéinés & sirop d\'érable',
            description: 'Version sportive des pancakes pour une énergie optimale avant l\'entraînement lourd.',
            ingredients: ['100g farine d\'avoine', '2 oeufs', '1 scoop whey vanille', '150ml lait', '1 c.s. huile de coco', '15ml sirop d\'érable pur', '100g myrtilles'],
            macros: { kcal: 620, proteines: 44, glucides: 72, lipides: 16 },
            prep: '12 min',
            tag: 'Charge glucidique ✓',
          },
          {
            moment: 'Déjeuner 12h30',
            nom: 'Tartare de thon & avocat',
            description: 'Acides gras oméga-3 + protéines nobles pour la performance et la récupération.',
            ingredients: ['200g thon frais (ou conserve eau)', '1 avocat mûr', '1/2 concombre', '1 citron vert', 'sauce soja légère', 'gingembre frais râpé', '80g riz basmati'],
            macros: { kcal: 580, proteines: 48, glucides: 32, lipides: 26 },
            prep: '10 min',
          },
          {
            moment: 'Collation 15h30 (Pré-training)',
            nom: 'Riz gâteau de riz & whey',
            description: 'Glucides complexes 1h30 avant l\'entraînement pour maintenir la glycémie.',
            ingredients: ['100g riz gâteau (prêt à manger)', '1 scoop whey', '1 banane', '10g beurre de cacahuète naturel'],
            macros: { kcal: 420, proteines: 30, glucides: 56, lipides: 8 },
            prep: '3 min',
            tag: 'Pré-training 90min avant',
          },
          {
            moment: 'Dîner 19h30',
            nom: 'Côtes d\'agneau & patate douce',
            description: 'Protéines riches en leucine et glycogène musculaire pour la reconstruction après l\'entraînement.',
            ingredients: ['2 côtes d\'agneau (250g)', '200g patate douce rôtie', '150g asperges vertes', '1 c.s. huile d\'olive', 'romarin frais, ail, fleur de sel'],
            macros: { kcal: 720, proteines: 50, glucides: 42, lipides: 34 },
            prep: '30 min',
            tag: 'Repas de récup premium',
          },
          {
            moment: 'Avant coucher 22h',
            nom: 'Cottage cheese & fruits secs',
            description: 'Caséine naturelle du cottage cheese pour la synthèse protéique nocturne.',
            ingredients: ['200g cottage cheese', '30g noix mélangées', '10g graines de courge', '1 c.c. cannelle'],
            macros: { kcal: 340, proteines: 30, glucides: 14, lipides: 18 },
            prep: '2 min',
          },
        ],
      },
      {
        nom: 'Mercredi — Jour de repos actif',
        repas: [
          {
            moment: 'Petit-déjeuner 8h',
            nom: 'Smoothie bowl vert & graines',
            description: 'Micronutriments, antioxydants et digestion optimisée pour le jour de récupération.',
            ingredients: ['150g épinards', '1 banane congelée', '150ml lait de coco', '1 scoop whey', '2 c.s. granola maison', '10g graines de lin', '80g kiwi'],
            macros: { kcal: 480, proteines: 34, glucides: 52, lipides: 14 },
            prep: '5 min',
            tag: 'Récupération & détox',
          },
          {
            moment: 'Déjeuner 12h30',
            nom: 'Salade niçoise au thon',
            description: 'Repas léger et équilibré pour les jours sans entraînement intense.',
            ingredients: ['150g thon en conserve', '2 oeufs durs', '100g haricots verts', '80g tomates', '50g olives', '30g mesclun', '1 c.s. huile d\'olive', 'vinaigre balsamique'],
            macros: { kcal: 480, proteines: 42, glucides: 18, lipides: 26 },
            prep: '10 min',
          },
          {
            moment: 'Dîner 19h',
            nom: 'Curry de pois chiches & riz complet',
            description: 'Légumineuses riches en fibre, magnésium et protéines végétales pour la récupération digestive.',
            ingredients: ['200g pois chiches', '100g riz complet', '150ml lait de coco', '100g épinards', 'oignon, ail, gingembre', 'curcuma, cumin, coriandre'],
            macros: { kcal: 620, proteines: 24, glucides: 82, lipides: 18 },
            prep: '25 min',
            tag: 'Repas végétal anti-inflammatoire',
          },
        ],
      },
    ],
  },
  3: {
    phase: 'Peak Performance',
    objectif: 'Pic de performance — charge glucidique sur jours d\'entraînement, déficit léger les autres',
    calories: 2800,
    jours: [
      {
        nom: 'Lundi — Entraînement lourd',
        repas: [
          {
            moment: 'Petit-déjeuner 7h',
            nom: 'Bagel complet oeufs & saumon fumé',
            description: 'Charge glucidique matinale pour préparer l\'entraînement lourd de la journée.',
            ingredients: ['2 bagels complets', '3 oeufs pochés', '100g saumon fumé', '30g cream cheese allégé', 'câpres, aneth', 'jus de citron'],
            macros: { kcal: 740, proteines: 52, glucides: 80, lipides: 22 },
            prep: '15 min',
            tag: 'Charge glucidique maximale',
          },
          {
            moment: 'Déjeuner 12h',
            nom: 'Bœuf haché & pâtes complètes',
            description: 'Carburant ultime avant une séance de force : glucides complexes et protéines complètes.',
            ingredients: ['200g bœuf haché 5% MG', '120g pâtes complètes cuites', '150g sauce tomate maison', '50g parmesan', 'basilic frais', 'ail, oignon'],
            macros: { kcal: 780, proteines: 60, glucides: 72, lipides: 24 },
            prep: '20 min',
          },
          {
            moment: 'Pré-training 16h',
            nom: 'Banane & beurre de cacahuète',
            description: 'Glucides rapides + graisses saines 45min avant la séance pour l\'énergie immédiate.',
            ingredients: ['2 bananes mûres', '25g beurre de cacahuète naturel', '1 café noir (optionnel)'],
            macros: { kcal: 300, proteines: 8, glucides: 50, lipides: 10 },
            prep: '1 min',
            tag: '45min avant l\'entraînement',
          },
          {
            moment: 'Post-training 19h30',
            nom: 'Shake de récupération pro',
            description: 'Reconstituer le glycogène et lancer la synthèse protéique dans les 30min suivant l\'effort.',
            ingredients: ['2 scoops whey isolat chocolat', '300ml lait demi-écrémé', '1 banane', '5g créatine', '3g bêta-alanine'],
            macros: { kcal: 480, proteines: 56, glucides: 44, lipides: 8 },
            prep: '2 min',
            tag: 'OBLIGATOIRE dans les 30min',
          },
          {
            moment: 'Dîner 21h',
            nom: 'Filet mignon & risotto quinoa',
            description: 'Repas de récupération premium : protéines nobles et glucides complexes pour la nuit.',
            ingredients: ['200g filet mignon de porc', '100g quinoa', '150g champignons', '1 échalote', '50ml crème légère', 'thym, romarin'],
            macros: { kcal: 650, proteines: 55, glucides: 48, lipides: 22 },
            prep: '30 min',
            tag: 'Récupération optimale',
          },
        ],
      },
    ],
  },
};

const planNutritionEn: Record<number, PlanSemaine> = {
  1: {
    phase: 'Nutritional Foundations',
    objectif: 'Build good habits, sufficient protein intake',
    calories: 2400,
    jours: [
      {
        nom: 'Monday — Push training day',
        repas: [
          {
            moment: 'Breakfast 7:30am',
            nom: 'Protein porridge & red berries',
            description: 'Whole oat base for lasting energy, enriched with whey protein.',
            ingredients: ['80g rolled oats', '1 scoop vanilla whey (25g)', '200ml semi-skimmed milk', '100g frozen red berries', '1 tbsp chia seeds', '5g honey'],
            macros: { kcal: 520, proteines: 38, glucides: 62, lipides: 9 },
            prep: '5 min',
            tag: 'Ideal pre-workout',
          },
          {
            moment: 'Lunch 12:30pm',
            nom: 'Grilled chicken & quinoa bowl',
            description: 'Complete protein and complex carbs to support muscle recovery.',
            ingredients: ['180g grilled chicken breast', '100g cooked quinoa', '80g fresh spinach', '1/2 avocado', '10 cherry tomatoes', '1 tbsp olive oil', 'lemon juice, salt, pepper'],
            macros: { kcal: 680, proteines: 52, glucides: 48, lipides: 22 },
            prep: '15 min',
          },
          {
            moment: 'Snack 4pm',
            nom: 'Skyr & almonds',
            description: 'Slow protein and healthy fats to keep you going until dinner.',
            ingredients: ['200g plain skyr', '20g whole almonds', '1 tsp honey', '1/2 apple'],
            macros: { kcal: 280, proteines: 22, glucides: 24, lipides: 10 },
            prep: '2 min',
          },
          {
            moment: 'Dinner 7:30pm',
            nom: 'Roast salmon & sweet potato',
            description: 'Anti-inflammatory omega-3s and moderate-GI carbs for overnight recovery.',
            ingredients: ['200g salmon fillet', '200g sweet potato', '150g broccoli', '1 tbsp coconut oil', 'garlic, lemon, dill', 'salt, pepper'],
            macros: { kcal: 620, proteines: 42, glucides: 45, lipides: 28 },
            prep: '25 min',
            tag: 'Anti-inflammatory ✓',
          },
          {
            moment: 'Before bed 10pm',
            nom: 'Casein & nuts',
            description: 'Slow-digesting protein to sustain protein synthesis during sleep.',
            ingredients: ['200ml warm milk', '1 scoop chocolate casein', '15g cashews'],
            macros: { kcal: 290, proteines: 28, glucides: 18, lipides: 11 },
            prep: '2 min',
            tag: 'Overnight recovery',
          },
        ],
      },
      {
        nom: 'Tuesday — Pull training day',
        repas: [
          {
            moment: 'Breakfast 7:30am',
            nom: 'Scrambled eggs & wholegrain bread',
            description: 'Complete protein with essential amino acids to start the day.',
            ingredients: ['3 whole eggs', '2 slices wholegrain bread', '1/2 avocado', '30g fat-free fromage blanc', 'chives, salt, pepper'],
            macros: { kcal: 490, proteines: 30, glucides: 38, lipides: 22 },
            prep: '8 min',
          },
          {
            moment: 'Lunch 12:30pm',
            nom: 'Lean beef patty & basmati rice',
            description: 'Iron, zinc and natural creatine from beef for gym performance.',
            ingredients: ['180g lean ground beef (5% fat)', '100g cooked basmati rice', '200g green beans', '1/2 red onion', '1 tbsp homemade tomato sauce', 'herbes de Provence'],
            macros: { kcal: 640, proteines: 48, glucides: 54, lipides: 16 },
            prep: '20 min',
          },
          {
            moment: 'Snack 4pm',
            nom: 'Post-workout recovery shake',
            description: 'Anabolic window: fast carbs + protein to rebuild muscle.',
            ingredients: ['1 scoop chocolate whey', '1 banana', '250ml oat milk', '5g creatine monohydrate'],
            macros: { kcal: 380, proteines: 32, glucides: 48, lipides: 6 },
            prep: '2 min',
            tag: 'Post-workout essential',
          },
          {
            moment: 'Dinner 7:30pm',
            nom: 'Turkey breast & roast vegetables',
            description: 'Lean protein and micronutrient-rich vegetables for recovery.',
            ingredients: ['200g turkey breast', '150g zucchini', '100g bell peppers', '80g mushrooms', '1 tbsp olive oil', 'thyme, rosemary, garlic'],
            macros: { kcal: 420, proteines: 45, glucides: 20, lipides: 16 },
            prep: '25 min',
          },
        ],
      },
    ],
  },
  2: {
    phase: 'Metabolic Optimization',
    objectif: 'Increase calorie intake by +200 kcal, optimize nutrient timing',
    calories: 2600,
    jours: [
      {
        nom: 'Monday — Push + Strength day',
        repas: [
          {
            moment: 'Breakfast 7am',
            nom: 'Protein pancakes & maple syrup',
            description: 'A sporty take on pancakes for optimal energy before heavy training.',
            ingredients: ['100g oat flour', '2 eggs', '1 scoop vanilla whey', '150ml milk', '1 tbsp coconut oil', '15ml pure maple syrup', '100g blueberries'],
            macros: { kcal: 620, proteines: 44, glucides: 72, lipides: 16 },
            prep: '12 min',
            tag: 'Carb loading ✓',
          },
          {
            moment: 'Lunch 12:30pm',
            nom: 'Tuna & avocado tartare',
            description: 'Omega-3 fatty acids + high-quality protein for performance and recovery.',
            ingredients: ['200g fresh tuna (or canned in water)', '1 ripe avocado', '1/2 cucumber', '1 lime', 'light soy sauce', 'freshly grated ginger', '80g basmati rice'],
            macros: { kcal: 580, proteines: 48, glucides: 32, lipides: 26 },
            prep: '10 min',
          },
          {
            moment: 'Snack 3:30pm (Pre-workout)',
            nom: 'Rice cakes & whey',
            description: 'Complex carbs 90 minutes before training to keep blood sugar steady.',
            ingredients: ['100g rice cakes (ready to eat)', '1 scoop whey', '1 banana', '10g natural peanut butter'],
            macros: { kcal: 420, proteines: 30, glucides: 56, lipides: 8 },
            prep: '3 min',
            tag: 'Pre-workout, 90 min before',
          },
          {
            moment: 'Dinner 7:30pm',
            nom: 'Lamb chops & sweet potato',
            description: 'Leucine-rich protein and muscle glycogen to rebuild after training.',
            ingredients: ['2 lamb chops (250g)', '200g roast sweet potato', '150g green asparagus', '1 tbsp olive oil', 'fresh rosemary, garlic, sea salt flakes'],
            macros: { kcal: 720, proteines: 50, glucides: 42, lipides: 34 },
            prep: '30 min',
            tag: 'Premium recovery meal',
          },
          {
            moment: 'Before bed 10pm',
            nom: 'Cottage cheese & nuts',
            description: 'Natural casein from cottage cheese for overnight protein synthesis.',
            ingredients: ['200g cottage cheese', '30g mixed nuts', '10g pumpkin seeds', '1 tsp cinnamon'],
            macros: { kcal: 340, proteines: 30, glucides: 14, lipides: 18 },
            prep: '2 min',
          },
        ],
      },
      {
        nom: 'Wednesday — Active rest day',
        repas: [
          {
            moment: 'Breakfast 8am',
            nom: 'Green smoothie bowl & seeds',
            description: 'Micronutrients, antioxidants and easy digestion for recovery day.',
            ingredients: ['150g spinach', '1 frozen banana', '150ml coconut milk', '1 scoop whey', '2 tbsp homemade granola', '10g flaxseeds', '80g kiwi'],
            macros: { kcal: 480, proteines: 34, glucides: 52, lipides: 14 },
            prep: '5 min',
            tag: 'Recovery & detox',
          },
          {
            moment: 'Lunch 12:30pm',
            nom: 'Tuna niçoise salad',
            description: 'A light, balanced meal for days without intense training.',
            ingredients: ['150g canned tuna', '2 hard-boiled eggs', '100g green beans', '80g tomatoes', '50g olives', '30g mixed salad leaves', '1 tbsp olive oil', 'balsamic vinegar'],
            macros: { kcal: 480, proteines: 42, glucides: 18, lipides: 26 },
            prep: '10 min',
          },
          {
            moment: 'Dinner 7pm',
            nom: 'Chickpea curry & brown rice',
            description: 'Legumes rich in fiber, magnesium and plant protein for digestive recovery.',
            ingredients: ['200g chickpeas', '100g brown rice', '150ml coconut milk', '100g spinach', 'onion, garlic, ginger', 'turmeric, cumin, coriander'],
            macros: { kcal: 620, proteines: 24, glucides: 82, lipides: 18 },
            prep: '25 min',
            tag: 'Anti-inflammatory plant-based meal',
          },
        ],
      },
    ],
  },
  3: {
    phase: 'Peak Performance',
    objectif: 'Peak performance — carb loading on training days, slight deficit on other days',
    calories: 2800,
    jours: [
      {
        nom: 'Monday — Heavy training',
        repas: [
          {
            moment: 'Breakfast 7am',
            nom: 'Wholegrain bagel with eggs & smoked salmon',
            description: 'Morning carb load to prepare for the day\'s heavy training.',
            ingredients: ['2 wholegrain bagels', '3 poached eggs', '100g smoked salmon', '30g light cream cheese', 'capers, dill', 'lemon juice'],
            macros: { kcal: 740, proteines: 52, glucides: 80, lipides: 22 },
            prep: '15 min',
            tag: 'Maximum carb loading',
          },
          {
            moment: 'Lunch 12pm',
            nom: 'Ground beef & wholegrain pasta',
            description: 'Ultimate fuel before a strength session: complex carbs and complete protein.',
            ingredients: ['200g lean ground beef (5% fat)', '120g cooked wholegrain pasta', '150g homemade tomato sauce', '50g parmesan', 'fresh basil', 'garlic, onion'],
            macros: { kcal: 780, proteines: 60, glucides: 72, lipides: 24 },
            prep: '20 min',
          },
          {
            moment: 'Pre-workout 4pm',
            nom: 'Banana & peanut butter',
            description: 'Fast carbs + healthy fats 45 min before the session for instant energy.',
            ingredients: ['2 ripe bananas', '25g natural peanut butter', '1 black coffee (optional)'],
            macros: { kcal: 300, proteines: 8, glucides: 50, lipides: 10 },
            prep: '1 min',
            tag: '45 min before training',
          },
          {
            moment: 'Post-workout 7:30pm',
            nom: 'Pro recovery shake',
            description: 'Replenish glycogen and kick-start protein synthesis within 30 min of exercise.',
            ingredients: ['2 scoops chocolate whey isolate', '300ml semi-skimmed milk', '1 banana', '5g creatine', '3g beta-alanine'],
            macros: { kcal: 480, proteines: 56, glucides: 44, lipides: 8 },
            prep: '2 min',
            tag: 'ESSENTIAL within 30 min',
          },
          {
            moment: 'Dinner 9pm',
            nom: 'Pork tenderloin & quinoa risotto',
            description: 'Premium recovery meal: high-quality protein and complex carbs for the night.',
            ingredients: ['200g pork tenderloin', '100g quinoa', '150g mushrooms', '1 shallot', '50ml light cream', 'thyme, rosemary'],
            macros: { kcal: 650, proteines: 55, glucides: 48, lipides: 22 },
            prep: '30 min',
            tag: 'Optimal recovery',
          },
        ],
      },
    ],
  },
};

const planNutritionIt: Record<number, PlanSemaine> = {
  1: {
    phase: 'Fondamenta nutrizionali',
    objectif: 'Creare buone abitudini, apporto proteico sufficiente',
    calories: 2400,
    jours: [
      {
        nom: 'Lunedì — Giorno di allenamento Push',
        repas: [
          {
            moment: 'Colazione 7:30',
            nom: 'Porridge proteico e frutti rossi',
            description: 'Base di avena integrale per un’energia duratura, arricchita con proteine whey.',
            ingredients: ['80 g di fiocchi d’avena', '1 misurino di whey alla vaniglia (25 g)', '200 ml di latte parzialmente scremato', '100 g di frutti rossi surgelati', '1 cucchiaio di semi di chia', '5 g di miele'],
            macros: { kcal: 520, proteines: 38, glucides: 62, lipides: 9 },
            prep: '5 min',
            tag: 'Ideale pre-allenamento',
          },
          {
            moment: 'Pranzo 12:30',
            nom: 'Bowl di pollo alla griglia e quinoa',
            description: 'Proteine complete e carboidrati complessi per favorire il recupero muscolare.',
            ingredients: ['180 g di petto di pollo alla griglia', '100 g di quinoa cotta', '80 g di spinaci freschi', '1/2 avocado', '10 pomodorini', '1 cucchiaio di olio d’oliva', 'succo di limone, sale, pepe'],
            macros: { kcal: 680, proteines: 52, glucides: 48, lipides: 22 },
            prep: '15 min',
          },
          {
            moment: 'Spuntino 16:00',
            nom: 'Skyr e mandorle',
            description: 'Proteine lente e grassi buoni per arrivare fino a cena.',
            ingredients: ['200 g di skyr bianco', '20 g di mandorle intere', '1 cucchiaino di miele', '1/2 mela'],
            macros: { kcal: 280, proteines: 22, glucides: 24, lipides: 10 },
            prep: '2 min',
          },
          {
            moment: 'Cena 19:30',
            nom: 'Salmone al forno e patata dolce',
            description: 'Omega-3 antinfiammatori e carboidrati a IG moderato per il recupero notturno.',
            ingredients: ['200 g di filetto di salmone', '200 g di patata dolce', '150 g di broccoli', '1 cucchiaio di olio di cocco', 'aglio, limone, aneto', 'sale, pepe'],
            macros: { kcal: 620, proteines: 42, glucides: 45, lipides: 28 },
            prep: '25 min',
            tag: 'Antinfiammatorio ✓',
          },
          {
            moment: 'Prima di dormire 22:00',
            nom: 'Caseina e frutta secca',
            description: 'Proteine a lenta digestione per sostenere la sintesi proteica durante il sonno.',
            ingredients: ['200 ml di latte caldo', '1 misurino di caseina al cioccolato', '15 g di anacardi'],
            macros: { kcal: 290, proteines: 28, glucides: 18, lipides: 11 },
            prep: '2 min',
            tag: 'Recupero notturno',
          },
        ],
      },
      {
        nom: 'Martedì — Giorno di allenamento Pull',
        repas: [
          {
            moment: 'Colazione 7:30',
            nom: 'Uova strapazzate e pane integrale',
            description: 'Proteine complete con aminoacidi essenziali per iniziare la giornata.',
            ingredients: ['3 uova intere', '2 fette di pane integrale', '1/2 avocado', '30 g di formaggio fresco magro (0% di grassi)', 'erba cipollina, sale, pepe'],
            macros: { kcal: 490, proteines: 30, glucides: 38, lipides: 22 },
            prep: '8 min',
          },
          {
            moment: 'Pranzo 12:30',
            nom: 'Hamburger di manzo magro e riso basmati',
            description: 'Ferro, zinco e creatina naturale del manzo per le prestazioni in palestra.',
            ingredients: ['180 g di macinato di manzo magro (5% di grassi)', '100 g di riso basmati cotto', '200 g di fagiolini', '1/2 cipolla rossa', '1 cucchiaio di salsa di pomodoro fatta in casa', 'erbe di Provenza'],
            macros: { kcal: 640, proteines: 48, glucides: 54, lipides: 16 },
            prep: '20 min',
          },
          {
            moment: 'Spuntino 16:00',
            nom: 'Shake di recupero post-allenamento',
            description: 'Finestra anabolica: carboidrati rapidi + proteine per ricostruire il muscolo.',
            ingredients: ['1 misurino di whey al cioccolato', '1 banana', '250 ml di latte d’avena', '5 g di creatina monoidrato'],
            macros: { kcal: 380, proteines: 32, glucides: 48, lipides: 6 },
            prep: '2 min',
            tag: 'Essenziale post-allenamento',
          },
          {
            moment: 'Cena 19:30',
            nom: 'Petto di tacchino e verdure al forno',
            description: 'Proteine magre e verdure ricche di micronutrienti per il recupero.',
            ingredients: ['200 g di petto di tacchino', '150 g di zucchine', '100 g di peperoni', '80 g di funghi', '1 cucchiaio di olio d’oliva', 'timo, rosmarino, aglio'],
            macros: { kcal: 420, proteines: 45, glucides: 20, lipides: 16 },
            prep: '25 min',
          },
        ],
      },
    ],
  },
  2: {
    phase: 'Ottimizzazione metabolica',
    objectif: 'Aumentare l’apporto calorico di +200 kcal, ottimizzare la tempistica dei nutrienti',
    calories: 2600,
    jours: [
      {
        nom: 'Lunedì — Giorno Push + Forza',
        repas: [
          {
            moment: 'Colazione 7:00',
            nom: 'Pancake proteici e sciroppo d’acero',
            description: 'Una versione sportiva dei pancake per un’energia ottimale prima di un allenamento pesante.',
            ingredients: ['100 g di farina d’avena', '2 uova', '1 misurino di whey alla vaniglia', '150 ml di latte', '1 cucchiaio di olio di cocco', '15 ml di sciroppo d’acero puro', '100 g di mirtilli'],
            macros: { kcal: 620, proteines: 44, glucides: 72, lipides: 16 },
            prep: '12 min',
            tag: 'Carico di carboidrati ✓',
          },
          {
            moment: 'Pranzo 12:30',
            nom: 'Tartare di tonno e avocado',
            description: 'Acidi grassi omega-3 + proteine di alta qualità per prestazioni e recupero.',
            ingredients: ['200 g di tonno fresco (o al naturale in scatola)', '1 avocado maturo', '1/2 cetriolo', '1 lime', 'salsa di soia leggera', 'zenzero fresco grattugiato', '80 g di riso basmati'],
            macros: { kcal: 580, proteines: 48, glucides: 32, lipides: 26 },
            prep: '10 min',
          },
          {
            moment: 'Spuntino 15:30 (pre-allenamento)',
            nom: 'Gallette di riso e whey',
            description: 'Carboidrati complessi 90 minuti prima dell’allenamento per mantenere stabile la glicemia.',
            ingredients: ['100 g di gallette di riso (pronte)', '1 misurino di whey', '1 banana', '10 g di burro di arachidi naturale'],
            macros: { kcal: 420, proteines: 30, glucides: 56, lipides: 8 },
            prep: '3 min',
            tag: 'Pre-allenamento, 90 min prima',
          },
          {
            moment: 'Cena 19:30',
            nom: 'Costolette d’agnello e patata dolce',
            description: 'Proteine ricche di leucina e glicogeno muscolare per ricostruire dopo l’allenamento.',
            ingredients: ['2 costolette d’agnello (250 g)', '200 g di patata dolce al forno', '150 g di asparagi verdi', '1 cucchiaio di olio d’oliva', 'rosmarino fresco, aglio, fior di sale'],
            macros: { kcal: 720, proteines: 50, glucides: 42, lipides: 34 },
            prep: '30 min',
            tag: 'Pasto di recupero premium',
          },
          {
            moment: 'Prima di dormire 22:00',
            nom: 'Fiocchi di latte e frutta secca',
            description: 'Caseina naturale dei fiocchi di latte per la sintesi proteica notturna.',
            ingredients: ['200 g di fiocchi di latte', '30 g di frutta secca mista', '10 g di semi di zucca', '1 cucchiaino di cannella'],
            macros: { kcal: 340, proteines: 30, glucides: 14, lipides: 18 },
            prep: '2 min',
          },
        ],
      },
      {
        nom: 'Mercoledì — Giorno di riposo attivo',
        repas: [
          {
            moment: 'Colazione 8:00',
            nom: 'Smoothie bowl verde e semi',
            description: 'Micronutrienti, antiossidanti e digestione facile per il giorno di recupero.',
            ingredients: ['150 g di spinaci', '1 banana congelata', '150 ml di latte di cocco', '1 misurino di whey', '2 cucchiai di granola fatta in casa', '10 g di semi di lino', '80 g di kiwi'],
            macros: { kcal: 480, proteines: 34, glucides: 52, lipides: 14 },
            prep: '5 min',
            tag: 'Recupero e detox',
          },
          {
            moment: 'Pranzo 12:30',
            nom: 'Insalata nizzarda al tonno',
            description: 'Un pasto leggero ed equilibrato per i giorni senza allenamento intenso.',
            ingredients: ['150 g di tonno in scatola', '2 uova sode', '100 g di fagiolini', '80 g di pomodori', '50 g di olive', '30 g di insalata mista', '1 cucchiaio di olio d’oliva', 'aceto balsamico'],
            macros: { kcal: 480, proteines: 42, glucides: 18, lipides: 26 },
            prep: '10 min',
          },
          {
            moment: 'Cena 19:00',
            nom: 'Curry di ceci e riso integrale',
            description: 'Legumi ricchi di fibre, magnesio e proteine vegetali per il recupero digestivo.',
            ingredients: ['200 g di ceci', '100 g di riso integrale', '150 ml di latte di cocco', '100 g di spinaci', 'cipolla, aglio, zenzero', 'curcuma, cumino, coriandolo'],
            macros: { kcal: 620, proteines: 24, glucides: 82, lipides: 18 },
            prep: '25 min',
            tag: 'Pasto vegetale antinfiammatorio',
          },
        ],
      },
    ],
  },
  3: {
    phase: 'Prestazione massima',
    objectif: 'Prestazione massima — carico di carboidrati nei giorni di allenamento, leggero deficit negli altri giorni',
    calories: 2800,
    jours: [
      {
        nom: 'Lunedì — Allenamento pesante',
        repas: [
          {
            moment: 'Colazione 7:00',
            nom: 'Bagel integrale con uova e salmone affumicato',
            description: 'Carico di carboidrati mattutino per preparare l’allenamento pesante della giornata.',
            ingredients: ['2 bagel integrali', '3 uova in camicia', '100 g di salmone affumicato', '30 g di formaggio spalmabile light', 'capperi, aneto', 'succo di limone'],
            macros: { kcal: 740, proteines: 52, glucides: 80, lipides: 22 },
            prep: '15 min',
            tag: 'Carico massimo di carboidrati',
          },
          {
            moment: 'Pranzo 12:00',
            nom: 'Macinato di manzo e pasta integrale',
            description: 'Il carburante ideale prima di una seduta di forza: carboidrati complessi e proteine complete.',
            ingredients: ['200 g di macinato di manzo magro (5% di grassi)', '120 g di pasta integrale cotta', '150 g di salsa di pomodoro fatta in casa', '50 g di parmigiano', 'basilico fresco', 'aglio, cipolla'],
            macros: { kcal: 780, proteines: 60, glucides: 72, lipides: 24 },
            prep: '20 min',
          },
          {
            moment: 'Pre-allenamento 16:00',
            nom: 'Banana e burro di arachidi',
            description: 'Carboidrati rapidi + grassi buoni 45 min prima della seduta per un’energia immediata.',
            ingredients: ['2 banane mature', '25 g di burro di arachidi naturale', '1 caffè nero (facoltativo)'],
            macros: { kcal: 300, proteines: 8, glucides: 50, lipides: 10 },
            prep: '1 min',
            tag: '45 min prima dell’allenamento',
          },
          {
            moment: 'Post-allenamento 19:30',
            nom: 'Shake di recupero pro',
            description: 'Ripristina il glicogeno e avvia la sintesi proteica entro 30 min dallo sforzo.',
            ingredients: ['2 misurini di whey isolate al cioccolato', '300 ml di latte parzialmente scremato', '1 banana', '5 g di creatina', '3 g di beta-alanina'],
            macros: { kcal: 480, proteines: 56, glucides: 44, lipides: 8 },
            prep: '2 min',
            tag: 'ESSENZIALE entro 30 min',
          },
          {
            moment: 'Cena 21:00',
            nom: 'Filetto di maiale e risotto di quinoa',
            description: 'Pasto di recupero premium: proteine di alta qualità e carboidrati complessi per la notte.',
            ingredients: ['200 g di filetto di maiale', '100 g di quinoa', '150 g di funghi', '1 scalogno', '50 ml di panna leggera', 'timo, rosmarino'],
            macros: { kcal: 650, proteines: 55, glucides: 48, lipides: 22 },
            prep: '30 min',
            tag: 'Recupero ottimale',
          },
        ],
      },
    ],
  },
};

export default async function NutritionPage() {
  const lang = await getServerLang();
  const c = COPY[lang];
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const createdAt = new Date(user.created_at);
  const now = new Date();
  const diffWeeks = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24 * 7));
  const currentWeek = Math.min(Math.max(diffWeeks + 1, 1), 12);
  const phase = Math.min(Math.ceil(currentWeek / 4), 3) as 1 | 2 | 3;

  const currentPlan = { fr: planNutrition, en: planNutritionEn, it: planNutritionIt }[lang][phase];

  const macroTotaux = { kcal: currentPlan.calories, proteines: Math.round(currentPlan.calories * 0.35 / 4), glucides: Math.round(currentPlan.calories * 0.45 / 4), lipides: Math.round(currentPlan.calories * 0.20 / 9) };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#0a0a0a', backgroundImage: "linear-gradient(rgba(10,10,10,0.92), rgba(10,10,10,0.94)), url('/Regenx-lieu.webp')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed', backgroundRepeat: 'no-repeat' }}>
      <aside className="rx-sidebar" style={{ width: '250px', flexShrink: 0, position: 'fixed', top: 0, left: 0, height: '100vh', borderRight: '1px solid rgba(200,146,42,0.15)', display: 'flex', flexDirection: 'column', zIndex: 40 }}>
<div style={{ padding: '1.75rem 1.5rem', borderBottom: '1px solid rgba(200,146,42,0.12)' }}>
<Link href="/dashboard"><Image src="/logo RengenX.webp" alt="RegenX" width={88} height={88} style={{ objectFit: 'contain' }} /></Link>
</div>
<nav style={{ flex: 1, padding: '1.25rem 0.85rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
{navItems.map(item => (
<Link key={item.href} href={item.href} className={'rx-nav-link' + (item.href === '/dashboard/nutrition' ? ' active' : '')}>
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
          <h1 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>{c.nav['/dashboard/nutrition']}</h1>
          <p style={{ color: 'rgba(255,255,255,0.68)', fontSize: '0.85rem' }}>{currentPlan.phase} — {c.week} {currentWeek}/12</p>
        </div>

        <AiNutritionPlan>
        {/* Macros du jour */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { label: c.calories, value: macroTotaux.kcal + ' kcal', icon: Flame, color: GOLD },
            { label: c.protein, value: macroTotaux.proteines + 'g', icon: Fish, color: '#E8B84B' },
            { label: c.carbs, value: macroTotaux.glucides + 'g', icon: Leaf, color: '#6BCB77' },
            { label: c.fat, value: macroTotaux.lipides + 'g', icon: Droplets, color: '#4DA8FF' },
          ].map((macro, i) => (
            <div key={i} style={{ backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <macro.icon style={{ width: '14px', height: '14px', color: macro.color }} />
                <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.68)' }}>{macro.label}</span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: macro.color, letterSpacing: '-0.02em' }}>{macro.value}</div>
            </div>
          ))}
        </div>

        {/* Objectif phase */}
        <div style={{ background: 'linear-gradient(135deg, rgba(200,146,42,0.08) 0%, rgba(200,146,42,0.02) 100%)', border: '1px solid rgba(200,146,42,0.2)', borderRadius: '14px', padding: '1rem 1.5rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Crown style={{ width: '14px', height: '14px', color: GOLD }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: GOLD }}>{c.phaseGoal} {phase}</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.80)', margin: 0 }}>{currentPlan.objectif}</p>
        </div>

        {/* Plans par jour */}
        {currentPlan.jours.map((jour, jourIdx) => (
          <div key={jourIdx} style={{ marginBottom: '2rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: GOLD, marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(200,146,42,0.15)' }}>
              {jour.nom}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {jour.repas.map((repas, repasIdx) => (
                <div key={repasIdx} style={{ backgroundColor: '#111111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', overflow: 'hidden' }}>
                  <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <Clock style={{ width: '12px', height: '12px', color: 'rgba(200,146,42,0.5)' }} />
                        <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.62)' }}>{repas.moment}</span>
                        {repas.tag && <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '2px 8px', backgroundColor: 'rgba(200,146,42,0.12)', border: '1px solid rgba(200,146,42,0.25)', borderRadius: '2px', color: GOLD, letterSpacing: '0.05em' }}>{repas.tag}</span>}
                      </div>
                      <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem' }}>{repas.nom}</div>
                      <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)', lineHeight: '1.5' }}>{repas.description}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0 }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1rem', fontWeight: 900, color: GOLD }}>{repas.macros.kcal}</div>
                        <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.62)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>kcal</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1rem', fontWeight: 900, color: GOLD_LIGHT }}>{repas.macros.proteines}g</div>
                        <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.62)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>prot.</div>
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: '0.75rem 1.5rem' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', marginBottom: '0.5rem' }}>{c.ingredients}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {repas.ingredients.map((ing, ingIdx) => (
                        <span key={ingIdx} style={{ fontSize: '0.72rem', padding: '3px 8px', backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '2px', color: 'rgba(255,255,255,0.78)' }}>{ing}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.62)' }}>{c.carbs} : <strong style={{ color: '#6BCB77' }}>{repas.macros.glucides}g</strong></span>
                      <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.62)' }}>{c.fat} : <strong style={{ color: '#4DA8FF' }}>{repas.macros.lipides}g</strong></span>
                      <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.62)' }}>{c.prep} : <strong style={{ color: 'rgba(255,255,255,0.78)' }}>{repas.prep}</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        </AiNutritionPlan>
      </main>
    </div>
  );
}
