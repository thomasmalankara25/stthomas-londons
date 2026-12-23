import { notFound, redirect } from "next/navigation"

/** Albums open on the Gallery page itself. Links shared before that change land here. */
export default async function AlbumLink({ params }: { params: Promise<{ albumId: string }> }) {
  const { albumId } = await params
  if (!/^[\w-]{1,64}$/.test(albumId)) notFound()
  redirect(`/gallery?album=${albumId}`)
}
