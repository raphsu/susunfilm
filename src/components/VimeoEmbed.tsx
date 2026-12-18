export function VimeoEmbed({ vimeoId, title }: { vimeoId: string; title: string }) {
  return (
    <div className="aspect-video w-full overflow-hidden bg-paper-warm">
      <iframe
        src={`https://player.vimeo.com/video/${vimeoId}`}
        title={title}
        loading="lazy"
        allow="fullscreen; picture-in-picture"
        allowFullScreen
        className="h-full w-full border-0"
      />
    </div>
  )
}
