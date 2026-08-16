import "@testing-library/jest-dom/vitest";

const objectUrls = new Set<string>();
let nextUrl = 0;

if (typeof URL.createObjectURL !== "function") {
  URL.createObjectURL = () => {
    nextUrl += 1;
    const url = `blob:mock:${nextUrl}`;
    objectUrls.add(url);
    return url;
  };
}

if (typeof URL.revokeObjectURL !== "function") {
  URL.revokeObjectURL = (url: string) => {
    objectUrls.delete(url);
  };
}
