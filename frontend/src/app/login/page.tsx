import { Suspense } from "react";
import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import { AuthFormSkeleton } from "@/components/skeletons/Skeletons";

export const metadata: Metadata = { title: "Login - TurfBook" };

export default function LoginPage() {
  return (
    <section className="flex flex-1 items-center justify-center bg-gradient-to-b from-brand-50 to-transparent px-4 py-12">
      <div className="w-full max-w-md animate-fade-up rounded-2xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mb-6 text-sm text-gray-600">Players, turf owners and admins all log in here.</p>
        {/* LoginForm reads ?redirect with useSearchParams, which needs a Suspense boundary */}
        <Suspense fallback={<AuthFormSkeleton fields={2} />}>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
