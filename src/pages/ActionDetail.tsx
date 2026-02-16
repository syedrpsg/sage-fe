import { useParams, useNavigate } from 'react-router-dom'
import { getPath } from '../App'
import ActionDetailView from '../components/actions/ActionDetail'

export default function ActionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  if (!id) return null

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto">
        <ActionDetailView actionId={id} onBack={() => navigate(getPath('/insights'))} />
      </div>
    </div>
  )
}
