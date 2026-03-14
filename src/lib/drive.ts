const FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{20,}$/;

function readIdFromSegments(input: string) {
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/i,
    /\/d\/([a-zA-Z0-9_-]+)=/i,
    /[?&]id=([a-zA-Z0-9_-]+)/i,
  ];

  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

export function extractDriveFileId(input: string) {
  const value = input.trim();

  if (!value) {
    return null;
  }

  if (FILE_ID_PATTERN.test(value)) {
    return value;
  }

  const directMatch = readIdFromSegments(value);
  if (directMatch) {
    return directMatch;
  }

  try {
    const url = new URL(value);
    return readIdFromSegments(`${url.pathname}${url.search}`);
  } catch {
    return null;
  }
}

export function buildThumbnailUrl(fileId: string) {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
}

export function buildDirectImageUrl(fileId: string) {
  return `https://lh3.googleusercontent.com/d/${fileId}=w1000?authuser=1`;
}
