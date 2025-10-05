// Admin-only operations
import { db } from "./firebase"
import { collection, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore"

export const ADMIN_EMAIL = "nexusplatform01@gmail.com"

export { db }

export async function isAdmin(email: string): Promise<boolean> {
  return email === ADMIN_EMAIL
}

// Movies
export async function addMovie(movieData: any) {
  return await addDoc(collection(db, "movies"), {
    ...movieData,
    createdAt: new Date().toISOString(),
  })
}

export async function updateMovie(movieId: string, movieData: any) {
  const movieRef = doc(db, "movies", movieId)
  return await updateDoc(movieRef, movieData)
}

export async function deleteMovie(movieId: string) {
  const movieRef = doc(db, "movies", movieId)
  return await deleteDoc(movieRef)
}

// Series Episodes
export async function addEpisode(seriesId: string, episodeData: any) {
  return await addDoc(collection(db, "episodes"), {
    ...episodeData,
    seriesId,
    createdAt: new Date().toISOString(),
  })
}

export async function updateEpisode(episodeId: string, episodeData: any) {
  const episodeRef = doc(db, "episodes", episodeId)
  return await updateDoc(episodeRef, episodeData)
}

export async function deleteEpisode(episodeId: string) {
  const episodeRef = doc(db, "episodes", episodeId)
  return await deleteDoc(episodeRef)
}

// Live TV Channels
export async function addLiveTVChannel(channelData: any) {
  return await addDoc(collection(db, "liveTV"), {
    ...channelData,
    createdAt: new Date().toISOString(),
  })
}

export async function updateLiveTVChannel(channelId: string, channelData: any) {
  const channelRef = doc(db, "liveTV", channelId)
  return await updateDoc(channelRef, channelData)
}

export async function deleteLiveTVChannel(channelId: string) {
  const channelRef = doc(db, "liveTV", channelId)
  return await deleteDoc(channelRef)
}

// Hero Slides
export async function addHeroSlide(slideData: any) {
  return await addDoc(collection(db, "heroSlides"), {
    ...slideData,
    createdAt: new Date().toISOString(),
  })
}

export async function updateHeroSlide(slideId: string, slideData: any) {
  const slideRef = doc(db, "heroSlides", slideId)
  return await updateDoc(slideRef, slideData)
}

export async function deleteHeroSlide(slideId: string) {
  const slideRef = doc(db, "heroSlides", slideId)
  return await deleteDoc(slideRef)
}
