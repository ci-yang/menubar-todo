# CLAUDE.md - AI Assistant Instructions

See @README.md for project overview and @package.json for available npm commands for this project.

## Project Context

This is a macOS Menu Bar application for managing To Do items, built with Electron, TypeScript, and React.

## AI Assistant Guidelines

### For UI/UX Design Agents

When working on UI/UX design for this project:

1. **Output Location**: Save all design deliverables to `/design-spec/`
   - Wireframes → `/design-spec/wireframes/`
   - Design system → Design specifications are integrated into `/specs/user-stories/` files
   - User flows → `/design-spec/user-flows.md`
   - Visual mockups → `/design-spec/mockups/`

2. **Design Requirements**:
   - Follow Apple Human Interface Guidelines
   - Design for Menu Bar popover (320x480px)
   - Support both light and dark modes
   - Create native macOS-feeling interfaces

3. **Key Design Elements**:
   - Menu Bar icon (with light/dark variants)
   - Popover window layout
   - Daily/Weekly/Monthly view designs
   - Task item component
   - Main application window
   - Empty states and loading states

4. **Design Deliverables Checklist**:
   - [ ] Menu Bar icon designs (16x16, 32x32, @2x variants)
   - [ ] Popover wireframes for all three views
   - [ ] Task item states (normal, hover, completed)
   - [ ] Main window layout for adding tasks
   - [ ] Color palette and typography guide
   - [ ] Spacing and component guidelines

### For Developer Agents

When implementing features:

1. **Pre-Development**:
   - Always check `/design-spec/` for latest designs before implementing
   - Read the data model in @README.md
   - Review the project structure

2. **Development Guidelines**:
   - Use TypeScript with strict mode
   - Follow the existing component structure
   - Implement features in priority order (see User Stories in README)
   - Use Electron security best practices
   - Keep components small and focused

3. **Code Style**:
   - Use functional React components with hooks
   - Implement proper TypeScript types
   - Follow ESLint and Prettier configurations
   - Write meaningful commit messages

4. **Testing Requirements**:
   - Write unit tests for new components
   - Add integration tests for IPC communication
   - Ensure E2E tests pass before marking complete

### For Testing Agents

1. **Test Coverage Areas**:
   - Menu Bar functionality
   - Task CRUD operations
   - View switching logic
   - Data persistence
   - Memory usage and performance

2. **Test Files Location**:
   - Unit tests: `src/**/__tests__/`
   - Integration tests: `tests/integration/`
   - E2E tests: `tests/e2e/`

### For Documentation Agents

1. **Documentation Updates**:
   - Update README.md for new features
   - Add JSDoc comments for complex functions
   - Update design-spec documents as needed
   - Keep CHANGELOG.md current

## Communication Between AI Agents

### Design → Development Handoff
1. UI/UX agents complete designs in `/design-spec/`
2. Create a handoff document: `/design-spec/handoff-notes.md`
3. Developer agents review before implementation

### Development → Testing Handoff
1. Developers mark features as "Ready for Testing"
2. Include test scenarios in PR description
3. Testing agents verify against design specs

## File References

Key files to understand the project:
- `@README.md` - Project overview, features, architecture
- `@package.json` - Dependencies and available scripts
- `@tsconfig.json` - TypeScript configuration
- `/design-spec/` - All design related documents

## Working with the Codebase

### Component Creation Pattern
```typescript
// Example component structure
// src/renderer/components/TaskItem/TaskItem.tsx
import React from 'react';
import styles from './TaskItem.module.css';

interface TaskItemProps {
  task: ToDoItem;
  onToggle: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle }) => {
  // Component implementation
};
```

### IPC Communication Pattern
```typescript
// Main process handler
ipcMain.handle('tasks:add', async (event, task) => {
  // Implementation
});

// Renderer process call
const newTask = await window.api.addTask(taskData);
```

## Common Tasks

### Adding a New Feature
1. Check design specs in `/design-spec/`
2. Create feature branch
3. Implement with tests
4. Update documentation
5. Submit PR with description

### Debugging Menu Bar Issues
1. Check console in main process
2. Verify Tray positioning
3. Test on different screen sizes
4. Check memory usage

### Performance Optimization
1. Profile with Chrome DevTools
2. Check renderer process memory
3. Optimize React re-renders
4. Lazy load components if needed

## Notes

- Always maintain macOS native feel
- Prioritize performance (< 200ms interactions)
- Keep accessibility in mind
- Test on both Intel and Apple Silicon Macs
- Consider different screen sizes and resolutions

---

**Remember**: This is a user-facing macOS application. Quality, performance, and native feel are paramount.