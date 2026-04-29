# Design System & Component Library

This directory contains reusable UI components built from the extracted visual design system based on the Wotech IT Service template.

## Overview

- **Design System**: `/styles/design-system.css` - Contains all design tokens (colors, typography, spacing, animations)
- **Components**: Reusable React components for common UI patterns
- **Backwards Compatible**: Works alongside existing styles in `globals.css`

## Color Palette

```
Primary Color: #3c72fc (Bright Blue)
Dark Color: #0f0d1d (Very Dark Navy)
Text Primary: #0f0d1d
Text Secondary: #787878 (Medium Gray)
White: #ffffff
Borders: #e5e7eb
Success: #10b981
Error: #ef4444
Warning: #f59e0b
```

## Typography

- **Primary Font**: Inter (headings, UI text)
- **Secondary Font**: Roboto (body text)
- **H1**: 64px | **H2**: 55px | **H3**: 36px | **H4**: 24px | **H5**: 22px | **H6**: 18px
- **Body**: 16px regular, 26px line-height

## Components

### Button

Reusable button component with multiple variants and sizes.

**Variants**:
- `primary` (default) - Blue background (#3c72fc)
- `secondary` - White background with blue border
- `dark` - Dark background (#0f0d1d)
- `ghost` - Transparent background with border

**Sizes**:
- `sm` - Small (12px text, compact padding)
- `md` - Medium/default (14px text)
- `lg` - Large (16px text, larger padding)

**Usage**:
```tsx
import { Button } from '@/components/ui';

<Button variant="primary" size="lg">
  Click Me
</Button>

<Button variant="secondary" disabled>
  Disabled
</Button>

<Button isLoading={loading}>
  {loading ? 'Loading…' : 'Submit'}
</Button>
```

### Input

Text input field with label, validation, and helper text support.

**Props**:
- `label` - Label text
- `required` - Shows required indicator
- `error` - Error message to display
- `helperText` - Helper text below input
- All standard HTML input attributes

**Usage**:
```tsx
import { Input } from '@/components/ui';

<Input
  type="text"
  label="Project Name"
  placeholder="Enter project name"
  required
  error={errors.name}
  helperText="2-50 characters"
/>

<Input
  type="email"
  label="Email Address"
  required
/>
```

### Card

Container component for grouping related content.

**Subcomponents**:
- `Card` - Main container
- `CardHeader` - Header section
- `CardBody` - Content section
- `CardFooter` - Footer with actions

**Usage**:
```tsx
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui';

<Card>
  <CardHeader>
    <h2>Card Title</h2>
  </CardHeader>
  <CardBody>
    <p>Card content goes here</p>
  </CardBody>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

### PageHeader

Page title and description header component.

**Props**:
- `title` - Main page title
- `subtitle` - Optional subtitle/eyebrow text
- `description` - Optional description text
- `children` - Optional additional content

**Usage**:
```tsx
import { PageHeader } from '@/components/ui';

<PageHeader
  subtitle="Getting Started"
  title="Create New Project"
  description="Analyze keywords and build strategic clusters."
/>
```

### ProjectForm

Complete form component for creating new projects. Built with the above components.

**Props**:
- `onSuccess` - Optional callback when project is created

**Usage**:
```tsx
import ProjectForm from '@/components/ProjectForm';

<ProjectForm onSuccess={(projectId) => {
  console.log('Created:', projectId);
}} />
```

## Spacing System

```
xs: 0.5rem (8px)
sm: 1rem (16px)
md: 1.5rem (24px)
lg: 2rem (32px)
xl: 2.5rem (40px)
2xl: 3rem (48px)
3xl: 4rem (64px)
```

## Border Radius

```
sm: 5px
md: 12px
lg: 18px
xl: 24px
full: 999px
```

## CSS Classes Reference

### Utility Classes

```css
.page-header        /* Page header container */
.page-header-title  /* Page title */
.page-header-subtitle /* Page description */
.form-group         /* Form field wrapper */
.form-grid          /* Multi-column form layout */
.form-footer        /* Form actions footer */
.form-message       /* Error/success message */
.section            /* Section container */
.section.light      /* Section with light background */
```

## Form Message Styling

```tsx
/* Success message */
<div className="form-message success">
  Success! Your project has been created.
</div>

/* Error message */
<div className="form-message error">
  Error! Please check your input.
</div>
```

## Responsive Design

- Mobile-first approach
- Breakpoint: 768px
- Forms stack to single column on mobile
- Buttons and text scale responsively

## Accessibility Features

- Semantic HTML elements
- ARIA labels on form inputs
- Error role="alert" for validation messages
- Focus states on all interactive elements
- Color contrast meets WCAG AA standards

## Customization

To customize colors across all components:

1. Edit the CSS variables in `/styles/design-system.css`:
```css
:root {
  --color-primary: #3c72fc;
  --color-primary-dark: #0f0d1d;
  /* ... etc */
}
```

2. All components will automatically update

## Migration Path

To use new components in existing pages:

1. Replace old HTML structure with new components
2. Imports are tree-shakeable
3. Existing classes remain functional
4. No breaking changes to existing functionality

## Files

- `Button.tsx` - Button component
- `Input.tsx` - Input field component
- `Card.tsx` - Card container component
- `PageHeader.tsx` - Page header component
- `index.ts` - Central exports
- `/styles/design-system.css` - Design tokens and base styles
