import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import ChangeVehicleClient from "./ChangeGarageClient";

interface CatalogItem {
  id: number;
  model: string;
  hash: number;
  label: string | null;
  image1: string | null;
  image2: string | null;
  image3: string | null;
  image4: string | null;
  votes: number;
}





interface VehicleRequestLike {
  id: number;
  link: string; 
  title?: string;
  description?: string;
  image?: string;
 
  votes: number; 
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getServerSession(getAuthOptions());
  if (!session || !session.user) return notFound();

  const { slug } = await params;
  const vehicleId = Number.parseInt(slug, 10);
  if (!vehicleId || Number.isNaN(vehicleId)) return notFound();
  const selectedCharId = session.user.steamHex;
  if (!selectedCharId) return redirect("/boskierp/select-character");

  const [catalog] = (await db.query(
    `SELECT id, model, hash, label, image1, image2, image3, image4, votes
     FROM catalog_global`,
  )) as unknown as [[CatalogItem]];

  return <ChangeVehicleClient vehicleId={vehicleId} catalog={catalog} />;
}
