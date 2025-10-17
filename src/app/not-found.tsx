import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-white text-center px-4">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="mt-4 text-xl">Page Not Found</p>
      <p className="mt-2 text-gray-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-2xl bg-white text-gray-950 px-6 py-3 font-semibold hover:bg-gray-200 transition"
      >
        Go back home
      </Link>
    </div>
  );
}
