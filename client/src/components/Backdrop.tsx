import { Still } from './Still'

// Backdrop washes the page in the film's own colours: a heavily blurred trailer still,
// fixed behind everything. Glass surfaces above it pick up those colours, which is what
// makes them read as glass rather than grey panels.
export function Backdrop({ youtubeId }: { youtubeId: string }) {
  return (
    <div className="backdrop" aria-hidden="true">
      <Still youtubeId={youtubeId} className="backdrop-still" />
    </div>
  )
}
