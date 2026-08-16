declare module "jpeg-js" {
  export function encode(
    image: { data: Uint8Array | Buffer; width: number; height: number },
    quality?: number,
  ): { data: Buffer };
}
