import { cookies } from "next/headers";

export async function getSelectedCharacterId() {
  const cookieStore = await cookies();
  const selectedCharacterId = cookieStore.get("selectedCharacterId")?.value;
  return selectedCharacterId;
}
