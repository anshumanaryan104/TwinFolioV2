import UniversityChatInterface from '@/components/UniversityChatInterface'

export default async function UniversityChat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <UniversityChatInterface universityId={id} />
}