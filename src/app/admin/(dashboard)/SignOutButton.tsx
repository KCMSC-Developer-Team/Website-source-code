"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      type="button"
      className="ad-signout"
    >
      Sign out
    </button>
  );
}
