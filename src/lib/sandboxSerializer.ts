import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import type { z } from 'zod';
import { SandboxOverlaySchema } from '@/lib/validation';
import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  SandboxOverlay,
} from '@/types/curriculum';

export const SANDBOX_HASH_KEY = 'sf-sandbox';

type ParsedOverlay = z.infer<typeof SandboxOverlaySchema>;

function normalizeNode(
  raw: ParsedOverlay['addedNodes'][number]
): DiagramNodeSpec {
  return {
    id: raw.id,
    label: raw.label,
    ...(raw.sublabel !== undefined ? { sublabel: raw.sublabel } : {}),
    category: raw.category,
    tracks: [...raw.tracks],
    position: { x: raw.position.x, y: raw.position.y },
    ...(raw.specs !== undefined ? { specs: { ...raw.specs } } : {}),
  };
}

function normalizeEdge(
  raw: ParsedOverlay['addedEdges'][number]
): DiagramEdgeSpec {
  return {
    id: raw.id,
    source: raw.source,
    target: raw.target,
    ...(raw.label !== undefined ? { label: raw.label } : {}),
    ...(raw.protocol !== undefined ? { protocol: raw.protocol } : {}),
    tracks: [...raw.tracks],
    ...(raw.animated !== undefined ? { animated: raw.animated } : {}),
  };
}

function normalizeOverlay(parsed: ParsedOverlay): SandboxOverlay {
  const movedPositions: Record<string, { x: number; y: number }> = {};
  for (const [nodeId, pos] of Object.entries(parsed.movedPositions)) {
    movedPositions[nodeId] = { x: pos.x, y: pos.y };
  }

  return {
    lessonId: parsed.lessonId,
    addedNodes: parsed.addedNodes.map(normalizeNode),
    addedEdges: parsed.addedEdges.map(normalizeEdge),
    movedPositions,
    removedNodeIds: [...parsed.removedNodeIds],
  };
}

export function encodeSandboxState(overlay: SandboxOverlay): string {
  const json = JSON.stringify(overlay);
  return compressToEncodedURIComponent(json);
}

export function decodeSandboxState(encoded: string): SandboxOverlay | null {
  if (!encoded || encoded.trim().length === 0) {
    return null;
  }

  try {
    const decompressed = decompressFromEncodedURIComponent(encoded.trim());
    if (!decompressed) {
      return null;
    }

    const parsedJson: unknown = JSON.parse(decompressed);
    const validated = SandboxOverlaySchema.safeParse(parsedJson);
    if (!validated.success) {
      return null;
    }

    return normalizeOverlay(validated.data);
  } catch {
    return null;
  }
}

export function buildSandboxShareUrl(
  baseUrl: string,
  overlay: SandboxOverlay
): string {
  const hashIndex = baseUrl.indexOf('#');
  const cleanBase = hashIndex >= 0 ? baseUrl.slice(0, hashIndex) : baseUrl;
  const encoded = encodeSandboxState(overlay);
  return `${cleanBase}#${SANDBOX_HASH_KEY}=${encoded}`;
}

export function extractSandboxFromHash(hash: string): SandboxOverlay | null {
  if (!hash || hash.trim().length === 0) {
    return null;
  }

  const trimmed = hash.trim();
  const withoutHash = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  if (!withoutHash) {
    return null;
  }

  const prefix = `${SANDBOX_HASH_KEY}=`;
  const segments = withoutHash.split('&');
  for (const segment of segments) {
    if (segment.startsWith(prefix)) {
      const encoded = segment.slice(prefix.length);
      return decodeSandboxState(encoded);
    }
  }

  return null;
}
