"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface VehicleRequest {
  id: number;
  link: string;
  title?: string;
  description?: string;
  image?: string;
  reason?: string;

  votes?: number;
}

interface ChangeVehicleClientProps {
  vehicleId: number;
  approvedVehicles: VehicleRequest[];
  deniedRequests: VehicleRequest[];
  pendingVehicles: VehicleRequest[];
}

export default function ChangeVehicleClient({
  vehicleId,
  approvedVehicles,
  deniedRequests,
  pendingVehicles,
}: ChangeVehicleClientProps) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<{ code: number; message: string } | null>(
    null,
  );

  const handleSelect = async (requestId: number) => {
    setLoadingId(requestId);
    setError(null);

    try {
      const res = await fetch(`/api/change-garage-catalog/${vehicleId}`, {
        method: "POST",
        body: JSON.stringify({ requestId }),
        headers: { "Content-Type": "application/json" },
      });

      const json = await res.json();

      if (!res.ok || json.error) {
        setError({
          code: res.status,
          message: json.error ?? "Nieznany błąd serwera.",
        });
        setLoadingId(null);
        return;
      }

      router.push("/boskierp/garage");
    } catch (err) {
      setError({
        code: 500,
        message: "Błąd połączenia z serwerem.",
      });
      setLoadingId(null);
    }
  };

  return (
    <main className="p-8 max-w-6xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Zmień pojazd #{vehicleId}</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-lg">
          <p className="font-bold text-red-400">Kod błędu: {error.code}</p>
          <p className="text-red-300">{error.message}</p>
        </div>
      )}

      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">
          Dostępne zatwierdzone zamienniki
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {approvedVehicles.length > 0 ? (
            approvedVehicles.map((item) => (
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
                <button
                  disabled={loadingId === item.id}
                  onClick={() => handleSelect(item.id)}
                  className="mt-auto bg-blue-600 hover:bg-blue-700 transition rounded p-2 disabled:opacity-50"
                >
                  {loadingId === item.id
                    ? "Przetwarzanie..."
                    : "Wybierz ten pojazd"}
                </button>
              </div>
            ))
          ) : (
            <p className="text-gray-400">
              Brak dostępnych zatwierdzonych pojazdów.
            </p>
          )}
        </div>
      </section>

      {pendingVehicles.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">W trakcie zamienniki</h2>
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
                  <button
                    className="bg-green-600 hover:bg-green-700 rounded p-2 text-sm"
                    onClick={async () => {
                      await fetch(`/api/garage/approve`, {
                        method: "POST",
                        body: JSON.stringify({ id: item.id }),
                        headers: { "Content-Type": "application/json" },
                      });
                      router.refresh();
                    }}
                  >
                    Zatwierdź pojazd (Votes: {item.votes})
                  </button>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget as HTMLFormElement & {
                        reason: { value: string };
                      };
                      const reason = form.reason.value;
                      await fetch(`/api/garage/deny`, {
                        method: "POST",
                        body: JSON.stringify({ id: item.id, reason }),
                        headers: { "Content-Type": "application/json" },
                      });
                      router.refresh();
                    }}
                    className="flex flex-col gap-2"
                  >
                    <input
                      name="reason"
                      placeholder="Powód odrzucenia"
                      className="bg-gray-700 text-sm p-2 rounded"
                    />
                    <button
                      type="submit"
                      className="bg-red-600 hover:bg-red-700 rounded p-2 text-sm"
                    >
                      Odrzuć pojazd
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {deniedRequests.length > 0 && (
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-red-400">
            Odrzucone zgłoszenia
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {deniedRequests.map((item) => (
              <div
                key={item.id}
                className="bg-red-900/40 rounded-lg p-4 border border-red-700 shadow-md flex flex-col gap-3"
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
                <div className="mt-auto text-sm text-red-300">
                  Powód odrzucenia:{" "}
                  <span className="font-medium">
                    {item.reason ?? "Brak podanego powodu"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
