import type { Metadata } from "next";

import { AuthForm } from "@/components/site/AuthForm";
import { generateMeta } from "@/lib/metadata";
import { baseURL } from "@/resources";

export const metadata: Metadata = generateMeta({
  title: "Sign in",
  description:
    "Sign in to keep your place, save pieces for later, and track course progress across devices.",
  baseURL,
  path: "/signin",
  noindex: true,
});

export default function SigninPage() {
  return (
    <main id="main">
      <AuthForm mode="signin" />
    </main>
  );
}
