import type { ImgHTMLAttributes } from 'react';

type SurveyLogoImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Accepted for API parity with next/image; ignored. */
  priority?: boolean;
  fill?: boolean;
};

/** Framework-agnostic logo image — plain `<img>` for Vite, Next.js, and CRA. */
export default function SurveyLogoImage({
  src,
  alt,
  width,
  height,
  className,
  style,
  fill,
  priority: _priority,
  ...rest
}: SurveyLogoImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      style={fill ? { ...style, width: '100%', height: '100%', objectFit: 'contain' } : style}
      {...rest}
    />
  );
}
