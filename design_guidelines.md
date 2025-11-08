# Language Learning Meal Planner - Design Guidelines

## Design Approach

**Reference-Based Hybrid Approach**: Drawing inspiration from HelloFresh (meal planning), Tasty (recipe discovery), and Duolingo (language learning mechanics) to create an engaging, educational meal planning experience.

**Core Principles**:
- Visual recipe discovery with prominent food imagery
- Clean, scannable organization for meal planning and shopping lists
- Playful language learning elements integrated throughout
- Clear information hierarchy prioritizing recipes, ingredients, and vocabulary

---

## Typography System

**Font Families**:
- Primary: Inter (interface, body text, lists)
- Accent: Merriweather (recipe titles, featured content)

**Hierarchy**:
- Hero Headlines: text-4xl to text-6xl, font-bold (Merriweather)
- Section Headers: text-2xl to text-3xl, font-semibold (Inter)
- Recipe Titles: text-xl, font-semibold (Merriweather)
- Body Text: text-base, font-normal (Inter)
- Ingredient Lists: text-sm, font-medium (Inter)
- Language Translations: text-sm, italic (Inter)
- Micro-text (servings, time): text-xs, font-medium (Inter)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 24 (p-2, gap-4, mb-6, py-8, etc.)

**Container Strategy**:
- Full-width app: max-w-7xl mx-auto px-4
- Content sections: max-w-6xl
- Reading content (instructions): max-w-prose

**Grid Patterns**:
- Recipe cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3, gap-6
- Meal planner calendar: grid-cols-7 (desktop), stack vertically (mobile)
- Shopping list categories: grid-cols-1 md:grid-cols-2, gap-4

---

## Component Library

### Navigation
**Top Navigation Bar**: Fixed header with logo, primary nav links (Discover, Meal Plan, Shopping List, My Preferences), language selector dropdown, and user profile. Include search bar for recipe discovery. Height: h-16.

### Hero Section
**Recipe Discovery Hero**: Large banner (h-96) featuring high-quality food photography with overlay gradient. Centered content includes main headline, subtitle explaining the language learning approach, AI-powered search input, and quick filter pills (cuisine type, difficulty level). Use backdrop-blur for buttons.

### Recipe Cards
**Standard Card**: Rounded corners (rounded-xl), shadow-md, overflow-hidden. Structure:
- Image: aspect-video, object-cover
- Content padding: p-4
- Recipe name in target language (text-lg, font-semibold) with native translation below (text-sm, italic)
- Meta row: cooking time icon + text, difficulty level, dietary tags
- Language vocabulary count badge
- "Add to Plan" button

### Meal Planner Calendar
**Weekly View**: 7-column grid on desktop, scrollable on mobile. Each day slot includes:
- Date header (text-sm, font-semibold)
- Meal dropzones (breakfast, lunch, dinner) with dotted borders when empty
- Mini recipe previews when populated (small thumbnail, truncated title)
- Drag-and-drop indicators
- "Generate AI Suggestions" button per day

### Shopping List
**Organized List View**: Grouped by category (Produce, Proteins, Dairy, etc.). Each category:
- Category header with collapse/expand icon (text-base, font-semibold)
- Checkbox items with ingredient name (text-sm) and quantity
- Target language translation shown on hover or below in lighter text
- "Check all" option per category
- Export/Print buttons at top

### AI Suggestion Panel
**Slide-out Drawer**: Opens from right side (w-96 on desktop, full-width mobile). Contains:
- Header: "AI Recommendations" with close button
- Filters: cuisine preference, dietary restrictions, ingredient availability
- Generated recipe cards (compact version)
- "Why this suggestion?" explanatory text
- "Add to Plan" quick actions

### Language Learning Elements
**Vocabulary Cards**: Small badge-style elements (px-3 py-1, rounded-full, text-xs) showing words in target language with pronunciation guide. Hover reveals translation.

**Progress Indicators**: Show vocabulary learned count, recipes tried, cultural cuisines explored. Use circular progress rings.

### Dietary Preferences Panel
**Settings Section**: Multi-select checkboxes for restrictions (vegetarian, vegan, gluten-free, dairy-free, nut allergies). Include calorie target slider and serving size selector. Save button at bottom.

### Recipe Detail View
**Full-Page Layout**: 
- Large hero image (h-80)
- Two-column layout: Left (ingredients list with checkboxes, equipment needed), Right (step-by-step instructions with numbers)
- Language toggle switch at top (Show in [Target Language])
- Nutritional information cards grid (4 columns)
- "Add to Meal Plan" and "Add to Shopping List" sticky footer buttons
- User notes section at bottom

---

## Images

**Hero Section**: High-quality food photography featuring colorful, appetizing meals from various cuisines. Should feel authentic and cultural, not stock photo generic. Aspect ratio 21:9, minimum 1920px wide.

**Recipe Cards**: Vertical food photos (aspect-video), professionally styled showing finished dish. Bright, well-lit, making food look appetizing.

**Category Icons**: Use Heroicons for meal planning icons (calendar, shopping cart, utensils, globe for languages).

---

## Interaction Patterns

**Drag & Drop**: Visual feedback with lifted shadow and slight rotation on drag. Drop zones highlight with dashed border animation.

**Loading States**: Skeleton screens for recipe cards, shimmer effect for AI generation.

**Microinteractions**: Checkbox animations, ingredient strikethrough on shopping list completion, vocabulary badge pulse on new word.

**Responsive Behavior**: 
- Desktop: Full calendar grid, side-by-side layouts
- Tablet: 2-column recipe grids, simplified calendar
- Mobile: Single column, bottom sheet for filters, hamburger menu