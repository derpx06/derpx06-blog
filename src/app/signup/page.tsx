import type { Metadata } from "next";

import { AuthForm } from "@/components/site/AuthForm";
import { generateMeta } from "@/lib/metadata";
import { baseURL } from "@/resources";

export const metadata: Metadata = generateMeta({
  title: "Create an account",
  description:
    "An account is only used to remember where you stopped reading, what you saved, and which lessons you finished.",
  baseURL,
  path: "/signup",
  noindex: true,
});

export default function SignupPage() {
  return (
    <main id="main">
      <AuthForm mode="signup" />
    </main>
  );
}
