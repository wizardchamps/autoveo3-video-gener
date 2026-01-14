# Planning Guide

A batch video generation management system for AI Veo 3 that enables users to queue multiple video generation prompts, configure generation parameters, and process them in organized batches with local storage capabilities.

**Experience Qualities**: 
1. **Efficient** - Streamlined workflow for managing multiple video generation tasks without friction, minimizing clicks and maximizing clarity
2. **Professional** - Clean, technical interface that conveys precision and control, appropriate for production video workflows
3. **Transparent** - Clear visibility into batch status, configuration settings, and validation feedback before execution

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
- **Functionality**: Input to specify concurrent batch limit with preview of how prompts will be batched
- **Purpose**: Allow users to control API rate limits and manage system resources
- **Trigger**: User sets number of concurrent batches before processing
- **Progression**: User enters batch limit → system calculates batch groups → displays batch breakdown → user verifies → initiates processing
- **Success criteria**: Correct calculation of batches, clear display of grouping, enforces limits during processing

### Generation Preview & Verification
- **Functionality**: Review panel showing all prompts with their configurations before execution
- **Purpose**: Prevent errors and wasted API calls by allowing final verification
- **Trigger**: User clicks to verify/review before processing
- **Progression**: User completes setup → clicks verify → sees organized list of all videos to generate → reviews settings → confirms or goes back to edit
- **Success criteria**: All prompts displayed with truncation for long text, configuration summary visible, clear edit/proceed actions

### Download Management
- **Functionality**: Automatic download triggering for generated videos with naming convention
- **Purpose**: Save generated videos to local machine with organized file naming
- **Trigger**: Video generation completes successfully
- **Progression**: Video generates → API returns video URL → system triggers download → file saves with prompt-based name
- **Success criteria**: Files download automatically, named meaningfully, future placeholder for cloud storage noted in UI

## Edge Case Handling

- **Empty Prompts**: Ignore blank lines, show warning if all prompts are empty before processing
- **Invalid Token**: Display clear error message if API authentication fails, prompt to update token
- **API Rate Limits**: Gracefully handle rate limit errors, pause batch processing with retry option
- **Long Prompts**: Truncate display but preserve full text, show character count warnings
- **Network Failures**: Display retry options for failed generations, don't block entire batch
- **Concurrent Limit Exceeded**: Validate batch limit input, enforce maximum reasonable concurrent requests

## Design Direction

The design should evoke a **technical command center** feeling - precise, efficient, and professional. Think broadcast control room meets modern developer tools. The interface should feel powerful but not overwhelming, with clear visual hierarchy that guides users through configuration → verification → execution workflow.

## Color Selection

A dark, technical theme with vibrant accent colors for status and actions.

- **Primary Color**: Deep Navy Blue (oklch(0.25 0.04 250)) - Conveys professionalism and technical depth, used for main UI surfaces
- **Secondary Colors**: Slate backgrounds (oklch(0.18 0.01 250)) for panels and cards, creating subtle depth layers
- **Accent Color**: Vibrant Cyan (oklch(0.75 0.15 195)) - High-tech highlight for CTAs, active states, and generation status. Eye-catching without being harsh
- **Destructive/Warning**: Electric Orange (oklch(0.68 0.18 45)) - For errors, warnings, and stop actions
- **Success**: Neon Green (oklch(0.78 0.17 145)) - For completed generations and success states
- **Foreground/Background Pairings**: 
  - Background Navy (oklch(0.25 0.04 250)): Light Cyan text (oklch(0.95 0.01 195)) - Ratio 11.2:1 ✓
  - Slate Panel (oklch(0.18 0.01 250)): Light text (oklch(0.92 0.01 195)) - Ratio 13.5:1 ✓
  - Accent Cyan (oklch(0.75 0.15 195)): Dark Navy text (oklch(0.15 0.04 250)) - Ratio 9.8:1 ✓
  - Warning Orange (oklch(0.68 0.18 45)): White text (oklch(1 0 0)) - Ratio 5.1:1 ✓

## Font Selection

Technical precision with excellent readability for extended configuration sessions.

- **Primary Font**: JetBrains Mono for all text - monospaced font that reinforces technical/command-line aesthetic while maintaining excellent readability
- **Typographic Hierarchy**: 
  - H1 (App Title): JetBrains Mono Bold / 32px / tracking-tight / Uppercase
  - H2 (Section Headers): JetBrains Mono SemiBold / 18px / tracking-wide / Uppercase
  - Body (Form Labels): JetBrains Mono Regular / 14px / normal tracking
  - Input Text: JetBrains Mono Regular / 14px / leading-relaxed
  - Captions (Hints/Counts): JetBrains Mono Regular / 12px / text-muted-foreground

## Animations

Animations should reinforce the technical, responsive nature of the system - quick, precise, and purposeful.

- **State Changes**: 150ms snappy transitions on button states, form focus, and panel expansions
- **Batch Progress**: Smooth progress bar animations with slight elastic easing for completion
- **Success/Error Feedback**: Brief scale-up pulse (1.05x) on status badges when states change
- **List Items**: Subtle stagger (50ms offset) when rendering prompt lists in verification view
- **Token Visibility Toggle**: Smooth 200ms character fade transition when revealing/hiding token

## Component Selection

- **Components**: 
  - Input for token field with Button for visibility toggle (eye icon)
  - Textarea for batch prompt input with custom character counter
  - Card components for configuration panels with clear visual separation
  - Select dropdowns for aspect ratio and style presets
  - Slider for duration/delay controls with numeric input override
  - Switch for boolean options (upscaling, auto-download)
  - Badge components for status indicators (queued, processing, complete, error)
  - Dialog for verification preview before batch processing
  - Progress for batch completion tracking
  - Separator for visual section breaks
  - Alert for warnings and validation messages
  - ScrollArea for long prompt lists

- **Customizations**: 
  - Custom prompt counter component showing "X prompts | Y lines"
  - Batch visualizer showing how prompts split into concurrent groups
  - Video preview card component for verification list
  - Status timeline showing batch progress with individual video states

- **States**: 
  - Inputs: Subtle glow on focus using ring-accent
  - Buttons: Primary (filled accent), Secondary (outline), Destructive (filled warning orange)
  - Disabled states: 50% opacity with cursor-not-allowed
  - Processing states: Animated gradient border on active cards

- **Icon Selection**: 
  - Key icon for token management
  - Film icon for video generation
  - List icon for batch management
  - Play icon for start generation
  - CloudArrowDown for future cloud storage
  - CheckCircle for completed items
  - Warning for validation errors
  - Eye/EyeSlash for token visibility

- **Spacing**: 
  - Page padding: p-6 on mobile, p-8 on desktop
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
