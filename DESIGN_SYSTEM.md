# Design System Implementation Guide

## Overview

This document outlines the newly implemented design system for the MVP SEO Tool application, extracted from the Wotech IT Service template. The system provides a cohesive, maintainable approach to UI development with reusable components and consistent styling.

## What Was Created

### 1. Design System (`/styles/design-system.css`)
A comprehensive CSS file containing:
- **Color tokens** - Primary, secondary, semantic colors
- **Typography** - Font families, sizes, weights, line heights
- **Spacing system** - Consistent margin/padding scale
- **Border radius** - Standardized corner roundness
- **Component base styles** - Buttons, inputs, cards, forms
- **Responsive design** - Mobile-first approach with breakpoints

### 2. React Components (`/components/ui/`)
Reusable, type-safe components:
- **Button** - Multiple variants (primary, secondary, dark, ghost) and sizes
- **Input** - Form input with label, validation, helper text
- **Card** - Container with header, body, footer sections
- **PageHeader** - Consistent page title and description layout

### 3. Composite Component (`/components/ProjectForm.tsx`)
Refactored form component using all new UI components, demonstrating best practices.

### 4. Updated Pages
- `/app/projects/new/page.tsx` - Now uses PageHeader + ProjectForm components

## Design Tokens

### Colors
```
Primary Blue:     #3c72fc  (interactive elements)
Dark Navy:        #0f0d1d  (backgrounds, text)
Light Primary:    rgba(60, 114, 252, 0.1)
Text Primary:     #0f0d1d
Text Secondary:   #787878
White:            #ffffff
Borders:          #e5e7eb
Success:          #10b981
Error:            #ef4444
Warning:          #f59e0b
```

### Typography
- **Primary**: Inter (headings, UI elements)
- **Secondary**: Roboto (body text)
- **Sizes**: 16px (body) → 64px (H1)
- **Line Height**: 1.6 (body), 1.3 (headings)

### Spacing Scale
```
xs: 0.5rem   (8px)
sm: 1rem     (16px)
md: 1.5rem   (24px)
lg: 2rem     (32px)
xl: 2.5rem   (40px)
2xl: 3rem    (48px)
3xl: 4rem    (64px)
```

## Component Usage Examples

### Button Component
```tsx
import { Button } from '@/components/ui';

// Primary variant (default)
<Button variant="primary" size="lg" onClick={handleClick}>
  Submit
</Button>

// Secondary variant
<Button variant="secondary">
  Cancel
</Button>

// With loading state
<Button isLoading={loading} disabled={loading}>
  {loading ? 'Saving...' : 'Save'}
</Button>

// Ghost variant (outline only)
<Button variant="ghost">
  Learn More
</Button>
```

### Input Component
```tsx
import { Input } from '@/components/ui';

// Basic input
<Input 
  label="Email Address"
  type="email"
  placeholder="you@example.com"
  required
/>

// With validation
<Input
  label="Project Name"
  value={name}
  onChange={(e) => setName(e.target.value)}
  error={errors.name}
  helperText="2-50 characters"
  required
/>

// Disabled state
<Input 
  label="Disabled Field"
  disabled
/>
```

### Card Component
```tsx
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui';

<Card>
  <CardHeader>
    <h2>Card Title</h2>
  </CardHeader>
  <CardBody>
    <p>Main content goes here</p>
  </CardBody>
  <CardFooter>
    <Button variant="primary">Action</Button>
  </CardFooter>
</Card>
```

### PageHeader Component
```tsx
import { PageHeader } from '@/components/ui';

<PageHeader
  subtitle="Getting Started"
  title="Create New Project"
  description="Analyze keywords and build strategic clusters for your content strategy."
/>
```

### ProjectForm Component
```tsx
import { ProjectForm } from '@/components';

// With automatic redirect
<ProjectForm />

// With custom callback
<ProjectForm onSuccess={(projectId) => {
  console.log('Created project:', projectId);
  // Custom handling
}} />
```

## CSS Classes Available

### Layout
```
.page-shell          - Main page container (max-width: 980px)
.page-header         - Header section
.section             - Section container with padding
.section.light       - Light background section
.card                - Card container
.form-grid           - Multi-column form layout
.form-grid.single    - Single-column form layout
```

### Form
```
.form-group          - Form field wrapper
.form-footer         - Form actions footer
.form-message        - Success/error message
.form-message.success
.form-message.error
.form-helper-text    - Helper text below input
```

### Typography
```
.page-header-title   - Main page title
.page-header-subtitle - Description text
.eyebrow             - Tagline/subtitle
```

## Responsive Behavior

### Mobile (< 768px)
- Single column layouts
- Buttons expand to full width
- Text sizes scale down appropriately
- Forms stack vertically
- Padding adjusts for mobile

### Desktop (768px+)
- Multi-column support
- Buttons inline with siblings
- Fixed typography sizes
- Optimized spacing and layout

## Migration from Old Components

### Before (Old NewProjectForm)
```tsx
<div className="panel-card">
  <h1>Create a new project</h1>
  <p>Start with your seed topic...</p>
  <form className="auth-form">
    <label>
      Project name
      <input required />
    </label>
    <button className="button primary">Create project</button>
  </form>
</div>
```

### After (New ProjectForm with Components)
```tsx
<PageHeader
  title="Create New Project"
  description="Analyze keywords and build strategic clusters."
/>
<ProjectForm />
```

**Benefits:**
- Cleaner, more semantic HTML
- Consistent styling across the app
- Easier to maintain and update
- Better accessibility
- Type-safe with TypeScript

## File Structure

```
components/
├── ui/
│   ├── Button.tsx           # Button component
│   ├── Input.tsx            # Input field component
│   ├── Card.tsx             # Card container component
│   ├── PageHeader.tsx       # Page header component
│   ├── index.ts             # Central exports
│   └── README.md            # Component documentation
├── ProjectForm.tsx          # Composite form component
├── NewProjectForm.tsx       # Legacy (for backwards compat)
└── index.ts                 # Component re-exports

styles/
└── design-system.css        # Design tokens and base styles

app/
├── globals.css              # Global styles (imports design system)
└── projects/new/page.tsx    # Uses PageHeader + ProjectForm
```

## Adding New Components

To create a new component that follows this design system:

1. **Create the component file** in `/components/ui/`:
```tsx
export const MyComponent: React.FC<Props> = ({ ... }) => {
  return <div className="my-component">...</div>;
};
```

2. **Export from index.ts**:
```tsx
export { MyComponent } from './MyComponent';
```

3. **Use in your pages**:
```tsx
import { MyComponent } from '@/components/ui';
```

4. **Add CSS to design-system.css** if needed

## Styling Best Practices

1. **Use CSS variables** for colors, spacing:
   ```css
   color: var(--color-primary);
   padding: var(--space-lg);
   border-radius: var(--radius-md);
   ```

2. **BEM naming convention** for custom classes:
   ```css
   .my-component { }
   .my-component__header { }
   .my-component__header--active { }
   ```

3. **Responsive-first**:
   ```css
   /* Mobile first */
   .card { padding: var(--space-md); }
   
   /* Desktop */
   @media (min-width: 768px) {
     .card { padding: var(--space-xl); }
   }
   ```

4. **Accessibility**:
   - Use semantic HTML
   - Include focus states
   - Maintain color contrast
   - Add aria-labels where needed

## Backwards Compatibility

The old CSS classes and components still work:
- `.button.primary` - Old button styling
- `.panel-card` - Old card styling
- `NewProjectForm` - Old form component

This allows for gradual migration without breaking changes.

## Next Steps for Enhancement

### Phase 2: Additional Components
- Navbar/Header component
- Footer component
- Navigation/Breadcrumbs
- Modal/Dialog
- Dropdown/Select
- Tabs component
- Accordion component

### Phase 3: Advanced Features
- Dark mode support
- Animation library
- Loading states/skeletons
- Toast notifications
- Tooltip component

### Phase 4: Documentation
- Storybook setup
- Design tokens documentation
- Component showcase
- Accessibility audit
- Performance optimization

## Performance Considerations

- **CSS Variables**: Supported in all modern browsers
- **Transitions**: Set to 0.3s for smooth but quick feedback
- **Bundle Size**: Design system CSS is ~8KB (gzipped ~2KB)
- **Tree Shakeable**: Unused components don't increase bundle

## Troubleshooting

### Components not showing correct styles?
1. Verify `/styles/design-system.css` is imported in `app/globals.css`
2. Check browser DevTools to see applied classes
3. Ensure design-system.css loads before component-specific styles

### Form messages not displaying?
1. Check that element has correct class: `form-message success` or `form-message error`
2. Verify message text is provided
3. Check parent form styles aren't overriding

### Button styling looks wrong?
1. Verify using correct variant prop
2. Check for conflicting global styles
3. Inspect in DevTools to see applied classes

## Support & Questions

For component-specific questions, refer to:
- `/components/ui/README.md` - Detailed component documentation
- Individual component JSDoc comments
- Design system CSS variables and sections

For design system updates, modify `/styles/design-system.css` and all components will automatically reflect changes.
