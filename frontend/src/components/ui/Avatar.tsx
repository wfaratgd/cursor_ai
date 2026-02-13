export interface AvatarProps {
  src: string
  name: string
}

export function Avatar({ src, name }: AvatarProps) {
  return (
    <div className="relative inline-block">
      <img
        src={src}
        alt={`${name}'s avatar`}
        className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white dark:border-gray-900 object-cover bg-gray-200 dark:bg-gray-700"
        width={128}
        height={128}
        loading="lazy"
      />
    </div>
  )
}
