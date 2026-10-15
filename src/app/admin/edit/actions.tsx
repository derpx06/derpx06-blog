"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { renderArticle } from "./render";
import type { EditMeta } from "./types";

export async function previewArticle(meta: EditMeta, source: string) {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) return { error: "Not allowed" };
  return renderArticle(meta, source);
}
