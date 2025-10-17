"use client";

import { useRouter } from "next/navigation";
import { Character } from "@/types/characters";

export default function ClientSelectComponent({
  characters,
}: {
  characters: Character[];
}) {
  const router = useRouter();

  const handleSelect = async (id: number) => {
    await fetch("/api/select-character", {
      method: "POST",
      body: JSON.stringify({ characterId: id }),
      headers: { "Content-Type": "application/json" },
    });
    router.push("/boskierp");
  };

  const parseJSON = <T,>(input: string): T | null => {
    try {
      return JSON.parse(input) as T;
    } catch {
      return null;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white px-4">
      <h1 className="text-4xl font-bold mb-10">Select Your Character</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
        {characters.map((char) => {
          const inventory = parseJSON<{ name: string; count: number }[]>(
            char.charInfo.inventory,
          );
          const position = parseJSON<{ x: number; y: number; z: number }>(
            char.charInfo.position,
          );
          const skin = parseJSON<Record<string, unknown>>(char.charInfo.skin);
          const loadout = parseJSON<{ name: string; ammo: number }[]>(
            char.charInfo.loadout,
          );
          return (
            <div
              key={char.id}
              onClick={() => handleSelect(char.id)}
              className="cursor-pointer rounded-lg bg-gray-800 hover:bg-gray-700 p-6 transition duration-300 shadow-lg hover:scale-105 space-y-3"
            >
              <h2 className="text-2xl font-semibold">
                {char.firstname} {char.lastname}
              </h2>
              <p className="text-gray-400">Bank: ${char.charInfo.bank}</p>
              <p className="text-gray-400">Money: ${char.charInfo.money}</p>

              <p className="text-gray-400">Vehicles: {char.vehicles}</p>

              {loadout && (
                <div className="border-t border-gray-700 pt-2">
                  <h3 className="text-lg font-semibold">Inventory</h3>
                  <ul className="text-gray-400 text-sm list-disc list-inside">
                    {loadout.map((item, idx) => (
                      <li key={idx}>
                        {item.name} x{item.ammo}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {inventory && (
                <div className="border-t border-gray-700 pt-2">
                  <h3 className="text-lg font-semibold">Inventory</h3>
                  <ul className="text-gray-400 text-sm list-disc list-inside">
                    {inventory.map((item, idx) => (
                      <li key={idx}>
                        {item.name} x{item.count}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {char.charInfo.job && (
                <div className="border-t border-gray-700 pt-2">
                  <h3 className="text-lg font-semibold">Jobs</h3>
                  <ul className="text-gray-400 text-sm list-inside">
                    {char.charInfo.job} x{char.charInfo.job_grade}
                  </ul>
                </div>
              )}

              {skin && (
                <div className="border-t border-gray-700 pt-2">
                  <h3 className="text-lg font-semibold">Skin</h3>
                  <ul className="text-gray-400 text-sm list-inside">
                    {Object.entries(skin).map(([key, val]) => (
                      <li key={key}>
                        {key}: {String(val)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {position && (
                <div className="border-t border-gray-700 pt-2">
                  <h3 className="text-lg font-semibold">Position</h3>
                  <p className="text-gray-400 text-sm">
                    X: {position.x}, Y: {position.y}, Z: {position.z}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
