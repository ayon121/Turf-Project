import { Suspense } from "react";
import type { Metadata } from "next";
import RegisterForm from "./RegisterForm";
import Spinner from "@/components/ui/Spinner";

export const metadata: Metadata = { title: "Register - TurfBook" };

export default function RegisterPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mb-6 text-sm text-gray-600">Book turfs as a player, or list your own as an owner.</p>
        <Suspense fallback={<Spinner />}>
          <RegisterForm />
        </Suspense>
      </div>
    </section>
  );
}
