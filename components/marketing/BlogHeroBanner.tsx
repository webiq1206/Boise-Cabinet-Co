import { PhotoView } from '@/components/PhotoView';
import { versionedSrc } from '@/lib/images/imageVersion';
import { localAlt } from '@/shared/localAlt';
import Image from 'next/image';

interface BlogHeroBannerProps {src:string;alt:string;priority?:boolean}

export function BlogHeroBanner({src,alt,priority=false}:BlogHeroBannerProps){
  return (
    <figure className="interior-article-image">
      <Image src={src} alt={localAlt(alt)} fill priority={priority} sizes="(max-width:700px) 100vw, 1260px" className="object-cover" />
      <PhotoView photos={[{ src: versionedSrc(src), alt: localAlt(alt) }]} />
    </figure>
  );
}

export function HubHeroBanner({src,alt}:Omit<BlogHeroBannerProps,'priority'>){
  return <BlogHeroBanner src={src} alt={localAlt(alt)} priority/>;
}
