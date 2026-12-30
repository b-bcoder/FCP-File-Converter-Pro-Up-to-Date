declare module 'imagetracerjs' {
  interface ImageTracerApi {
    imageToSVG(
      imageData: string,
      callback: (svg: string) => void,
      options?: string | Record<string, unknown>
    ): void;
  }

  const ImageTracer: ImageTracerApi;
  export default ImageTracer;
}
