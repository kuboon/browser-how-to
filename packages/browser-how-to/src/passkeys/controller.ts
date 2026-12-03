import {
  detectDevice,
  escapeInAppBrowser,
  type DeviceInfo,
  type EscapeOptions,
  type EscapeResult,
} from "../core/index.js";
import { detectPasskeyCapabilities } from "./detect.js";
import { explain } from "./explain.js";
import type {
  ExplainTopic,
  PasskeyCapabilities,
  PasskeyGuideController,
  PasskeyGuideOptions,
  PasskeyStatus,
  PasskeySupport,
} from "./types.js";

function computeSupport(device: DeviceInfo, caps: PasskeyCapabilities): PasskeySupport {
  // アプリ内ブラウザは WebAuthn API 自体を持たないことが多い（例: Android の
  // Messenger / Facebook の WebView）。API の有無より先に判定し、
  // 「非対応」ではなく標準ブラウザへの脱出を案内できるようにする。
  if (device.inApp.isInApp) return "in-app-blocked";
  if (!caps.webauthnSupported) return "unsupported";
  if (caps.platformAuthenticatorAvailable) return "full";
  if (caps.crossDeviceSupported) return "cross-device-only";
  return "unsupported";
}

export function createPasskeyGuide(
  options: PasskeyGuideOptions = {},
): PasskeyGuideController {
  const device = detectDevice(options.userAgent);

  return {
    getDevice: () => device,
    detect: async (): Promise<PasskeyStatus> => {
      const capabilities = await detectPasskeyCapabilities();
      return {
        support: computeSupport(device, capabilities),
        capabilities,
        device,
      };
    },
    escapeInAppBrowser: (opts?: EscapeOptions): EscapeResult =>
      escapeInAppBrowser(device, opts),
    explain: (topic: ExplainTopic) => explain(topic, device),
  };
}

/** 対応状況を一度に検出する簡易関数。 */
export async function detectPasskeyStatus(
  options: PasskeyGuideOptions = {},
): Promise<PasskeyStatus> {
  return createPasskeyGuide(options).detect();
}
