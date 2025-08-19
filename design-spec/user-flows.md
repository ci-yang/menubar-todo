# User Flow Documentation
## macOS Menu Bar To-Do List Application

This document outlines the key user flows and interaction patterns for the To-Do List application, providing a clear understanding of how users navigate and accomplish tasks within the app.

---

## Core User Flows

### 1. Quick Task Addition from Menu Bar
**Goal**: Add a new task without opening the main window

```mermaid
graph LR
    A[User clicks Menu Bar icon] --> B[Popover opens]
    B --> C[User types in quick add field]
    C --> D[Press Enter]
    D --> E[Task added to Today view]
    E --> F[Confirmation feedback]
    F --> G[Continue using popover or click outside to close]
```

**Steps**:
1. Click the Menu Bar icon to open popover (320×480px)
2. Focus automatically moves to quick add input field
3. Type task title
4. Press Enter to add task with today's date
5. Task appears in the list with visual confirmation
6. Continue adding tasks or click outside to close

**Time to Complete**: ~5 seconds

---

### 2. Completing Tasks
**Goal**: Mark tasks as complete from the popover

```mermaid
graph LR
    A[Open Menu Bar popover] --> B[View task list]
    B --> C[Click checkbox next to task]
    C --> D[Task marked complete]
    D --> E[Visual feedback - strikethrough and green check]
    E --> F[Task moves to completed section]
```

**Steps**:
1. Click Menu Bar icon to open popover
2. Locate task in Daily/Weekly/Monthly view
3. Click the circular checkbox beside the task
4. Checkbox fills with green checkmark
5. Task text gets strikethrough styling
6. Completed count updates in real-time

**Time to Complete**: ~2 seconds per task

---

### 3. Switching Between Views
**Goal**: Navigate between Daily, Weekly, and Monthly views

```mermaid
graph LR
    A[Popover open] --> B[Current view displayed]
    B --> C[Click segmented control]
    C --> D[View animates to new content]
    D --> E[Tasks filtered by time period]
```

**View Definitions**:
- **Daily**: Today's tasks + overdue items
- **Weekly**: Current week's tasks (Mon-Sun)
- **Monthly**: Current month's recurring tasks

**Keyboard Shortcuts**:
- `Tab` - Navigate between views
- `1/2/3` - Jump to Daily/Weekly/Monthly

---

### 4. Adding Detailed Task from Main Window
**Goal**: Create a task with full details (date, repeat, category, notes)

```mermaid
graph LR
    A[Click 'Manage Todos' in popover] --> B[Main window opens]
    B --> C[Click 'Add Task' button]
    C --> D[Modal dialog appears]
    D --> E[Fill in task details]
    E --> F[Set date/time]
    F --> G[Choose repeat option]
    G --> H[Select category]
    H --> I[Add notes]
    I --> J[Click Save]
    J --> K[Task added to list]
    K --> L[Modal closes]
```

**Required Fields**:
- Task title
- Due date

**Optional Fields**:
- Due time
- Repeat (None/Daily/Weekly/Monthly)
- Category (Work/Personal/Shopping/Health)
- Notes

**Time to Complete**: ~30-45 seconds

---

### 5. Editing Existing Tasks
**Goal**: Modify task details

```mermaid
graph LR
    A[Open main window] --> B[Locate task in list]
    B --> C[Hover over task]
    C --> D[Edit icon appears]
    D --> E[Click edit icon]
    E --> F[Edit modal opens with current data]
    F --> G[Modify fields]
    G --> H[Save changes]
    H --> I[Task updated in list]
```

**Editable Fields**:
- All task properties can be modified
- Changes reflect immediately in all views
- Maintains task completion status

---

### 6. Filtering and Searching Tasks
**Goal**: Find specific tasks quickly

```mermaid
graph LR
    A[Open main window] --> B{Choose method}
    B --> C[Use sidebar filters]
    B --> D[Use search bar]
    B --> E[Use dropdown filter]
    C --> F[Tasks filtered by category/time]
    D --> G[Real-time search results]
    E --> H[Quick filter applied]
    F --> I[View updated tasks]
    G --> I
    H --> I
```

**Filter Options**:
- **Sidebar**: All, Today, This Week, Overdue, Completed
- **Categories**: Work, Personal, Shopping, Health
- **Search**: Live filtering by task title
- **Sort**: By date, title, or priority

---

### 7. Managing Recurring Tasks
**Goal**: Set up tasks that repeat automatically

```mermaid
graph LR
    A[Create/Edit task] --> B[Select repeat option]
    B --> C{Frequency}
    C --> D[Daily]
    C --> E[Weekly]
    C --> F[Monthly]
    D --> G[Task regenerates each day]
    E --> H[Task regenerates each week]
    F --> I[Task regenerates each month]
```

**Behavior**:
- Completing a recurring task creates the next occurrence
- Original task moves to completed
- New instance appears with updated date
- Maintains all original properties

---

### 8. Bulk Task Management
**Goal**: Perform actions on multiple tasks

```mermaid
graph LR
    A[Main window open] --> B[Select multiple tasks]
    B --> C[Batch action toolbar appears]
    C --> D{Choose action}
    D --> E[Mark all complete]
    D --> F[Delete selected]
    D --> G[Change category]
    E --> H[Tasks updated]
    F --> H
    G --> H
```

**Available Actions**:
- Complete all selected
- Delete selected
- Move to category
- Change due date

---

## User Journey Maps

### New User Onboarding
```
1. First Launch → Menu Bar icon appears
2. Click icon → Popover opens with welcome message
3. Quick tour highlights key features
4. User adds first task via quick add
5. Explores views and settings
6. Opens main window for advanced features
```

### Daily Workflow
```
Morning:
1. Click Menu Bar → View today's tasks
2. Review overdue items
3. Add new tasks for the day
4. Close popover

Throughout Day:
1. Quick glance at Menu Bar popover
2. Check off completed tasks
3. Add urgent tasks via quick add

Evening:
1. Open main window
2. Review completed tasks
3. Plan tomorrow's tasks
4. Set recurring tasks for routine items
```

### Weekly Planning Session
```
1. Open main window
2. Switch to Week view
3. Review upcoming tasks
4. Add tasks for each day
5. Set priorities and categories
6. Adjust recurring task schedules
7. Clear completed tasks from previous week
```

---

## Interaction Patterns

### Click Targets
- **Minimum size**: 44×44px for touch targets
- **Checkbox size**: 20×20px with 44×44px hit area
- **Button padding**: 8px vertical, 16px horizontal

### Feedback Mechanisms
- **Visual**: Color changes, animations, icons
- **Temporal**: 200ms transitions, immediate response
- **Textual**: Success messages, empty states

### Keyboard Navigation
- **Tab**: Navigate between elements
- **Space**: Toggle checkboxes
- **Enter**: Submit forms, add tasks
- **Escape**: Close modals, cancel actions
- **Cmd+N**: New task
- **Cmd+F**: Search
- **Cmd+,**: Preferences

### Error Handling
- **Inline validation**: Real-time field validation
- **Error messages**: Clear, actionable text
- **Recovery**: Undo actions, restore deleted items
- **Prevention**: Confirmation dialogs for destructive actions

---

## Accessibility Flows

### Screen Reader Navigation
1. Menu Bar icon announced as "To-Do List, button"
2. Popover content read in logical order
3. Task completion announced: "Task marked complete"
4. View changes announced: "Switched to Weekly view"

### Keyboard-Only Navigation
1. Full keyboard access to all features
2. Visible focus indicators
3. Logical tab order
4. Keyboard shortcuts for common actions

### Reduced Motion
1. Instant view switches (no animation)
2. Simple fade transitions
3. No parallax or complex animations

---

## Performance Targets

### Response Times
- **Menu Bar click**: < 200ms to open
- **View switch**: < 100ms
- **Task completion**: Instant visual feedback
- **Search**: < 50ms per keystroke
- **Main window open**: < 500ms

### Memory Usage
- **Idle state**: < 20MB
- **Active popover**: < 30MB
- **Main window**: < 50MB
- **Maximum tasks**: 10,000+ without performance degradation

---

## Edge Cases and Error States

### Empty States
- **No tasks**: "No tasks for today. Add your first task!"
- **Search no results**: "No tasks match your search"
- **Completed all**: "All done! Great job!"

### Offline Behavior
- All features work offline
- Data stored locally
- Optional cloud sync when online

### Data Conflicts
- Last edit wins for sync conflicts
- Manual conflict resolution option
- Version history for recovery

---

## Success Metrics

### Task Completion
- **Target**: 80% of added tasks completed
- **Measure**: Completion rate by day/week/month

### Engagement
- **Target**: 5+ Menu Bar opens per day
- **Measure**: Average daily active time

### Efficiency
- **Target**: < 10 seconds to add task
- **Measure**: Time from open to task created

### Retention
- **Target**: 70% weekly active users
- **Measure**: 7-day rolling active users

---

## Version History
- **v1.0** - Initial user flow documentation
- Last updated: August 2025