import { createContext, useContext } from 'react'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { CSS } from '@dnd-kit/utilities'
import TextBlock from './blocks/TextBlock'
import SQLBlock from './blocks/SQLBlock'
import ParameterBlock from './blocks/ParameterBlock'
import DividerBlock from './blocks/DividerBlock'
import PromptBlock from './blocks/PromptBlock'
import InsightChartBlock from './blocks/ChartBlock'
import InsightKPIBlock from './blocks/KPIBlock'
import BlockAdder from './BlockAdder'
import type { InsightBlock, BlockType, BlockExecutionState } from '../../types/insight'

// Context to pass drag handle listeners to block components
const SortableDragContext = createContext<{
  listeners: SyntheticListenerMap
  setActivatorNodeRef: (node: HTMLElement | null) => void
}>({ listeners: {}, setActivatorNodeRef: () => {} })

export function useDragHandle() {
  return useContext(SortableDragContext)
}

interface BlockCanvasProps {
  blocks: InsightBlock[]
  blockStates: Record<string, BlockExecutionState>
  onAddBlock: (type: BlockType, position?: number) => void
  onUpdateBlock: (blockId: string, updates: Partial<InsightBlock>) => void
  onRemoveBlock: (blockId: string) => void
  onRunBlock: (blockId: string) => void
  onMoveBlock?: (fromIndex: number, toIndex: number) => void
  readOnly?: boolean
}

function SortableBlock({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <SortableDragContext.Provider value={{ listeners: listeners ?? {}, setActivatorNodeRef }}>
        {children}
      </SortableDragContext.Provider>
    </div>
  )
}

export default function BlockCanvas({
  blocks,
  blockStates,
  onAddBlock,
  onUpdateBlock,
  onRemoveBlock,
  onRunBlock,
  onMoveBlock,
  readOnly,
}: BlockCanvasProps) {
  const sqlBlocks = blocks.filter((b) => b.type === 'sql')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const renderBlock = (block: InsightBlock) => {
    const execState = blockStates[block.id]
    const commonProps = {
      block,
      onUpdate: (updates: Partial<InsightBlock>) => onUpdateBlock(block.id, updates),
      onRemove: () => onRemoveBlock(block.id),
      readOnly,
    }

    switch (block.type) {
      case 'text':
        return <TextBlock {...commonProps} />
      case 'sql':
        return <SQLBlock {...commonProps} onRun={() => onRunBlock(block.id)} execState={execState} />
      case 'parameter':
        return <ParameterBlock {...commonProps} />
      case 'divider':
        return <DividerBlock {...commonProps} />
      case 'prompt':
        return <PromptBlock {...commonProps} onRun={() => onRunBlock(block.id)} execState={execState} sqlBlocks={sqlBlocks} />
      case 'chart':
        return <InsightChartBlock {...commonProps} execState={execState} sqlBlocks={sqlBlocks} />
      case 'kpi':
        return <InsightKPIBlock {...commonProps} execState={execState} sqlBlocks={sqlBlocks} />
      default:
        return null
    }
  }

  if (readOnly) {
    return (
      <div className="space-y-4">
        {blocks.filter(b => b.is_visible_published).map((block) => (
          <div key={block.id}>{renderBlock(block)}</div>
        ))}
      </div>
    )
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id || !onMoveBlock) return

    const oldIndex = blocks.findIndex((b) => b.id === active.id)
    const newIndex = blocks.findIndex((b) => b.id === over.id)
    if (oldIndex !== -1 && newIndex !== -1) {
      onMoveBlock(oldIndex, newIndex)
    }
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {blocks.map((block, index) => (
            <div key={block.id} className="group">
              {index === 0 && (
                <BlockAdder compact onAdd={(type) => onAddBlock(type, 0)} />
              )}

              <SortableBlock id={block.id}>
                {renderBlock(block)}
              </SortableBlock>

              <BlockAdder compact onAdd={(type) => onAddBlock(type, index + 1)} />
            </div>
          ))}

          {blocks.length === 0 && (
            <BlockAdder onAdd={(type) => onAddBlock(type)} />
          )}
        </div>
      </SortableContext>
    </DndContext>
  )
}
