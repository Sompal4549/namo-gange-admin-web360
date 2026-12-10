import { pageSpeedPayload } from "@/lib/api";

export const dynamic = "force-static";

export function GET() {
  return Response.json(pageSpeedPayload());
}
