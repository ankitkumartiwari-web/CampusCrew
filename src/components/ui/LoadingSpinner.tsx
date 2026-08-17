export default function LoadingSpinner({ size = 24 }: { size?: number }) {
  return (
    <div
      className="inline-block rounded-full border-2 animate-spin"
      style={{
        width: size,
        height: size,
        borderColor: '#30302E',
        borderTopColor: '#F05A28',
      }}
    />
  )
}
