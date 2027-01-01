import { NextResponse } from "next/server";
import { fetchGitHubProfile } from "@/lib/github";

export async function GET(
  _req: Request,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const data = await fetchGitHubProfile(username);
  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
  });
}
