import { supabase } from '../lib/supabase'
import type { Lang } from '../content/types'
import { makePlan } from './engine'

/** Creates an invite room between me and my partner, with questions this couple hasn't seen. */
export async function createRoom(meId: string, partnerId: string, lang: Lang) {
  const low = meId < partnerId ? meId : partnerId
  const high = meId < partnerId ? partnerId : meId
  const { data: used } = await supabase.from('used_questions').select('qid').eq('user_low', low).eq('user_high', high)
  const plan = makePlan(meId, partnerId, new Set((used ?? []).map((u) => u.qid)))
  const { data, error } = await supabase
    .from('rooms')
    .insert({ host_id: meId, guest_id: partnerId, lang, plan })
    .select()
    .single()
  if (error) throw error
  return data.id as string
}

/** Shrinks a photo to at most 1600px and re-encodes it as JPEG before upload. */
export async function compressImage(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/jpeg', 0.85))
}

export async function uploadBackground(roomId: string, file: File) {
  const blob = await compressImage(file)
  const path = `${roomId}/${Date.now()}.jpg`
  const { error } = await supabase.storage.from('backgrounds').upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw error
  const url = supabase.storage.from('backgrounds').getPublicUrl(path).data.publicUrl
  const { error: e2 } = await supabase.from('rooms').update({ background_url: url }).eq('id', roomId)
  if (e2) throw e2
  return url
}
