// Generate a unique device fingerprint based on browser characteristics
export function generateDeviceFingerprint(): string {
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")

  let fingerprint = ""

  // Canvas fingerprinting
  if (ctx) {
    ctx.textBaseline = "top"
    ctx.font = "14px Arial"
    ctx.fillText("Device fingerprint", 2, 2)
    fingerprint += canvas.toDataURL()
  }

  // Collect browser characteristics
  const characteristics = [
    navigator.userAgent,
    navigator.language,
    screen.colorDepth,
    screen.width,
    screen.height,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || 0,
    navigator.platform,
  ].join("|")

  fingerprint += characteristics

  // Generate hash
  return hashString(fingerprint)
}

// Simple hash function
function hashString(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36)
}

// Store device fingerprint in localStorage
export function getStoredDeviceId(): string {
  if (typeof window === "undefined") return ""

  let deviceId = localStorage.getItem("device_id")

  if (!deviceId) {
    deviceId = generateDeviceFingerprint()
    localStorage.setItem("device_id", deviceId)
  }

  return deviceId
}
