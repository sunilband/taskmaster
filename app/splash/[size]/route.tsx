import { ImageResponse } from "next/og";
import { LogoMark } from "@/components/logo";
import { SPLASHES } from "@/utils/splash";

export const generateStaticParams = () => SPLASHES.map(({ size }) => ({ size }));

/** The launch images iOS asks for. They match the first frame of <Splash>, so one runs into the other. */
export async function GET(_request: Request, { params }: RouteContext<"/splash/[size]">) {
  const { size } = await params;
  const screen = SPLASHES.find((splash) => splash.size === size);
  if (!screen) return new Response("Not found", { status: 404 });

  const { width, height, ratio } = screen;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#140504", color: "#fff1e6" }}>
        <LogoMark width={112 * ratio} height={97 * ratio} accent="#ff8f52" />
      </div>
    ),
    { width: width * ratio, height: height * ratio },
  );
}
