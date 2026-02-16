import ParameterBar from './ParameterBar'
import BlockCanvas from '../BlockCanvas'
import type { InsightBlock, BlockExecutionState } from '../../../types/insight'

interface PublishedLayoutProps {
  blocks: InsightBlock[]
  blockStates: Record<string, BlockExecutionState>
  paramValues: Record<string, string>
  onParamChange: (params: Record<string, string>) => void
}

export default function PublishedLayout({ blocks, blockStates, paramValues, onParamChange }: PublishedLayoutProps) {
  const parameterBlocks = blocks.filter(b => b.type === 'parameter')
  const contentBlocks = blocks.filter(b => b.type !== 'parameter' && b.is_visible_published)

  return (
    <div className="min-h-full">
      {/* Sticky parameter bar */}
      <ParameterBar
        parameterBlocks={parameterBlocks}
        values={paramValues}
        onChange={onParamChange}
      />

      {/* Content */}
      <div className="p-6">
        <div className="max-w-3xl mx-auto">
          <BlockCanvas
            blocks={contentBlocks}
            blockStates={blockStates}
            onAddBlock={() => {}}
            onUpdateBlock={() => {}}
            onRemoveBlock={() => {}}
            onRunBlock={() => {}}
            readOnly
          />
        </div>
      </div>
    </div>
  )
}
