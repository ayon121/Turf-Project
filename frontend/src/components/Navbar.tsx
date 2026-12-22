import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-green-700">
          TurfBook
        </Link>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/turfs" className="hover:text-green-700">
            Turfs
          </Link>
          <Link
            href="/login"
            className="rounded-md bg-green-700 px-4 py-2 text-white hover:bg-green-800"
          >
            Login
          </Link>
        </div>
      </nav>
    </header>
  );
}
