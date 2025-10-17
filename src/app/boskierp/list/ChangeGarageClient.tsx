"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
interface VehicleRequest {
  id: number;
  link: string;
  title?: string;
  description?: string;
  image?: string;
  votes: number;
  reason?: string;
}

interface ChangeVehicleClientProps {
  vehicleId: number;
  pendingVehicles: VehicleRequest[];
  pendingVehiclesCatalog: VehicleRequest[];
}

export default function ChangeVehicleClient({
  vehicleId,
  pendingVehicles,
  pendingVehiclesCatalog,
}: ChangeVehicleClientProps) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<{ code: number; message: string } | null>(
    null,
  );

  return (
    <main className="p-8 max-w-6xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Lista pojazdow na zamiane</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-lg">
          <p className="font-bold text-red-400">Kod błędu: {error.code}</p>
          <p className="text-red-300">{error.message}</p>
        </div>
      )}

      {pendingVehiclesCatalog.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">
            Oczekujace zamienniki katalog
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {pendingVehiclesCatalog.map((item) => (
              <div
                key={item.id}
                className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition shadow-md flex flex-col gap-3"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt="Podgląd pojazdu"
                    className="rounded w-full h-40 object-cover"
                  />
                )}
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold text-lg">
                    {item.title ?? "Brak tytułu"}
                  </h3>
                  <p className="text-gray-400 text-sm line-clamp-3">
                    {item.description ?? ""}
                  </p>
                </div>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 text-sm underline"
                >
                  Zobacz na gta5-mods.com
                </a>

                <div className="flex flex-col gap-2 mt-4">
                  <Button
                    onClick={async () => {
                      setLoadingId(item.id);
                      const res = await fetch(`/api/garage/like`, {
                        method: "POST",
                        body: JSON.stringify({ id: item.id }),
                        headers: { "Content-Type": "application/json" },
                      });

                      const data = await res.json();
                      if (!res.ok) {
                        setError({
                          code: res.status,
                          message: data.error || "Unknown error",
                        });
                      } else {
                        router.refresh(); // Refresh data
                      }

                      setLoadingId(null);
                    }}
                    disabled={loadingId === item.id}
                    className={`rounded p-2 text-sm font-medium flex items-center justify-center gap-2 ${
                      loadingId === item.id
                        ? "bg-gray-600 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    👍 Polub pojazd ({item.votes})
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {pendingVehicles.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">
            Oczekujace zamienniki limitka
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {pendingVehicles.map((item) => (
              <div
                key={item.id}
                className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition shadow-md flex flex-col gap-3"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt="Podgląd pojazdu"
                    className="rounded w-full h-40 object-cover"
                  />
                )}
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold text-lg">
                    {item.title ?? "Brak tytułu"}
                  </h3>
                  <p className="text-gray-400 text-sm line-clamp-3">
                    {item.description ?? ""}
                  </p>
                </div>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 text-sm underline"
                >
                  Zobacz na gta5-mods.com
                </a>

                <div className="flex flex-col gap-2 mt-4">
                  <Button
                    onClick={async () => {
                      setLoadingId(item.id);
                      const res = await fetch(`/api/garage/like`, {
                        method: "POST",
                        body: JSON.stringify({ id: item.id }),
                        headers: { "Content-Type": "application/json" },
                      });

                      const data = await res.json();
                      if (!res.ok) {
                        setError({
                          code: res.status,
                          message: data.error || "Unknown error",
                        });
                      } else {
                        router.refresh(); // Refresh data
                      }

                      setLoadingId(null);
                    }}
                    disabled={loadingId === item.id}
                    className={`rounded p-2 text-sm font-medium flex items-center justify-center gap-2 ${
                      loadingId === item.id
                        ? "bg-gray-600 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    👍 Polub pojazd ({item.votes})
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
