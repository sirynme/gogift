import React from "react";
import type { Metadata } from "next";
import { RegisterFormClient } from "@/components/auth/RegisterFormClient";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register a GoGift.cash account to manage your digital gift cards and orders.",
};

export default function RegisterPage() {
  return <RegisterFormClient />;
}
