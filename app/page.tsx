import QRCode from "qrcode";
import Announcement from "./Announcement";

export const dynamic = "force-dynamic";

export default async function Home() {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  const playUrl = `${baseUrl}/play`;
  const qrDataUrl = await QRCode.toDataURL(playUrl, { margin: 1, width: 440 });

  return <Announcement qrDataUrl={qrDataUrl} />;
}
