import clsx from 'clsx'

interface RoleBadgeProps {
  role: 'user' | 'admin' | 'super_admin'
  className?: string
}

const ROLE_STYLES = {
  super_admin: 'bg-red-100 text-red-700',
  admin: 'bg-amber-100 text-amber-700',
  user: 'bg-blue-100 text-blue-700',
}

const ROLE_LABELS = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  user: 'User',
}

export default function RoleBadge({ role, className }: RoleBadgeProps) {
  return (
    <span
      className={clsx(
        'px-2 py-0.5 rounded-full text-xs font-medium',
        ROLE_STYLES[role],
        className
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  )
}
