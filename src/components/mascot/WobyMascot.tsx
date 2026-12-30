import type { WobyPose } from '../../contracts/game';
import { MASCOT_ASSETS } from '../../data/assetCatalog';
import { AssetImage } from '../ui/AssetImage';
import { WobySvg } from '../ui/PlaceholderArt';

interface WobyMascotProps {
  pose?: WobyPose;
  className?: string;
  animate?: boolean;
}

export function WobyMascot({ pose = 'default', className = 'w-32 h-32', animate = true }: WobyMascotProps) {
  return (
    <div className={`${animate ? 'animate-worble-float' : ''} ${className}`}>
      <AssetImage
        src={MASCOT_ASSETS[pose]}
        alt={`Woby (${pose})`}
        className="w-full h-full"
        fallback={<WobySvg pose={pose} className="w-full h-full" />}
      />
    </div>
  );
}
