import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/plan/plan/$pageId/$ordinal')({
  component: () => planDetails
})

function planDetails() {
  return (
    <div>
      <h1>Plan details</h1>
    </div>
  )
}