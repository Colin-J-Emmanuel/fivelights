// The five lights: the same mark as the favicon, drawn in the brand's brass.
export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 54 10" width="54" height="10" aria-hidden="true" focusable="false">
      {[5, 16, 27, 38, 49].map((cx) => (
        <circle key={cx} cx={cx} cy="5" r="4" />
      ))}
    </svg>
  )
}
