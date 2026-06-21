"use client";

import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

export function LogoutButton() {
  const { logout, isLoggingOut } = useAuth();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={logout}
      isLoading={isLoggingOut}
    >
      <LogOut className="h-4 w-4" />
      Logout
    </Button>
  );
}
