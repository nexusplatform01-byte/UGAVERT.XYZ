// Client-side data fetching
import { db } from "./firebase"
import { collection, getDocs, query, where, orderBy, doc, getDoc } from "firebase/firestore"

export async function getMovies(category?: string) {
  const moviesRef = collection(db, "movies")
  let q = query(moviesRef, orderBy("createdAt", "desc"))

  if (category && category !== "all") {
    q = query(moviesRef, where("category", "==", category), orderBy("createdAt", "desc"))
  }

  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function getLiveTVChannels() {
  const channelsRef = collection(db, "liveTV")
  const q = query(channelsRef, orderBy("createdAt", "desc"))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function getHeroSlides() {
  const slidesRef = collection(db, "heroSlides")
  const q = query(slidesRef, orderBy("createdAt", "desc"))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function getSeriesEpisodes(seriesId: string) {
  const episodesRef = collection(db, "episodes")
  const q = query(episodesRef, where("seriesId", "==", seriesId), orderBy("episodeNumber", "asc"))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function getMovie(movieId: string) {
  const movieRef = doc(db, "movies", movieId)
  const snapshot = await getDoc(movieRef)
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() }
  }
  return null
}

export async function getUserSubscription(userId: string) {
  const subscriptionRef = doc(db, "subscriptions", userId)
  const snapshot = await getDoc(subscriptionRef)

  if (snapshot.exists()) {
    const data = snapshot.data()
    const expiryDate = new Date(data.expiryDate)
    const now = new Date()

    // Check if subscription is still active
    if (expiryDate > now && data.status === "active") {
      return { id: snapshot.id, ...data, isActive: true }
    }
  }

  return null
}
