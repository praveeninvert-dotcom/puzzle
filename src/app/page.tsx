import { getTodaysLevel } from '@/lib/levels'
import { PuzzleShell } from '@/components/puzzle'

export default function Home() {
  const level = getTodaysLevel()
  return <PuzzleShell level={level} />
}
