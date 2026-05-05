import Image from "next/image";
import { Car } from "lucide-react";

interface CardVehicleImageProps {
  imgUrl?: string;
  vehicleName: string;
}

export const CardVehicleImage = ({ imgUrl, vehicleName }: CardVehicleImageProps) => {
  if (!imgUrl) {
    return (
      <div className="flex h-24 w-full items-center justify-center rounded-md bg-slate-100 dark:bg-gray-800">
        <Car className="h-8 w-8 text-gray-300 dark:text-gray-600" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <div className="relative h-24 w-full overflow-hidden rounded-md bg-slate-100 dark:bg-gray-800">
      <Image
        src={imgUrl}
        alt={vehicleName}
        fill
        sizes="200px"
        className="object-cover"
        unoptimized
      />
    </div>
  );
};
