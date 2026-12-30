// ภาพจากในเกม: จอเล็กโหลดภาพย่อ จอใหญ่โหลดภาพเต็ม
export default function GamePic({ f, alt, sizes, eager }: { f: string; alt: string; sizes: string; eager?: boolean }) {
  return (
    <img
      src={`/img/game/${f}.jpg`}
      srcSet={`/img/game/t/${f}.webp 640w, /img/game/${f}.jpg 1280w`}
      sizes={sizes}
      width={1280}
      height={720}
      alt={alt}
      loading={eager ? undefined : "lazy"}
      decoding="async"
    />
  );
}
