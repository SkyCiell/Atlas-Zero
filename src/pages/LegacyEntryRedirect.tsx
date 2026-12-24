import { Navigate, useParams } from 'react-router-dom'

export function LegacyEntryRedirect() {
  const { slug } = useParams()
  return <Navigate to={slug ? `/topic/${slug}` : '/explore'} replace />
}
