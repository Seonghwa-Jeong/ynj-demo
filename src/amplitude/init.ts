import {
  initAll,
  track,
  identify,
  setUserId,
  reset,
  experiment as getExperiment,
  Identify,
} from '@amplitude/unified'

const API_KEY = '69ade616da2b21cdbef5ef479472a9a9'

export function initAmplitude() {
  initAll(API_KEY, {
    analytics: {
      autocapture: {
        attribution: true,
        pageViews: true,
        sessions: true,
        formInteractions: true,
        fileDownloads: true,
        elementInteractions: true,
      },
    },
    sessionReplay: {
      sampleRate: 1.0,
    },
    engagement: {},
  })
}

/**
 * Set userId and re-fetch experiment variants.
 * Call on login, logout, session timeout, or any identity change.
 */
export async function setIdentityAndFetch(
  userId: string | undefined,
  userProperties?: Record<string, string | number | boolean | string[]>
) {
  setUserId(userId)

  if (userProperties && userId) {
    const identifyObj = new Identify()
    Object.entries(userProperties).forEach(([key, value]) => {
      identifyObj.set(key, value)
    })
    identify(identifyObj)
  }

  // Re-fetch experiment variants whenever identity changes
  try {
    const exp = getExperiment()
    if (exp) {
      await exp.fetch()
    }
  } catch (e) {
    console.warn('[Amplitude] experiment.fetch() failed', e)
  }
}

export { track, identify, setUserId, reset, getExperiment as experiment, Identify }
