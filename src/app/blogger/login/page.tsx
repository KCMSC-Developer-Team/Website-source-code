import Link from "next/link";
import LoginForm from "./LoginForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { adminPageMetadata } from "@/lib/seo";

export const metadata = adminPageMetadata(
  "Blogger Login | KCMSC",
  "Sign in to the KCMSC blogger portal.",
);

export default function BloggerLoginPage() {
  return (
    <AuthShell
      portal="blogger"
      title="Sign in"
      subtitle="Use the school ID and password from your writer account activation."
      footer={
        <p>
          Not a writer yet? <Link href="/en/blog/apply">Apply here</Link>
        </p>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
