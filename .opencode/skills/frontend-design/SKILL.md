---
name: frontend-design
description: Design conventions for ProspectAI project. Use when building UI components, pages, or making visual changes to ensure uniform style across the application.
---

# ProspectAI Design System

React 19 + Vite + Tailwind v4. All conventions below are mandatory for UI consistency.

## Palette

- **Primary**: `violet` (`violet-600` bg, `violet-700` hover). NOT indigo.
- **Neutral**: `slate` (`slate-50` bg, `slate-900` text, `slate-200` borders). NOT gray.
- **Gradient accent**: `linear-gradient(to right, #7c3aed, #2563eb)` — logo badge, branded accents.
- **Semantic**: `emerald` (success/connected), `amber` (warning), `rose` (error/danger), `blue` (info).

## Typography

- **Font**: Inter via Google Fonts (`@import url(...)`) — single font family.
- **Scale**: headings `text-2xl font-bold text-slate-900`, body `text-sm`, labels `text-xs`.
- **Dark bg**: `text-white` / `text-slate-400` on sidebar.

## Icons

- **ONLY** `lucide-react`. No inline SVG, no emoji, no other library.
- Spacing: `gap-1.5` between icon and text in buttons/flex containers.
- Size: `w-4 h-4` for inline, `w-5 h-5` for nav items.

## Components

### Button
`inline-flex items-center justify-center gap-1.5 font-medium rounded-lg transition-all duration-200 active:scale-[0.97]`
- `primary`: `bg-violet-600 text-white hover:bg-violet-700`
- `secondary`: `bg-white text-slate-700 border border-slate-300 hover:bg-slate-50`
- `danger`: `bg-rose-600 text-white hover:bg-rose-700`

### Modal
`backdrop-blur-sm` + `animate-fade-in`. Button bar: `flex justify-end gap-3 pt-2`. Cancel on LEFT, action on RIGHT.

### StatusBadge
Dot indicator (`w-1.5 h-1.5 rounded-full`) + semantic color.

### Toasts
Fixed overlay, lucide icon per type, `animate-slide-in`.

### LoadingSpinner
`border-t-violet-600` for spinner arc.

### Empty States
Lucide icon (`text-slate-300`) + text (`text-slate-500`).

## Layout

- **MainLayout**: Sidebar `w-64 bg-slate-900` + `flex-1 overflow-y-auto`. Content: `p-6 lg:p-8 max-w-7xl mx-auto`.
- **Sidebar**: `bg-slate-900`, nav `rounded-lg hover:bg-slate-800/50`, active `bg-slate-800 text-white`.
- **AuthLayout**: `bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900`, glass card `bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8`, max-w-md.

## Forms & Inputs

- Inputs: `rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow`.
- Cards: `bg-white rounded-xl shadow-sm border border-slate-200 p-6`.
- Section headers: flex with violet bullet (`w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0`).

## Chat

- Outbound bubbles: `bg-gradient-to-br from-violet-600 to-violet-700 text-white rounded-2xl rounded-br-sm`.
- Inbound bubbles: `bg-slate-100 text-slate-900 rounded-2xl rounded-bl-sm`.
- Max-width: `max-w-[70%]`.

## Animations

```css
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes slideIn {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
```

## Scrollbar

```css
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
```
