import { Suspense } from "react";
import type { Metadata } from "next";
import RegisterForm from "./RegisterForm";
import { AuthFormSkeleton } from "@/components/skeletons/Skeletons";

export const metadata: Metadata = { title: "Register - TurfBook" };

export default function RegisterPage() {
  return (
    <section className="flex flex-1 items-center justify-center bg-gradient-to-b from-brand-50 to-transparent px-4 py-12">
      <div className="w-full max-w-md animate-fade-up rounded-2xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mb-6 text-sm text-gray-600">Book turfs as a player, or list your own as an owner.</p>
        <Suspense fallback={<AuthFormSkeleton fields={5} />}>
          <RegisterForm />
        </Suspense>
      </div>
    </section>
  );
}
