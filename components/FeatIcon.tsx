// ไอคอนภาพวาดของหน้า Features / เคล็ดลับดูแลน้อง (ไฟล์อยู่ที่ public/img/features/<name>.webp)
export default function FeatIcon({ name }: { name: string }) {
  return <img className="gx-ic" src={`/img/features/${name}.webp`} alt="" width={144} height={144} loading="lazy" decoding="async" />;
}
