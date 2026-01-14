# Planning Guide

**Experience Qualities**: 

**Experience Qualities**: 
  - This is a configuration and management interface with multiple input fields, batch processing logic, validation, and local storage - not qu
## Essential Features
### Token Management

**Complexity Level**: Light Application (multiple features with basic state)
  - This is a configuration and management interface with multiple input fields, batch processing logic, validation, and local storage - not quite a single-purpose tool but not requiring complex multi-view navigation or advanced state management.

## Essential Features

### Token Management
- **Functionality**: Secure input field to store API authentication token with visibility toggle
- **Purpose**: Enable API authentication for Veo 3 service without hardcoding credentials
- **Trigger**: User accesses settings or initial setup
- **Progression**: User clicks token field → enters token → toggles visibility if needed → saves → confirmation feedback
- **Success criteria**: Token persists in localStorage, can be retrieved for API calls, and can be updated/cleared

### Batch Prompt Input
- **Functionality**: Large textarea that accepts multiple prompts separated by line breaks, with real-time line count and validation
- **Purpose**: Allow users to prepare multiple video generation requests efficiently
- **Trigger**: User begins entering prompts in main input area
- **Progression**: User pastes/types prompts → line breaks auto-create batch items → live counter updates → validation indicators show valid/invalid lines
- **Success criteria**: Each line break creates a distinct prompt, empty lines ignored, character limits enforced per prompt, visual feedback on prompt count

### Video Configuration Panel
- **Functionality**: Form controls for aspect ratio, style/quality settings, duration, upscaling options, and delay parameters
- **Purpose**: Provide fine-grained control over video generation parameters matching Veo 3 capabilities
- **Trigger**: User needs to configure generation parameters
- **Progression**: User selects aspect ratio → chooses style → sets duration → configures speed/delay → enables upscaling
- **Success criteria**: All settings persist, sensible defaults provided, changes reflected in preview/verification

### Batch Processing Control

- **Secondary Colors**: Slate backgrounds (oklch(0.18 0.01 250)) for panels and c
- **Destructive/Warning**: Electric Orange (oklch(0.68 0.18 45)) - For 
- **Foreground/Background Pairings**: 
  - Slate Panel (oklch(0.18 0.01 250)): Light text (oklch(0.92 0.01 195)) - Ratio 13.5:1 ✓

## Font Selection
Technical precision with excellent readability for extended configuration sessions.
- **Primary Font**: JetBrains Mono for all text - monospaced font that reinforces
  - H1 (App Title): JetBrains Mono Bold / 32px / tracking-tig
  - Body (Form Labels): JetBrains Mono Regular / 14px / normal tracking
  - Captions (Hints/Counts): JetBrains Mono Regular / 12px / text-muted-foreground

Animations should reinf
- **State Changes**: 150ms snappy transitions on button states, form focus, and panel expansio
- **Success/Error Feedback**: Brief scale-up pulse (1.05x) on status badges when
- **Token Visibility Toggle**: Smooth 200ms character 
## Component Selection
- **Components**: 

  - Select dropdowns 

  - Dialog for verification preview before batch processing
  - Separator for visual section breaks
  - ScrollArea for long prompt lists
- **Customizations**: 
  - Batch visualizer showing how prompts split into concurrent groups
  - Status timeline showing batch progress with individual video states

  - Buttons: Primar

- **Icon Selection**: 

  - Play icon for 

  - Eye/EyeSlash for token visibility

  - Section gaps: gap-6 between major sections
  - Card padding: p-6 for content cards

  - Single column layout with full-width cards
  - Collapsible configuration panels to save vertical space
- **Foreground/Background Pairings**: 

  - Slate Panel (oklch(0.18 0.01 250)): Light text (oklch(0.92 0.01 195)) - Ratio 13.5:1 ✓



## Font Selection

Technical precision with excellent readability for extended configuration sessions.





  - Body (Form Labels): JetBrains Mono Regular / 14px / normal tracking

  - Captions (Hints/Counts): JetBrains Mono Regular / 12px / text-muted-foreground











## Component Selection

- **Components**: 







  - Dialog for verification preview before batch processing

  - Separator for visual section breaks

  - ScrollArea for long prompt lists

- **Customizations**: 

  - Batch visualizer showing how prompts split into concurrent groups

  - Status timeline showing batch progress with individual video states







- **Icon Selection**: 







  - Eye/EyeSlash for token visibility



  - Section gaps: gap-6 between major sections
  - Form field gaps: gap-4 within forms
  - Card padding: p-6 for content cards
  - Inline element gaps: gap-2 for buttons/badges in rows

- **Mobile**: 
  - Single column layout with full-width cards
  - Sticky header with app title and token status
  - Collapsible configuration panels to save vertical space
  - Bottom sheet for verification preview instead of centered dialog
  - Larger touch targets (min 44px) for all interactive elements
  - Simplified batch visualizer showing only key metrics on small screens
