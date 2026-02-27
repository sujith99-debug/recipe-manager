/**
 * StepOrganizer Component
 * 
 * Drag-and-drop recipe step organizer using @dnd-kit library.
 * Allows users to reorder recipe steps via mouse/touch drag interactions.
 * Supports both editable and read-only modes.
 * 
 * Features:
 * - Drag-and-drop reordering with mouse/touch support
 * - Step numbering that auto-updates on reorder
 * - Support for step text, timer display, and step removal
 * - Read-only mode for recipe viewing
 * - Accessibility with ARIA labels and semantic markup
 * - React Hook Form integration for form management
 * 
 * @component
 * @example
 * const [steps, setSteps] = useState([]);
 * return <StepOrganizer 
 *   steps={steps}
 *   onChange={setSteps}
 *   register={form.register}
 *   onRemove={(index) => removeStep(index)}
 * />
 */

import React, { useEffect, useState } from 'react';
import '../../styles/StepOrganizer.css';
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors
} from '@dnd-kit/core';
import {
  SortableContext, arrayMove, verticalListSortingStrategy, useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

/**
 * SortableItem Component
 * 
 * Individual draggable step card within the StepOrganizer.
 * Handles rendering and interaction for a single recipe step.
 * 
 * Props:
 * - item: Step object containing id, text, timerSeconds
 * - index: Position in the steps array (used for numbering)
 * - readOnly: If true, disables editing and removal, shows display-only view
 * - register: React Hook Form register function for form field binding
 * - onImageChange: Callback for when step image changes (optional)
 * - onRemove: Callback function when step is deleted
 * 
 * Features:
 * - Drag handle with visual affordance (≡ symbol)
 * - Editable step text input that syncs with form state
 * - Timer display showing minutes for cooking steps
 * - Remove button for step deletion (edit mode only)
 * - Sortable wrapper providing drag-and-drop functionality
 * - Keyboard accessible with proper ARIA labels
 */
function SortableItem({ item, index, readOnly, register, onImageChange, onRemove }) {
  // useSortable hook provides drag-and-drop functionality
  // Returns transform/transition for animation and listeners for drag interaction
  // Requires unique 'id' prop to identify this item in the DndContext
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  
  return (
    <div ref={setNodeRef} style={style} className="step-card" aria-roledescription="sortable item">
      {/* Step number badge - auto-updates when items are reordered */}
      <div className="step-index">{index + 1}</div>
      
      <div className="step-content">
        {readOnly ? (
          // Read-only mode: display step text without editable input
          <div className="step-text">{item.text}</div>
        ) : (
          // Edit mode: text input bound to React Hook Form for form submission
          // Input syncs automatically when user types, onChange handled by form's register
          <input
            className="step-input"
            type="text"
            {...register && register(`steps.${index}.text`)}
            placeholder="Step description..."
            aria-label={`Step ${index + 1} description`}
            style={{ width: '100%', padding: '10px', fontSize: '15px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface-alt)', color: 'var(--text)' }}
          />
        )}
        {/* Display timer in minutes if this step has a timer set */}
        {item.timerSeconds ? <div className="step-meta">⏱️ {Math.round(item.timerSeconds / 60)} min</div> : null}
      </div>
      
      {/* Edit mode controls: drag handle and remove button */}
      {!readOnly && (
        <>
          {/* Drag handle: {...listeners} and {...attributes} apply DnD event handlers */}
          {/* Visual affordance (≡) tells user this is draggable */}
          <div className="drag-handle" {...listeners} {...attributes} aria-label="Drag to reorder">≡</div>
          
          {/* Remove step button: clicking calls onRemove with item's unique id */}
          <button
            type="button"
            className="step-remove-btn"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove step ${index + 1}`}
            style={{ marginLeft: 8, background: 'none', border: 'none', color: '#dc2626', fontSize: 18, cursor: 'pointer' }}
          >
            ✖
          </button>
        </>
      )}
    </div>
  );
}

export default function StepOrganizer({ steps = [], register, onImageChange, onChange, onRemove, readOnly = false }) {
  // Configure drag sensors for pointer events
  // PointerSensor requires 6px movement to activate drag (prevents accidental drags on click)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  /**
   * handleDragEnd: Callback fired when user completes a drag operation
   * 
   * Steps:
   * 1. Get active item (dragged) and over item (drop target) from drag event
   * 2. If no drop target or dragged to same position, do nothing
   * 3. Find indices of both items in the steps array
   * 4. Use arrayMove utility to reorder array with new sequence
   * 5. Call onChange callback with reordered steps for parent component to sync state
   */
  function handleDragEnd(event) {
    const { active, over } = event;
    // Bail out if drop did not occur or item dropped on itself (no move)
    if (!over || active.id === over.id) return;
    
    // Find positions of the dragged item and drop target in steps array
    const oldIndex = steps.findIndex(i => i.id === active.id);
    const newIndex = steps.findIndex(i => i.id === over.id);
    
    // Use @dnd-kit utility to reorder array with immutability
    const next = arrayMove(steps, oldIndex, newIndex);
    
    // Notify parent component of new step order for state update
    onChange && onChange(next);
  }

  return (
    // DndContext: Wrapper for all drag-and-drop functionality
    // - sensors: Configuration for drag activation (pointer with 6px threshold)
    // - collisionDetection: Algorithm to detect valid drop targets (closestCenter = nearest item center)
    // - onDragEnd: Handler called when drag completes
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      {/* SortableContext: Manages sortable items and reordering logic */}
      {/* - items: Array of unique IDs for all sortable items (required for tracking) */}
      {/* - strategy: Visual layout strategy for items (verticalListSortingStrategy = vertical list) */}
      <SortableContext items={steps.map(i => i.id)} strategy={verticalListSortingStrategy}>
        <div className="step-list">
          {/* Map each recipe step to a SortableItem component */}
          {steps.map((s, idx) => (
            <SortableItem
              key={s.id}
              item={s}
              index={idx}
              readOnly={readOnly}
              register={register}
              onImageChange={onImageChange ? (i, image) => onImageChange(i, image) : undefined}
              onRemove={onRemove ? () => onRemove(idx) : undefined}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
